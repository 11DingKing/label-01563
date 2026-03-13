import { Test, TestingModule } from "@nestjs/testing";
import { RoleController } from "./role.controller";
import { RoleService } from "./role.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { AssignRoleDto } from "./dto/assign-role.dto";
import { PaginatedResult } from "../../common/dto/pagination.dto";
import { Role } from "./entities/role.entity";
import { User } from "../user/entities/user.entity";

describe("RoleController", () => {
  let controller: RoleController;
  let service: jest.Mocked<RoleService>;

  const createMockRole = (overrides = {}): Role => {
    const role = new Role();
    Object.assign(role, {
      id: 1,
      name: "admin",
      label: "管理员",
      description: "系统管理员",
      sort: 1,
      status: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    });
    return role;
  };

  const createMockUser = (overrides = {}): User => {
    const user = new User();
    Object.assign(user, {
      id: 1,
      username: "testuser",
      email: "test@example.com",
      status: 1,
      roles: [],
      ...overrides,
    });
    return user;
  };

  const mockRole = createMockRole();

  beforeEach(async () => {
    const mockRoleService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      assignRoles: jest.fn(),
      getUserRoles: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoleController],
      providers: [{ provide: RoleService, useValue: mockRoleService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn().mockReturnValue(true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn().mockReturnValue(true) })
      .compile();

    controller = module.get<RoleController>(RoleController);
    service = module.get(RoleService);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create", () => {
    it("should create a role", async () => {
      const createDto: CreateRoleDto = {
        name: "newrole",
        label: "新角色",
      };
      const newRole = createMockRole(createDto);

      service.create.mockResolvedValue(newRole);

      const result = await controller.create(createDto);

      expect(result).toEqual(newRole);
      expect(service.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe("findAll", () => {
    it("should return paginated roles", async () => {
      const queryDto = { page: 1, pageSize: 10 };
      const paginatedResult = new PaginatedResult<Role>([mockRole], 1, 1, 10);

      service.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(queryDto);

      expect(result).toEqual(paginatedResult);
      expect(service.findAll).toHaveBeenCalledWith(queryDto);
    });
  });

  describe("findOne", () => {
    it("should return a role by id", async () => {
      service.findOne.mockResolvedValue(mockRole);

      const result = await controller.findOne(1);

      expect(result).toEqual(mockRole);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe("update", () => {
    it("should update a role", async () => {
      const updateDto: UpdateRoleDto = { label: "更新后的管理员" };
      const updatedRole = createMockRole(updateDto);

      service.update.mockResolvedValue(updatedRole);

      const result = await controller.update(1, updateDto);

      expect(result).toEqual(updatedRole);
      expect(service.update).toHaveBeenCalledWith(1, updateDto);
    });
  });

  describe("remove", () => {
    it("should remove a role", async () => {
      service.remove.mockResolvedValue();

      await expect(controller.remove(1)).resolves.not.toThrow();
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });

  describe("assignRoles", () => {
    it("should assign roles to user", async () => {
      const assignDto: AssignRoleDto = { userId: 1, roleIds: [1, 2] };
      const userWithRoles = createMockUser({
        roles: [mockRole, createMockRole({ id: 2, name: "user" })],
      });

      service.assignRoles.mockResolvedValue(userWithRoles);

      const result = await controller.assignRoles(assignDto);

      expect(result).toEqual(userWithRoles);
      expect(service.assignRoles).toHaveBeenCalledWith(assignDto);
    });
  });

  describe("getUserRoles", () => {
    it("should return user roles", async () => {
      const userRoles = [mockRole];
      service.getUserRoles.mockResolvedValue(userRoles);

      const result = await controller.getUserRoles(1);

      expect(result).toEqual(userRoles);
      expect(service.getUserRoles).toHaveBeenCalledWith(1);
    });
  });
});
