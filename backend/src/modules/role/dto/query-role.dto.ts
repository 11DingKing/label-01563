import { IsOptional, IsString, IsNumber } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class QueryRoleDto extends PaginationDto {
  @ApiPropertyOptional({ description: '角色标识' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '角色名称' })
  @IsString()
  @IsOptional()
  label?: string;

  @ApiPropertyOptional({ description: '状态: 0禁用 1启用' })
  @IsNumber()
  @IsOptional()
  status?: number;
}
