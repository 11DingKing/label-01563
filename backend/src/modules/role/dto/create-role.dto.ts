import { IsString, IsNotEmpty, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({ description: '角色标识', example: 'admin' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: '角色名称', example: '管理员' })
  @IsString()
  @IsNotEmpty()
  label: string;

  @ApiPropertyOptional({ description: '角色描述', example: '系统管理员' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '排序', example: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  sort?: number;

  @ApiPropertyOptional({ description: '状态: 0禁用 1启用', example: 1 })
  @IsNumber()
  @IsOptional()
  status?: number;
}
