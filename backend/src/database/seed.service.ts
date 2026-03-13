import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, EntityManager } from "typeorm";
import * as bcrypt from "bcryptjs";
import { User } from "../modules/user/entities/user.entity";
import { Role } from "../modules/role/entities/role.entity";

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly entityManager: EntityManager,
  ) {}

  /**
   * 执行数据填充
   * 通过 CLI 命令调用: npm run seed
   */
  async run(): Promise<void> {
    this.logger.log("Running database seed...");
    await this.seedRoles();
    await this.seedUsers();
    await this.assignRolesToUsers();
    this.logger.log("Database seed completed");
  }

  private async seedRoles(): Promise<void> {
    // 检查并创建 admin 角色
    const adminRole = await this.roleRepository.findOne({
      where: { name: "admin" },
    });

    if (!adminRole) {
      this.logger.log("Creating admin role...");
      const role = this.roleRepository.create({
        name: "admin",
        label: "系统管理员",
        description: "拥有系统所有权限",
        sort: 1,
        status: 1,
      });
      await this.roleRepository.save(role);
      this.logger.log("Admin role created");
    }

    // 检查并创建 user 角色
    const userRole = await this.roleRepository.findOne({
      where: { name: "user" },
    });

    if (!userRole) {
      this.logger.log("Creating user role...");
      const role = this.roleRepository.create({
        name: "user",
        label: "普通用户",
        description: "普通用户权限",
        sort: 10,
        status: 1,
      });
      await this.roleRepository.save(role);
      this.logger.log("User role created");
    }
  }

  private async seedUsers(): Promise<void> {
    // 检查是否已有管理员账号
    const adminExists = await this.userRepository.findOne({
      where: { username: "admin" },
    });

    if (!adminExists) {
      this.logger.log("Creating default admin user...");
      const admin = this.userRepository.create({
        username: "admin",
        password: await bcrypt.hash("Admin@123", 10),
        email: "admin@example.com",
        nickname: "系统管理员",
        status: 1,
        role: 1,
      });
      await this.userRepository.save(admin);
      this.logger.log("Default admin user created: admin / Admin@123");
    }

    // 检查是否已有测试用户
    const testUserExists = await this.userRepository.findOne({
      where: { username: "testuser" },
    });

    if (!testUserExists) {
      this.logger.log("Creating test user...");
      const testUser = this.userRepository.create({
        username: "testuser",
        password: await bcrypt.hash("User@123", 10),
        email: "testuser@example.com",
        nickname: "测试用户",
        status: 1,
        role: 0,
      });
      await this.userRepository.save(testUser);
      this.logger.log("Test user created: testuser / User@123");
    }
  }

  private async assignRolesToUsers(): Promise<void> {
    // 为 admin 用户分配 admin 角色
    const adminUser = await this.userRepository.findOne({
      where: { username: "admin" },
      relations: ["roles"],
    });

    const adminRole = await this.roleRepository.findOne({
      where: { name: "admin" },
    });

    if (
      adminUser &&
      adminRole &&
      !adminUser.roles?.some((r) => r.name === "admin")
    ) {
      this.logger.log("Assigning admin role to admin user...");
      await this.entityManager
        .createQueryBuilder()
        .insert()
        .into("user_roles")
        .values([{ user_id: adminUser.id, role_id: adminRole.id }])
        .orIgnore()
        .execute();
      this.logger.log("Admin role assigned to admin user");
    }

    // 为 testuser 用户分配 user 角色
    const testUser = await this.userRepository.findOne({
      where: { username: "testuser" },
      relations: ["roles"],
    });

    const userRole = await this.roleRepository.findOne({
      where: { name: "user" },
    });

    if (
      testUser &&
      userRole &&
      !testUser.roles?.some((r) => r.name === "user")
    ) {
      this.logger.log("Assigning user role to testuser...");
      await this.entityManager
        .createQueryBuilder()
        .insert()
        .into("user_roles")
        .values([{ user_id: testUser.id, role_id: userRole.id }])
        .orIgnore()
        .execute();
      this.logger.log("User role assigned to testuser");
    }
  }
}
