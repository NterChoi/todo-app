import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthUser, RequestWithUser } from '../types/auth-user.js';

/**
 * 컨트롤러에서 현재 사용자를 꺼낼 때 사용합니다.
 * 예) findAll(@CurrentUser() user: AuthUser) { ... user.id ... }
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser => {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    if (!request.user) {
      throw new Error('request.user가 없습니다. Guard가 등록됐는지 확인하세요.');
    }
    return request.user;
  },
);
