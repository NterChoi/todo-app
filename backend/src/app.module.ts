import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevUserGuard } from './common/guards/dev-user.guard.js';
import { typeOrmOptions } from './config/typeorm.config.js';
import { UsersModule } from './users/users.module.js';
import { ProjectsModule } from './projects/projects.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      ...typeOrmOptions,
      // 각 모듈의 TypeOrmModule.forFeature([...])에 등록한 Entity를 자동으로 읽습니다.
      autoLoadEntities: true,
    }),
    UsersModule,
    ProjectsModule,
    // TODO(직접 작성): ProjectsModule, TodosModule을 여기에 추가하세요.
  ],
  providers: [
    // [임시] 3단계에서 JwtAuthGuard로 교체
    { provide: APP_GUARD, useClass: DevUserGuard },
  ],
})
export class AppModule {}
