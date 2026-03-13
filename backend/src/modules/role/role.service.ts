import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like, In, EntityManager } from "typeorm";
import { Role } from "./entities/role.entity";
import { User } from "../user/entities/user.entity";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { QueryRoleDto } from "./dto/query-role.dto";
import { AssignRoleDto } from "./dto/assign-role.dto";
import { PaginatedResult } from "../../common/dto/pagination.dto";

@Injectable()
export class RoleService {
  private readonly logger = new Logger(RoleService.name);

  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly entityManager: EntityManager,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const existingRole = await this.roleRepository.findOne({
      where: { name: createRoleDto.name },
    });

    if (existingRole) {
      throw new ConflictException(`角色标识 ${createRoleDto.name} 已存在`);
    }

    const role = this.roleRepository.create(createRoleDto);
    const savedRole = await this.roleRepository.save(role);
    this.logger.log(`角色创建成功: ${savedRole.name}`);

    return savedRole;
  }

  async findAll(queryDto: QueryRoleDto): Promise<PaginatedResult<Role>> {
    const { page = 1, pageSize = 10, name, label, status } = queryDto;

    const where: Record<string, unknown> = {};

    if (name) {
      where.name = Like(`%${name}%`);
    }
    if (label) {
      where.label = Like(`%${label}%`);
    }
    if (status !== undefined) {
      where.status = status;
    }

    const [roles, total] = await this.roleRepository.findAndCount({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { sort: "ASC", createdAt: "DESC" },
    });

    return new PaginatedResult(roles, total, page, pageSize);
  }

  async findOne(id: number): Promise<Role> {
    const role = await this.roleRepository.findOne({ where: { id } });

    if (!role) {
      throw new NotFoundException(`角色 ID ${id} 不存在`);
    }

    return role;
  }

  async findByName(name: string): Promise<Role | null> {
    return this.roleRepository.findOne({ where: { name } });
  }

  async update(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);

    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existing = await this.findByName(updateRoleDto.name);
      if (existing) {
        throw new ConflictException(`角色标识 ${updateRoleDto.name} 已存在`);
      }
    }

    Object.assign(role, updateRoleDto);
    const updatedRole = await this.roleRepository.save(role);
    this.logger.log(`角色更新成功: ${updatedRole.name}`);

    return updatedRole;
  }

  async remove(id: number): Promise<void> {
    const role = await this.findOne(id);

    await this.entityManager.transaction(async (manager) => {
      await manager
        .createQueryBuilder()
        .delete()
        .from("user_roles")
        .where("role_id = :roleId", { roleId: id })
        .execute();

      await manager.remove(role);
    });

    this.logger.log(`角色删除成功: ${role.name}`);
  }

  async assignRoles(assignRoleDto: AssignRoleDto): Promise<User> {
    const { userId, roleIds } = assignRoleDto;

    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ["roles"],
    });

    if (!user) {
      throw new NotFoundException(`用户 ID ${userId} 不存在`);
    }

    const roles = await this.roleRepository.findBy({
      id: In(roleIds),
      status: 1,
    });

    if (roles.length !== roleIds.length) {
      const foundIds = roles.map((r) => r.id);
      const missingIds = roleIds.filter((id) => !foundIds.includes(id));
      throw new NotFoundException(
        `角色 ID ${missingIds.join(", ")} 不存在或已禁用`,
      );
    }

    user.roles = roles;
    const updatedUser = await this.userRepository.save(user);
    this.logger.log(
      `用户 ${user.username} 分配角色: ${roles.map((r) => r.name).join(", ")}`,
    );

    return updatedUser;
  }

  async getUserRoles(userId: number): Promise<Role[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ["roles"],
    });

    if (!user) {
      throw new NotFoundException(`用户 ID ${userId} 不存在`);
    }

    return user.roles || [];
  }

  async getUsersByRole(roleId: number): Promise<User[]> {
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
      relations: ["users"],
    });

    if (!role) {
      throw new NotFoundException(`角色 ID ${roleId} 不存在`);
    }

    return role.users || [];
  }
}
