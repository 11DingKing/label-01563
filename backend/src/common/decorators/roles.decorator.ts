import { SetMetadata } from "@nestjs/common";

// 角色常量定义
export const ROLE_ADMIN = "admin";
export const ROLE_USER = "user";

export type Role = typeof ROLE_ADMIN | typeof ROLE_USER;

export const ROLES_KEY = "roles";
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
