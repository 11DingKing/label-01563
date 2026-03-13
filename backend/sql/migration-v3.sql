-- 数据库迁移脚本 v3
-- 新增角色管理模块 - 多对多角色系统

USE nestjs_auth;

-- 1. 创建角色表
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE COMMENT '角色标识(如admin,user)',
    label VARCHAR(50) NOT NULL COMMENT '角色名称(如管理员,普通用户)',
    description VARCHAR(255) NULL COMMENT '角色描述',
    sort INT DEFAULT 0 COMMENT '排序权重',
    status TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_name (name),
    INDEX idx_sort (sort),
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
INSERT INTO roles (name, label, description, sort, status) VALUES
('admin', '系统管理员', '拥有系统所有权限', 1, 1),
('user', '普通用户', '普通用户权限', 10, 1);

-- 4. 迁移现有用户角色数据到新表
-- 原用户表 role 字段: 0=普通用户, 1=管理员
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT 
    u.id AS user_id,
    r.id AS role_id
FROM users u
JOIN roles r ON (
    (u.role = 1 AND r.name = 'admin') OR
    (u.role = 0 AND r.name = 'user')
);

-- 5. 为所有没有角色的用户分配默认角色(普通用户)
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT 
    u.id AS user_id,
    r.id AS role_id
FROM users u
CROSS JOIN roles r
WHERE r.name = 'user'
AND u.id NOT IN (SELECT user_id FROM user_roles);

-- 6. 标记旧角色字段为废弃(保留字段用于兼容)
ALTER TABLE users MODIFY COLUMN role TINYINT DEFAULT 0 COMMENT '角色: 0普通用户 1管理员(遗留字段,使用user_roles关联表替代)';
