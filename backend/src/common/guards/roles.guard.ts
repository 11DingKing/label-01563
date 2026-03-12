import { Injectable, CanActivate, ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY, Role } from "../decorators/roles.decorator";
import { Role as RoleEntity } from "../../modules/role/entities/role.entity";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    // 从 roles 数组中获取角色名称，与枚举值映射
    const userRoleNames = user.roles?.map((r: RoleEntity) => r.name) || [];

    // 兼容旧的 role 字段
    if (user.role !== undefined) {
      const legacyRoleName = user.role === 1 ? "admin" : "user";
      userRoleNames.push(legacyRoleName);
    }

    // 将需要的角色枚举转换为名称进行匹配
    return requiredRoles.some((requiredRole) => {
      const requiredRoleName = requiredRole === Role.ADMIN ? "admin" : "user";
      return userRoleNames.includes(requiredRoleName);
    });
  }
}
