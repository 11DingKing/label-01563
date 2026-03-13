import { IsArray, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignRoleDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  @IsInt()
  @Min(1)
  userId: number;

  @ApiProperty({ description: '角色ID数组', example: [1, 2] })
  @IsArray()
  @IsInt({ each: true })
  @Min(1, { each: true })
  roleIds: number[];
}
