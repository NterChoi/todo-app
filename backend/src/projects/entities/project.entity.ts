import { Column, Entity, ManyToOne, type Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { BaseEntity } from '../../common/entities/base.entity.js';

@Entity('projects')
export class Project extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 7, nullable: true })
  color?: string | null;

  @ManyToOne(() => User, (user) => user.projects, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  user: Relation<User>;
}
