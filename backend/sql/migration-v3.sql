-- Migration v3: 角色管理模块数据库迁移
-- 执行时间: 2026-03-13
-- 功能: 创建 roles 表和 user_roles 关联表，迁移旧用户角色数据

USE nestjs_auth;

-- 1. 创建角色表
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE COMMENT '角色标识',
    label VARCHAR(50) NOT NULL COMMENT '角色名称',
    description VARCHAR(255) DEFAULT NULL COMMENT '角色描述',
    sort INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_name (name),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- 2. 创建用户角色关联表
CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL COMMENT '用户ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (user_id, role_id),
    INDEX idx_user_id (user_id),
    INDEX idx_role_id (role_id),
    CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户角色关联表';

-- 3. 插入默认角色
INSERT IGNORE INTO roles (name, label, description, sort, status)
VALUES 
    ('admin', '管理员', '系统管理员，拥有所有权限', 1, 1),
    ('user', '普通用户', '普通用户，拥有基础权限', 2, 1);

-- 4. 迁移旧用户角色数据到关联表
-- 获取 admin 角色 ID
SET @admin_role_id = (SELECT id FROM roles WHERE name = 'admin' LIMIT 1);
-- 获取 user 角色 ID
SET @user_role_id = (SELECT id FROM roles WHERE name = 'user' LIMIT 1);

-- 迁移管理员用户
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT id, @admin_role_id
FROM users 
WHERE role = 1;

-- 迁移普通用户
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT id, @user_role_id
FROM users 
WHERE role = 0;

-- 5. (可选) 可以保留旧的 role 字段作为兼容，也可以在确认迁移成功后删除
-- ALTER TABLE users DROP COLUMN role;

-- 迁移完成提示
SELECT 'Migration v3 completed successfully' AS message;
