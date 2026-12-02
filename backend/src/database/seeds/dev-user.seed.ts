import dataSource from '../../config/typeorm.config.js';
import { User } from '../../users/entities/user.entity.js';

// 개발용 사용자 1명을 만듭니다. 이미 있으면 아무것도 하지 않습니다.
// 실행: npm run seed
const email = process.env.DEV_USER_EMAIL ?? 'dev@todo.local';

await dataSource.initialize();
const repo = dataSource.getRepository(User);

if (await repo.existsBy({ email })) {
  console.log(`이미 존재합니다: ${email}`);
} else {
  // 인증 전이라 비밀번호는 사용하지 않습니다. 3단계에서 실제 해시로 바뀝니다.
  await repo.insert({ email, passwordHash: 'not-used-before-auth' });
  console.log(`개발용 사용자 생성: ${email}`);
}

await dataSource.destroy();
