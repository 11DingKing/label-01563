import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
  Index,
} from "typeorm";
import { User } from "../../user/entities/user.entity";

@Entity("roles")
export class Role {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ type: "varchar", length: 50, unique: true, comment: "角色标识" })
  @Index()
  name: string;

  @Column({ type: "varchar", length: 50, comment: "角色名称" })
  label: string;

  @Column({ type: "varchar", length: 255, nullable: true, comment: "角色描述" })
  description: string;

  @Column({ type: "int", default: 0, comment: "排序" })
  sort: number;

  @Column({ type: "tinyint", default: 1, comment: "状态: 0禁用 1启用" })
  @Index()
  status: number;

  @ManyToMany(() => User, (user) => user.roles)
  @JoinTable({
    name: "user_roles",
    joinColumn: { name: "role_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "user_id", referencedColumnName: "id" },
  })
  users: User[];

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}
