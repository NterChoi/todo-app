// 요청을 보낸 사용자 정보. 3단계에서는 JWT payload로 채워집니다.
export interface AuthUser {
  id: string;
  email: string;
}

export interface RequestWithUser {
  user?: AuthUser;
}
