import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { RoleService } from './role.service';
import { Role } from './entities/role.entity';
import { User } from '../user/entities/user.entity';

describe('RoleService', () => {
  let service: RoleService;
  let roleRepository: jest.Mocked<Repository<Role>>;
  let userRepository: jest.Mocked<Repository<User>>;

  const createMockRole = (overrides = {}): Role => {
    const role = new Role();
    Object.assign(role, {
      id: 1,
      name: 'admin',
      label: '管理员',
      description: '系统管理员',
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
      username: 'testuser',
      email: 'test@example.com',
      roles: [],
      ...overrides,
    });
    return user;
  };

  const mockRole = createMockRole();
  const mockUser = createMockUser();

  beforeEach(async () => {
    const mockRoleRepo = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      findBy: jest.fn(),
      findAndCount: jest.fn(),
      remove: jest.fn(),
    };

    const mockUserRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleService,
        { provide: getRepositoryToken(Role), useValue: mockRoleRepo },
        { provide: getRepositoryToken(User), useValue: mockUserRepo },
      ],
    }).compile();

    service = module.get<RoleService>(RoleService);
    roleRepository = module.get(getRepositoryToken(Role));
    userRepository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new role', async () => {
      const createDto = {
        name: 'newrole',
        label: '新角色',
        description: '新角色描述',
        sort: 3,
        status: 1,
      };

      const newRole = createMockRole(createDto);
      roleRepository.findOne.mockResolvedValue(null);
      roleRepository.create.mockReturnValue(newRole);
      roleRepository.save.mockResolvedValue(newRole);

      const result = await service.create(createDto);

      expect(result.name).toBe(createDto.name);
      expect(roleRepository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException if role name exists', async () => {
      const createDto = {
        name: 'admin',
        label: '管理员',
        description: '系统管理员',
        sort: 1,
        status: 1,
      };

      roleRepository.findOne.mockResolvedValue(mockRole);

      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return paginated roles', async () => {
      const queryDto = { page: 1, pageSize: 10 };
      const roles = [mockRole, createMockRole({ id: 2, name: 'user' })];

      roleRepository.findAndCount.mockResolvedValue([roles, 2]);

      const result = await service.findAll(queryDto);

      expect(result.data).toHaveLength(2);
      expect(result.total).toBe(2);
    });

    it('should filter roles by name', async () => {
      const queryDto = { page: 1, pageSize: 10, name: 'admin' };
      const roles = [mockRole];

      roleRepository.findAndCount.mockResolvedValue([roles, 1]);

      const result = await service.findAll(queryDto);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].name).toBe('admin');
    });
  });

  describe('findOne', () => {
    it('should return a role by id', async () => {
      roleRepository.findOne.mockResolvedValue(mockRole);

      const result = await service.findOne(1);

      expect(result).toEqual(mockRole);
    });

    it('should throw NotFoundException if role not found', async () => {
      roleRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByName', () => {
    it('should return a role by name', async () => {
      roleRepository.findOne.mockResolvedValue(mockRole);

      const result = await service.findByName('admin');

      expect(result).toEqual(mockRole);
    });

    it('should return null if role not found', async () => {
      roleRepository.findOne.mockResolvedValue(null);

      const result = await service.findByName('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a role', async () => {
      const updateDto = { label: '更新后的管理员' };
      const updatedRole = createMockRole({ label: '更新后的管理员' });

      roleRepository.findOne.mockResolvedValue(mockRole);
      roleRepository.save.mockResolvedValue(updatedRole);

      const result = await service.update(1, updateDto);

      expect(result.label).toBe('更新后的管理员');
    });

    it('should throw NotFoundException if role not found', async () => {
      roleRepository.findOne.mockResolvedValue(null);

      await expect(service.update(999, { label: '测试' })).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if name already taken', async () => {
      const existingRole = createMockRole({ id: 2, name: 'existing' });

      roleRepository.findOne
        .mockResolvedValueOnce(mockRole)
        .mockResolvedValueOnce(existingRole);

      await expect(service.update(1, { name: 'existing' })).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should remove a role', async () => {
      roleRepository.findOne.mockResolvedValue(mockRole);
      roleRepository.remove.mockResolvedValue(mockRole);

      await expect(service.remove(1)).resolves.not.toThrow();
      expect(roleRepository.remove).toHaveBeenCalledWith(mockRole);
    });

    it('should throw NotFoundException if role not found', async () => {
      roleRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('assignRole', () => {
    it('should assign roles to user', async () => {
      const assignDto = { userId: 1, roleIds: [1, 2] };
      const roles = [mockRole, createMockRole({ id: 2, name: 'user' })];

      userRepository.findOne.mockResolvedValue(mockUser);
      roleRepository.findBy.mockResolvedValue(roles);
      userRepository.save.mockResolvedValue(mockUser);

      await expect(service.assignRole(assignDto)).resolves.not.toThrow();
      expect(userRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      const assignDto = { userId: 999, roleIds: [1] };

      userRepository.findOne.mockResolvedValue(null);

      await expect(service.assignRole(assignDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if some roles not found', async () => {
      const assignDto = { userId: 1, roleIds: [1, 999] };
      const roles = [mockRole];

      userRepository.findOne.mockResolvedValue(mockUser);
      roleRepository.findBy.mockResolvedValue(roles);

      await expect(service.assignRole(assignDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getUserRoles', () => {
    it('should return user roles', async () => {
      const userWithRoles = createMockUser({ roles: [mockRole] });

      userRepository.findOne.mockResolvedValue(userWithRoles);

      const result = await service.getUserRoles(1);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('admin');
    });

    it('should throw NotFoundException if user not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.getUserRoles(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getUserRoleNames', () => {
    it('should return user role names', async () => {
      const userWithRoles = createMockUser({ roles: [mockRole] });

      userRepository.findOne.mockResolvedValue(userWithRoles);

      const result = await service.getUserRoleNames(1);

      expect(result).toEqual(['admin']);
    });
  });
});
