import { Column, Entity, OneToMany, type Relation } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity.js';
import { Project } from '../../projects/entities/project.entity.js';

@Entity('users')
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  // 3단계(인증)에서 bcrypt 해시를 저장합니다. 응답에 절대 포함하지 않도록 select: false
  @Column({ type: 'varchar', length: 255, select: false })
  passwordHash: string;

  // TODO(직접 작성): Project, Todo Entity를 만든 뒤 @OneToMany 관계를 추가해 보세요.
  @OneToMany(() => Project, (project) => project.user)
  projects: Relation<Project[]>;
}
