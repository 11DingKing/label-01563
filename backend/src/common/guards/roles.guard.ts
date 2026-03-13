import { Injectable, CanActivate, ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY, Role } from "../decorators/roles.decorator";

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

    // 从 user.roles 数组中获取角色名称，兼容新旧两种方式
    // 新方式: user.roles 是 Role 实体数组，包含 name 属性
    // 旧方式: user.role 是数字类型的兼容字段

    const userRoleNames: string[] = [];

    if (user.roles && Array.isArray(user.roles)) {
      user.roles.forEach((role: { name?: string } | string) => {
        if (typeof role === "object" && role.name) {
          userRoleNames.push(role.name);
        } else if (typeof role === "string") {
          userRoleNames.push(role);
        }
      });
    }

    // 兼容旧字段
    if (user.role !== undefined) {
      const roleName = user.role === Role.ADMIN ? "admin" : "user";
      userRoleNames.push(roleName);
    }

    return requiredRoles.some((role) => {
      const roleName = role === Role.ADMIN ? "admin" : "user";
      return userRoleNames.includes(roleName);
    });
  }
}
