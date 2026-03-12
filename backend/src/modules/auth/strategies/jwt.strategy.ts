import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../../user/user.service';

export interface JwtPayload {
  sub: number;
  username: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'default-secret'),
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.userService.findOne(payload.sub);

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    if (user.status === 0) {
      throw new UnauthorizedException('用户已被禁用');
    }

    // 加载用户角色
    if (user.roles && user.roles.length > 0) {
      return user;
    }

    // 兼容旧数据：如果没有关联角色，根据 role 字段映射
    const defaultRoles = [];
    if (user.role === 1) {
      defaultRoles.push({ id: 1, name: 'admin', label: '管理员' });
    } else {
      defaultRoles.push({ id: 2, name: 'user', label: '普通用户' });
    }
    
    return {
      ...user,
      roles: defaultRoles,
    };
  }
}
