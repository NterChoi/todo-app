# TODO 앱 프로젝트 규칙

개인용 TODO 앱(Mac·폰 PWA + NestJS API). 기획은 `docs/todo-app-기획서.md` 참고.
결정 사항이 바뀌면 기획서도 함께 갱신한다.

## 📅 일정 (작업 시작 전 확인)

지원 마감(2026-12-20)에 맞춘 일정은 `docs/schedule.md`에 있다.
- 세션을 시작하면 이 파일을 읽고 오늘 할 일과 밀린 항목을 먼저 짚는다
- 항목을 끝내면 체크하고, 일정이 바뀌면 이 파일을 갱신한다 (규칙은 파일 안 "운영 규칙" 참고)

## 🎓 학습 모드 (가장 중요)

이 프로젝트는 **백엔드 취업 포트폴리오 + 학습**이 목적이다. 사용자가 모든 코드를 설명할 수 있어야 한다.

- **핵심 코드는 사용자가 직접 작성한다**: Entity·관계, Service 로직, DTO·검증, Controller, 테스트
  - Claude는 정답 코드를 바로 주지 않는다. 개념 설명 → 힌트 → (그래도 막히면) 부분 예시 순으로 돕는다
  - 사용자가 작성한 코드는 리뷰한다: 버그, 보안(userId 필터 누락 등), NestJS/TypeORM 관례, 면접에서 나올 질문 포인트
- **Claude가 대신 해도 되는 것**: 설정 파일, 빌드/스크립트, 문서, 반복적인 보일러플레이트
  - 대신 만든 파일은 무엇을 왜 하는지 짧게 설명한다
- 사용자가 "그냥 짜 줘"라고 명시하면 그때는 작성해도 된다

## 기술 스택

- NestJS 12 (ESM, TypeScript strict) / TypeORM 0.3 / PostgreSQL 15 (Homebrew 로컬 설치, localhost:5432)
- 검증: `class-validator` + 전역 `ValidationPipe` (whitelist, forbidNonWhitelisted, transform)
- 문서: Swagger → `http://localhost:3000/api-docs`
- 테스트: Vitest (`vi.fn()`, Jest 아님) / 린트: oxlint

## 폴더 구조

```
todo/
├── docs/                     # 기획서
└── backend/src/
    ├── config/typeorm.config.ts   # 앱 + 마이그레이션 CLI 공용 DB 설정
    ├── common/                    # BaseEntity, @CurrentUser, DevUserGuard, AuthUser 타입
    ├── database/migrations|seeds/
    ├── users/  projects/  todos/  # 기능 모듈 (module/controller/service/dto/entities)
    └── main.ts, app.module.ts
```

## 명령어 (backend/ 에서 실행)

| 명령 | 설명 |
|---|---|
| `brew services start postgresql@15` / `stop` | 로컬 PostgreSQL 시작/중지 |
| `npm run start:dev` | 개발 서버 (watch) |
| `npm run migration:generate -- src/database/migrations/<Name>` | Entity 변경 → 마이그레이션 생성 |
| `npm run migration:run` / `migration:revert` | 마이그레이션 적용 / 되돌리기 |
| `npm run seed` | 개발용 사용자(dev@todo.local) 생성 |
| `npm test` / `npm run test:e2e` / `npm run lint` | 테스트 / e2e / 린트 |

마이그레이션·seed는 `dist/` 빌드 결과물로 실행된다 (스크립트가 자동으로 build 먼저 수행).

### 로컬 DB
- Homebrew `postgresql@15`, 포트 5432. DB `todo` / 계정 `todo` / 비밀번호 `todo` (`backend/.env`)
- `psql`은 PATH에 없음 → `/opt/homebrew/opt/postgresql@15/bin/psql -h localhost -U todo -d todo`
- 다른 프로젝트의 Docker PostgreSQL(cal-memo-db 등)도 5432를 쓰므로, 이 프로젝트 작업 중에는 그쪽 컨테이너를 꺼야 한다

## Git 규칙 (GitHub Flow)

- 저장소: GitHub `NterChoi/todo-app` (Public). `main`은 브랜치 보호 → 직접 push 불가, PR로만 merge
- 작업마다 `main`에서 브랜치 생성: `feat/projects-crud`, `fix/...`, `docs/...`, `chore/...`, `test/...`, `refactor/...`
- 커밋 메시지: Conventional Commits, **영어**·명령형 현재 시제 (`feat: add projects CRUD API`). 한 커밋 = 한 가지 목적 (한국·일본 양쪽 지원용)
- PR 제목도 커밋 형식과 같은 영어로 작성
- PR 하나 = 기능 하나. merge 후 브랜치 삭제
- `.env`는 커밋하지 않는다 (`.env.example`만 커밋)

## 코드 규칙

- **ESM**: 상대 경로 import는 `.js`로 끝낸다 (`./users.service.js`). `__dirname` 대신 `import.meta.dirname`
- **모듈 단위 구성**: 기능마다 `xxx.module.ts / controller / service / dto/ / entities/`. 새 모듈은 `app.module.ts`에 등록
- **Controller는 얇게**: 요청 받기·DTO 검증·응답만. 비즈니스 로직은 Service에
- **모든 입력은 DTO로 검증**. 수정 DTO는 `PartialType(CreateXxxDto)` (`@nestjs/swagger`의 것을 사용)
- **사용자 데이터 격리 필수**: projects/todos 조회·수정·삭제 쿼리에는 항상 `userId` 조건. 다른 사용자의 데이터는 404(존재를 숨김)
- **현재 사용자**: 컨트롤러에서 `@CurrentUser() user: AuthUser`로 받는다. 지금은 `DevUserGuard`가 개발용 사용자를 넣어 주고, 3단계에서 JWT Guard로 교체한다
- **DB 스키마는 마이그레이션으로만 변경**. `synchronize: true` 금지
- **네이밍**: 코드는 camelCase, DB는 snake_case (`SnakeNamingStrategy`가 자동 변환). 테이블명은 복수형 (`users`, `projects`, `todos`)
- **Entity 공통 컬럼**: `BaseEntity` 상속 (uuid `id`, `createdAt` timestamptz). 시간 컬럼은 `timestamptz`, 날짜만 필요하면 `date`
- **시간대**: "오늘" 계산은 Asia/Seoul 기준
- 비밀번호 해시 등 민감 정보는 응답에 포함하지 않는다 (`select: false`)

## 진행 상황

- [x] 1단계 뼈대: Nest 프로젝트, PostgreSQL 연결, users 테이블·개발용 사용자
- [ ] 1단계: projects 모듈 CRUD (사용자 작성)
- [ ] 1단계: todos 모듈 CRUD + 필터 (사용자 작성)
- [ ] 1단계: 서비스 단위 테스트
- [ ] 2단계 프론트 / 3단계 인증 / 4단계 배포

> 날짜별 일정과 세부 체크리스트는 `docs/schedule.md`. 지원 일정 때문에 순서가 인증·배포 먼저, 프론트는 보류로 바뀌었다.
