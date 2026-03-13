import { Test, TestingModule } from '@nestjs/testing';
import { RoleController } from './role.controller';
import { RoleService } from './role.service';
import { Role } from './entities/role.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

describe('RoleController', () => {
  let controller: RoleController;
  let service: jest.Mocked<RoleService>;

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

  const mockRole = createMockRole();

  beforeEach(async () => {
    const mockService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      assignRole: jest.fn(),
      getUserRoles: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoleController],
      providers: [{ provide: RoleService, useValue: mockService }],
    }).compile();

    controller = module.get<RoleController>(RoleController);
    service = module.get(RoleService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a role', async () => {
      const createDto = {
        name: 'newrole',
        label: '新角色',
        description: '新角色描述',
        sort: 3,
        status: 1,
      };

      const newRole = createMockRole(createDto);
      service.create.mockResolvedValue(newRole);

      const result = await controller.create(createDto);

      expect(result).toEqual(newRole);
      expect(service.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('findAll', () => {
    it('should return paginated roles', async () => {
      const queryDto = { page: 1, pageSize: 10 };
      const roles = [mockRole, createMockRole({ id: 2, name: 'user' })];
      const paginatedResult = new PaginatedResult(roles, 2, 1, 10);

      service.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(queryDto);

      expect(result).toEqual(paginatedResult);
      expect(service.findAll).toHaveBeenCalledWith(queryDto);
    });
  });

  describe('findOne', () => {
    it('should return a role', async () => {
      service.findOne.mockResolvedValue(mockRole);

      const result = await controller.findOne('1');

      expect(result).toEqual(mockRole);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('update', () => {
    it('should update a role', async () => {
      const updateDto = { label: '更新后的管理员' };
      const updatedRole = createMockRole({ label: '更新后的管理员' });

      service.update.mockResolvedValue(updatedRole);

      const result = await controller.update('1', updateDto);

      expect(result).toEqual(updatedRole);
      expect(service.update).toHaveBeenCalledWith(1, updateDto);
    });
  });

  describe('remove', () => {
    it('should remove a role', async () => {
      service.remove.mockResolvedValue();

      await controller.remove('1');

      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });

  describe('assignRole', () => {
    it('should assign roles to user', async () => {
      const assignDto = { userId: 1, roleIds: [1, 2] };
      service.assignRole.mockResolvedValue();

      await controller.assignRole(assignDto);

      expect(service.assignRole).toHaveBeenCalledWith(assignDto);
    });
  });

  describe('getUserRoles', () => {
    it('should return user roles', async () => {
      const roles = [mockRole];
      service.getUserRoles.mockResolvedValue(roles);

      const result = await controller.getUserRoles('1');

      expect(result).toEqual(roles);
      expect(service.getUserRoles).toHaveBeenCalledWith(1);
    });
  });
});
