import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service.js';
import { AuthUser, RequestWithUser } from '../types/auth-user.js';

/**
 * [임시] 인증(3단계) 전까지 모든 요청을 개발용 사용자로 처리합니다.
 * 3단계에서 이 Guard를 JwtAuthGuard로 교체하면 Controller/Service 코드는 그대로 둘 수 있습니다.
 */
@Injectable()
export class DevUserGuard implements CanActivate {
  private cachedUser?: AuthUser;

  constructor(
    private readonly usersService: UsersService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (!this.cachedUser) {
      const email = this.config.getOrThrow<string>('DEV_USER_EMAIL');
      const user = await this.usersService.findByEmailOrFail(email);
      this.cachedUser = { id: user.id, email: user.email };
    }
    context.switchToHttp().getRequest<RequestWithUser>().user = this.cachedUser;
    return true;
  }
}
