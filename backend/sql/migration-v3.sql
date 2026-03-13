-- 角色管理模块数据迁移
-- 将旧的 role 字段迁移到新的 user_roles 关联表
-- 执行前请确保已经创建了 roles 表和 user_roles 表

USE nestjs_auth;

-- 1. 创建角色表
INSERT IGNORE INTO roles (name, label, description, sort, status, created_at, updated_at)
VALUES
    ('admin', '管理员', '系统管理员，拥有所有权限', 1, 1, NOW(), NOW()),
    ('user', '普通用户', '普通用户，拥有基本权限', 2, 1, NOW(), NOW());

-- 2. 迁移用户角色关联
-- 为管理员用户分配 admin 角色
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r
WHERE u.role = 1 AND r.name = 'admin';

-- 为普通用户分配 user 角色
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r
WHERE u.role = 0 AND r.name = 'user';

-- 3. 可选：如果需要删除旧的 role 字段，可执行以下语句
-- ALTER TABLE users DROP COLUMN role;
