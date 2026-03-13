import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { QueryRoleDto } from './dto/query-role.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { Role } from './entities/role.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { RolesGuard } from '../../common/guards/roles.guard';
import { JwtAuthGuard } from '../../modules/auth/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role as UserRole } from '../../common/decorators/roles.decorator';
import { OperationLog } from '../../common/decorators/operation-log.decorator';

@ApiTags('角色管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('roles')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @ApiOperation({ summary: '创建角色' })
  @ApiResponse({ status: 201, description: '创建成功', type: Role })
  @ApiResponse({ status: 409, description: '角色标识已存在' })
  @OperationLog({ module: '角色管理', action: '创建角色' })
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createRoleDto: CreateRoleDto): Promise<Role> {
    return this.roleService.create(createRoleDto);
  }

  @Get()
  @ApiOperation({ summary: '获取角色列表' })
  @ApiResponse({ status: 200, description: '获取成功', type: PaginatedResult<Role> })
  findAll(@Query() queryDto: QueryRoleDto): Promise<PaginatedResult<Role>> {
    return this.roleService.findAll(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单个角色' })
  @ApiResponse({ status: 200, description: '获取成功', type: Role })
  @ApiResponse({ status: 404, description: '角色不存在' })
  findOne(@Param('id') id: string): Promise<Role> {
    return this.roleService.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新角色' })
  @ApiResponse({ status: 200, description: '更新成功', type: Role })
  @ApiResponse({ status: 404, description: '角色不存在' })
  @ApiResponse({ status: 409, description: '角色标识已存在' })
  @OperationLog({ module: '角色管理', action: '更新角色' })
  update(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<Role> {
    return this.roleService.update(+id, updateRoleDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除角色' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @ApiResponse({ status: 404, description: '角色不存在' })
  @OperationLog({ module: '角色管理', action: '删除角色' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.roleService.remove(+id);
  }

  @Post('assign')
  @ApiOperation({ summary: '给用户分配角色' })
  @ApiResponse({ status: 204, description: '分配成功' })
  @ApiResponse({ status: 404, description: '用户或角色不存在' })
  @OperationLog({ module: '角色管理', action: '分配角色' })
  @HttpCode(HttpStatus.NO_CONTENT)
  assignRole(@Body() assignRoleDto: AssignRoleDto): Promise<void> {
    return this.roleService.assignRole(assignRoleDto);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: '获取用户的角色列表' })
  @ApiResponse({ status: 200, description: '获取成功', type: [Role] })
  @ApiResponse({ status: 404, description: '用户不存在' })
  getUserRoles(@Param('userId') userId: string): Promise<Role[]> {
    return this.roleService.getUserRoles(+userId);
  }
}
