import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SeedService } from "./seed.service";
import { User } from "../modules/user/entities/user.entity";
import { Role } from "../modules/role/entities/role.entity";

@Module({
  imports: [TypeOrmModule.forFeature([User, Role])],
  providers: [SeedService],
  exports: [SeedService],
})
export class DatabaseModule {}
