import { IsOptional, IsString, IsInt, Min, Max } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationDto } from "../../../common/dto/pagination.dto";

export class QueryRoleDto extends PaginationDto {
  @ApiProperty({ description: "角色标识", required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: "角色名称", required: false })
  @IsOptional()
  @IsString()
  label?: string;

  @ApiProperty({ description: "状态: 0禁用 1启用", required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  status?: number;
}
