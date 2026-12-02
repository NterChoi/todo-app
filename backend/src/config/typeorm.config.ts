import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

// 앱(AppModule)과 마이그레이션 CLI가 같은 DB 설정을 쓰도록 한 곳에 모아 둡니다.
export const typeOrmOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  // 컴파일된 dist 기준 경로. 마이그레이션 CLI는 빌드 결과물로 실행합니다.
  entities: [`${import.meta.dirname}/../**/*.entity.js`],
  migrations: [`${import.meta.dirname}/../database/migrations/*.js`],
  namingStrategy: new SnakeNamingStrategy(),
  // 테이블 구조는 마이그레이션으로만 바꿉니다. 절대 true로 바꾸지 마세요.
  synchronize: false,
  logging: process.env.NODE_ENV !== 'production' ? ['error', 'warn'] : false,
};

// TypeORM CLI(`typeorm -d dist/config/typeorm.config.js`)가 읽는 export
export default new DataSource(typeOrmOptions);
