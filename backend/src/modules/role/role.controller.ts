import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
  ClassSerializerInterceptor,
  UseInterceptors,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from "@nestjs/swagger";
import { RoleService } from "./role.service";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { QueryRoleDto } from "./dto/query-role.dto";
import { AssignRoleDto } from "./dto/assign-role.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles, ROLE_ADMIN } from "../../common/decorators/roles.decorator";
import { OperationLog } from "../../common/decorators/operation-log.decorator";
import { Role } from "./entities/role.entity";
import { User } from "../user/entities/user.entity";

@ApiTags("角色管理")
@ApiBearerAuth("JWT")
@Controller("roles")
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(ClassSerializerInterceptor)
@Roles(ROLE_ADMIN)
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @OperationLog({ module: "角色管理", action: "创建角色" })
  @ApiOperation({ summary: "创建角色", description: "管理员创建新角色" })
  @ApiResponse({ status: 201, description: "创建成功", type: Role })
  @ApiResponse({ status: 400, description: "参数验证失败" })
  @ApiResponse({ status: 401, description: "未授权" })
  @ApiResponse({ status: 403, description: "无权限" })
  @ApiResponse({ status: 409, description: "角色标识已存在" })
  create(@Body() createRoleDto: CreateRoleDto): Promise<Role> {
    return this.roleService.create(createRoleDto);
  }

  @Get()
  @ApiOperation({
    summary: "获取角色列表",
    description: "分页查询角色列表，支持筛选",
  })
  @ApiResponse({ status: 200, description: "返回角色列表" })
  @ApiResponse({ status: 401, description: "未授权" })
  @ApiResponse({ status: 403, description: "无权限" })
  findAll(@Query() queryDto: QueryRoleDto) {
    return this.roleService.findAll(queryDto);
  }

  @Get(":id")
  @ApiOperation({
    summary: "获取角色详情",
    description: "根据 ID 获取角色详细信息",
  })
  @ApiParam({ name: "id", description: "角色 ID", example: 1 })
  @ApiResponse({ status: 200, description: "返回角色信息", type: Role })
  @ApiResponse({ status: 401, description: "未授权" })
  @ApiResponse({ status: 403, description: "无权限" })
  @ApiResponse({ status: 404, description: "角色不存在" })
  findOne(@Param("id", ParseIntPipe) id: number): Promise<Role> {
    return this.roleService.findOne(id);
  }

  @Put(":id")
  @OperationLog({ module: "角色管理", action: "更新角色" })
  @ApiOperation({ summary: "更新角色", description: "更新角色信息" })
  @ApiParam({ name: "id", description: "角色 ID", example: 1 })
  @ApiResponse({ status: 200, description: "更新成功", type: Role })
  @ApiResponse({ status: 401, description: "未授权" })
  @ApiResponse({ status: 403, description: "无权限" })
  @ApiResponse({ status: 404, description: "角色不存在" })
  @ApiResponse({ status: 409, description: "角色标识已存在" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<Role> {
    return this.roleService.update(id, updateRoleDto);
  }

  @Delete(":id")
  @OperationLog({ module: "角色管理", action: "删除角色" })
  @ApiOperation({ summary: "删除角色", description: "删除指定角色" })
  @ApiParam({ name: "id", description: "角色 ID", example: 1 })
  @ApiResponse({ status: 204, description: "删除成功" })
  @ApiResponse({ status: 401, description: "未授权" })
  @ApiResponse({ status: 403, description: "无权限" })
  @ApiResponse({ status: 404, description: "角色不存在" })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param("id", ParseIntPipe) id: number): Promise<void> {
    await this.roleService.remove(id);
  }

  @Post("assign")
  @OperationLog({ module: "角色管理", action: "分配角色" })
  @ApiOperation({
    summary: "分配角色给用户",
    description: "为用户分配指定的角色",
  })
  @ApiResponse({ status: 200, description: "分配成功", type: User })
  @ApiResponse({ status: 401, description: "未授权" })
  @ApiResponse({ status: 403, description: "无权限" })
  @ApiResponse({ status: 404, description: "用户或角色不存在" })
  assignRoles(@Body() assignRoleDto: AssignRoleDto): Promise<User> {
    return this.roleService.assignRoles(assignRoleDto);
  }

  @Get("user/:userId")
  @ApiOperation({
    summary: "获取用户角色",
    description: "获取指定用户的所有角色",
  })
  @ApiParam({ name: "userId", description: "用户 ID", example: 1 })
  @ApiResponse({ status: 200, description: "返回用户角色列表" })
  @ApiResponse({ status: 401, description: "未授权" })
  @ApiResponse({ status: 403, description: "无权限" })
  @ApiResponse({ status: 404, description: "用户不存在" })
  getUserRoles(@Param("userId", ParseIntPipe) userId: number): Promise<Role[]> {
    return this.roleService.getUserRoles(userId);
  }
}
