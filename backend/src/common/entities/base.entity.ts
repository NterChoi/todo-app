import { CreateDateColumn, PrimaryGeneratedColumn } from 'typeorm';

// 모든 Entity가 공통으로 갖는 컬럼. 상속해서 사용합니다.
export abstract class BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
