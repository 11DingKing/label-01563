import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RoleService } from "./role.service";
import { Role } from "./entities/role.entity";
import { User } from "../user/entities/user.entity";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { AssignRoleDto } from "./dto/assign-role.dto";
import { QueryRoleDto } from "./dto/query-role.dto";
import { NotFoundException, BadRequestException } from "@nestjs/common";

describe("RoleService", () => {
  let service: RoleService;
  let roleRepository: Repository<Role>;
  let userRepository: Repository<User>;

  const mockRole: Role = {
    id: 1,
    name: "admin",
    label: "管理员",
    description: "系统管理员",
    sort: 1,
    status: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    users: [],
  };

  const mockUser: User = {
    id: 1,
    username: "admin",
    password: "hashed",
    email: "admin@example.com",
    nickname: "管理员",
    avatar: "",
    role: 1,
    status: 1,
    loginAttempts: 0,
    lockedUntil: null,
    lastLoginAt: null,
    lastLoginIp: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    roles: [mockRole],
    isLocked: jest.fn().mockReturnValue(false),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleService,
        {
          provide: getRepositoryToken(Role),
          useValue: {
            create: jest.fn().mockReturnValue(mockRole),
            save: jest.fn().mockResolvedValue(mockRole),
            find: jest.fn().mockResolvedValue([mockRole]),
            findOne: jest.fn().mockResolvedValue(mockRole),
            findOneBy: jest.fn().mockResolvedValue(mockRole),
            findBy: jest.fn().mockResolvedValue([mockRole]),
            findAndCount: jest.fn().mockResolvedValue([[mockRole], 1]),
            remove: jest.fn().mockResolvedValue(mockRole),
            delete: jest.fn().mockResolvedValue({ affected: 1 }),
            count: jest.fn().mockResolvedValue(1),
            createQueryBuilder: jest.fn().mockReturnValue({
              orderBy: jest.fn().mockReturnThis(),
              skip: jest.fn().mockReturnThis(),
              take: jest.fn().mockReturnThis(),
              getMany: jest.fn().mockResolvedValue([mockRole]),
              getCount: jest.fn().mockResolvedValue(1),
            }),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn().mockResolvedValue(mockUser),
            save: jest.fn().mockResolvedValue(mockUser),
          },
        },
      ],
    }).compile();

    service = module.get<RoleService>(RoleService);
    roleRepository = module.get<Repository<Role>>(getRepositoryToken(Role));
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("create", () => {
    it("should create a new role", async () => {
      const createRoleDto: CreateRoleDto = {
        name: "admin",
        label: "管理员",
        description: "系统管理员",
        sort: 1,
        status: 1,
      };

      // Mock 第一次查找返回 null，表示角色不存在
      jest.spyOn(roleRepository, "findOne").mockResolvedValueOnce(null);

      const result = await service.create(createRoleDto);
      expect(roleRepository.findOne).toHaveBeenCalledWith({
        where: { name: createRoleDto.name },
      });
      expect(roleRepository.create).toHaveBeenCalledWith(createRoleDto);
      expect(roleRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockRole);
    });
  });

  describe("findAll", () => {
    it("should return paginated roles", async () => {
      const queryDto: QueryRoleDto = {
        page: 1,
        pageSize: 10,
      };

      const result = await service.findAll(queryDto);
      expect(result.data).toEqual([mockRole]);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(10);
    });
  });

  describe("findOne", () => {
    it("should return a role by id", async () => {
      const result = await service.findOne(1);
      expect(roleRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toEqual(mockRole);
    });

    it("should throw NotFoundException if role not found", async () => {
      jest.spyOn(roleRepository, "findOne").mockResolvedValueOnce(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe("update", () => {
    it("should update a role", async () => {
      const updateRoleDto: UpdateRoleDto = {
        label: "超级管理员",
      };

      const result = await service.update(1, updateRoleDto);
      expect(roleRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(roleRepository.save).toHaveBeenCalled();
      expect(result.label).toBe("超级管理员");
    });

    it("should throw NotFoundException if role not found", async () => {
      jest.spyOn(roleRepository, "findOne").mockResolvedValueOnce(null);
      await expect(service.update(999, {})).rejects.toThrow(NotFoundException);
    });
  });

  describe("remove", () => {
    it("should delete a role", async () => {
      await service.remove(1);
      expect(roleRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(roleRepository.remove).toHaveBeenCalledWith(mockRole);
    });

    it("should throw NotFoundException if role not found", async () => {
      jest.spyOn(roleRepository, "findOne").mockResolvedValueOnce(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe("assignRoles", () => {
    it("should assign roles to user", async () => {
      const assignRoleDto: AssignRoleDto = {
        userId: 1,
        roleIds: [1],
      };

      const result = await service.assignRoles(assignRoleDto);
      expect(userRepository.findOne).toHaveBeenCalled();
      expect(roleRepository.findBy).toHaveBeenCalled();
      expect(userRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it("should throw NotFoundException if user not found", async () => {
      jest.spyOn(userRepository, "findOne").mockResolvedValueOnce(null);
      const assignRoleDto: AssignRoleDto = { userId: 999, roleIds: [1] };
      await expect(service.assignRoles(assignRoleDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("getUserRoles", () => {
    it("should return user roles", async () => {
      const result = await service.getUserRoles(1);
      expect(userRepository.findOne).toHaveBeenCalled();
      expect(result).toEqual([mockRole]);
    });

    it("should throw NotFoundException if user not found", async () => {
      jest.spyOn(userRepository, "findOne").mockResolvedValueOnce(null);
      await expect(service.getUserRoles(999)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
