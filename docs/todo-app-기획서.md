# TODO 앱 프로젝트 기획서

> 이 문서는 프로젝트 시작 시점의 결정 사항과 계획을 정리한 것입니다. 진행하면서 바뀐 내용은 이 문서를 갱신합니다.
> 작성일: 2026-12-01

---

## 1. 프로젝트 개요

- **무엇을**: 개인용 TODO(할 일) 관리 앱
- **어디서**: Mac과 핸드폰에서 같은 할 일 목록을 동기화해서 사용
- **왜**
  1. 직접 쓸 할 일 관리 도구가 필요함
  2. 백엔드 개발자 취업용 포트폴리오 (한국·일본 취업 모두 활용)
  3. 나중에 AI 에이전트(Claude Code 등)가 할 일을 추가·조회하는 흐름과 연결
- **당면 목표**: 포토위젯 Product Engineer 인턴(채용연계형) 지원, **마감 2026-12-20**. 요건이 "직접 만들어 배포한 프로젝트 + AI 코딩 도구 활용 경험"이라 **백엔드 배포까지 완료**가 우선. 날짜별 일정은 `docs/schedule.md`

## 2. 개발자 배경 (기술 선택 근거)

- Node.js 백엔드 부트캠프 수료 → 백엔드는 Node.js로 진행
- 현재 HTML/CSS/JS, React, Next.js 학습 중 → 프론트는 React
- 써 본 DB: MySQL, MariaDB, PostgreSQL / 인프라: AWS EC2·S3, GitHub
- 개발 환경: Mac
- 희망 직무: 백엔드 개발

## 3. 확정된 결정 사항

| 항목 | 결정 | 이유 |
|---|---|---|
| 앱 형태 | 웹앱 하나를 Mac·폰에서 "앱처럼" 설치(PWA) | 코드 하나로 두 기기 지원 |
| 동기화 | 백엔드 서버 + DB 필요 | 폰과 Mac이 같은 데이터를 보려면 중앙 저장소 필수 |
| 프론트엔드 | Vite + React + TypeScript | 학습 중인 React 활용 |
| 백엔드 | Node.js + NestJS (TypeScript) | NestJS 경험 있음, Spring과 구조가 비슷해 일본 취업(Java/Spring)으로 넘어가기 쉬움, 한국 Node 채용에서도 우대 |
| DB | PostgreSQL | 경험 있음, 관계형 구조가 할 일/프로젝트에 적합 |
| ORM | TypeORM (`@nestjs/typeorm`) | 사용 경험 있음, Spring JPA와 구조가 같음 |
| 인증 | 이메일 + 비밀번호, JWT | 서버가 인터넷에 공개되므로 본인만 접근하게 |
| PK | uuid | API에 노출되는 id로 데이터 개수 추측 방지, 오프라인 동기화에 유리 |
| 스키마 관리 | TypeORM 마이그레이션 (`synchronize` 사용 안 함) | 변경 이력을 파일로 남겨 배포 시 안전 |
| API 문서 | Swagger (`/api-docs`) | README·포트폴리오용 API 문서 자동화 |
| 로컬 DB | Mac에 설치된 PostgreSQL 15 (Homebrew, 포트 5432) | 이미 설치돼 있음, Docker 없이 바로 사용 |
| 개발 방식 | 핵심 코드는 직접 작성, 설정·보일러플레이트는 Claude | 학습 + 면접에서 모든 코드를 설명할 수 있도록 |
| 저장소 | GitHub `todo-app` (Public, 모노레포: `backend/` + 이후 `frontend/`) | 포트폴리오로 커밋·PR 이력을 공개 |
| 브랜치 전략 | GitHub Flow (`main` + 작업 브랜치 → PR → merge), `main` 직접 push 금지(브랜치 보호) | 1인 개발·수시 배포 웹 서비스라 Git Flow(develop/release/hotfix)는 과함. PR 단위로 작업 이력이 남음 |
| 커밋 메시지 | Conventional Commits, 영어 (`feat: add ...`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`) | 이력만 보고 변경 종류를 알 수 있게. 한국·일본 기업 모두 읽을 수 있도록 영어 사용 |

### 기기별 설치 방법 (PWA)
- **Mac**: Safari → `파일 → Dock에 추가`
- **폰**: 브라우저 → `홈 화면에 추가`

### 검토했지만 지금은 보류한 것
- **Tauri / Electron (Mac 전용 앱 포장)**: 폰 동기화가 필요해져서 우선순위 낮춤. 메뉴바·전역 단축키가 필요해지면 재검토
- **React Native (Expo)**: 앱스토어 배포가 필요해지면 화면만 새로 만들고 같은 API 서버 재사용
- **todo.md 파일 저장 방식**: 서버 DB로 대체. AI 에이전트는 파일 대신 API로 연동
- **FK 컬럼 인덱스 (`projects.user_id` 등)**: PostgreSQL은 FK에 인덱스를 자동 생성하지 않지만, 인덱스는 쓰기 비용·저장 공간이 드는 트레이드오프라 일단 없이 시작. 이후 더미 데이터(수십만 건)를 넣고 `EXPLAIN ANALYZE`로 인덱스 추가 전후를 비교한 뒤 결정 (운영 중 추가 시 `CREATE INDEX CONCURRENTLY` 고려)

## 4. 아키텍처

```
[핸드폰 (PWA)] ─┐
                ├──→  API 서버 (Node.js)  ──→  PostgreSQL
[Mac (PWA)]    ─┘          ↑
                     (나중에) AI 에이전트가 API 호출
```

### 배포 계획 (안)
- 백엔드: **Render 또는 Railway** (12/15에 결정). 지원 마감까지 시간이 짧아 서버 설정이 필요한 AWS EC2 대신 Git 연동 배포가 되는 PaaS를 우선
- DB: 배포 플랫폼의 **관리형 PostgreSQL**
- 운영 DB 스키마는 마이그레이션으로 적용, 비밀 값은 플랫폼 환경 변수에만 저장
- 프론트: 보류 (이후 Vercel 등 정적 호스팅)
- AWS(EC2/RDS) 이전은 지원 이후 학습 과제로 검토

## 5. MVP 기능 (1차 버전)

1. **할 일 CRUD**: 추가, 수정, 완료 체크, 삭제
2. **오늘 할 일 보기**: 마감일이 오늘인 할 일 목록
3. **프로젝트별 분류**: 예) 체중 증량, 일본 취업 등 프로젝트 단위로 할 일 묶기
4. **로그인**: 회원가입 / 로그인 (JWT)
5. **Mac·폰 동기화**: 서버 DB 기반으로 자동 반영

### 2차 이후 기능 (MVP 제외)
- 푸시 알림 (iPhone은 홈 화면 웹앱 + iOS 16.4 이상에서 지원, 설정이 까다로워 2차로 미룸)
- 오프라인 캐싱 (인터넷 끊겨도 목록 보기)
- AI 에이전트 연동 (에이전트가 API로 할 일 추가·조회)
- 반복 일정 → 별도 기획 중인 "생활 주기 관리 앱"과 겹치므로 일단 제외

## 6. 데이터 모델 초안

```
users
- id (PK)
- email (unique)
- password_hash
- created_at

projects
- id (PK)
- user_id (FK → users.id, NOT NULL, ON DELETE CASCADE — 사용자 삭제 시 프로젝트도 삭제)
- name
- color (선택)
- created_at

todos
- id (PK)
- user_id (FK → users.id)
- project_id (FK → projects.id, NULL 허용 = 미분류)
- title
- memo (선택)
- due_date (NULL 허용)
- is_done (boolean, 기본 false)
- done_at (NULL 허용)
- created_at
- updated_at
```

## 7. API 목록 초안

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | /auth/signup | 회원가입 |
| POST | /auth/login | 로그인 (JWT 발급) |
| GET | /todos | 할 일 목록 (쿼리: `?date=today`, `?projectId=`, `?done=`) |
| POST | /todos | 할 일 추가 |
| PATCH | /todos/:id | 할 일 수정 / 완료 체크 |
| DELETE | /todos/:id | 할 일 삭제 |
| GET | /projects | 프로젝트 목록 |
| POST | /projects | 프로젝트 추가 |
| PATCH | /projects/:id | 프로젝트 수정 |
| DELETE | /projects/:id | 프로젝트 삭제 |

## 8. 진행 순서

> 2026-12-08 변경: 지원 마감(12/20) 때문에 **인증·배포를 먼저, 프론트는 보류**. 날짜별 일정은 `docs/schedule.md`.

1. **백엔드 기능**: projects·todos CRUD + 필터, 서비스 단위 테스트 (~12/14)
2. **인증 (간단 버전)**: 회원가입/로그인, JWT Guard로 `DevUserGuard` 교체, Swagger Bearer 반영. refresh 토큰 등은 생략 (~12/14)
3. **백엔드 배포**: Render/Railway + 관리형 PostgreSQL, 공개 Swagger로 동작 확인 (12/15~12/17)
4. **README**: 소개·배포 주소, 아키텍처·ERD, 기술 선택 이유, AI 활용 방식 (12/18)
5. **지원 제출** (12/19)
6. **이후**: 프론트(Vite + React + TS, PWA), 인증 보강(refresh 토큰 등), 확장(푸시 알림, 오프라인 캐싱, AI 에이전트 연동)

일정이 밀리면 범위를 줄인다. 우선순위: **배포 > README > 기능 추가**.

## 9. 아직 정하지 않은 것

- [x] ~~Express vs NestJS~~ → **NestJS로 확정** (Express로 만든 뒤 옮기는 방식은 같은 작업을 두 번 하는 셈이라 제외)
- [x] ~~ORM~~ → **TypeORM으로 확정** (사용 경험이 있어 익숙함, Entity·Repository 방식이 Spring JPA와 같아 Spring 전환에 유리)
- [ ] 배포 플랫폼: Render vs Railway (관리형 PostgreSQL 포함, 12/15 결정)
- [ ] 사용하는 핸드폰 기종 (iPhone / Android — 푸시 알림 구현 방식이 달라짐)
- [x] ~~프로젝트(저장소) 이름~~ → **`todo-app`**

## 10. 포트폴리오 관점 체크리스트

- [ ] README에 아키텍처 그림, 기술 선택 이유, API 문서 정리
- [ ] README에 AI 활용 방식 정리 (핵심 코드는 직접 작성, Claude는 리뷰·힌트)
- [ ] 배포 주소 + 공개 Swagger 링크
- [ ] 트러블슈팅 기록 (인증, 배포, 동기화 등에서 겪은 문제)
- [ ] 테스트 코드 (API 단위 테스트)
- [ ] FK 인덱스 성능 비교 기록 (더미 데이터 + `EXPLAIN ANALYZE`, 추가 전후 실행 계획·시간)
- [ ] 일본 취업용으로 README 일본어 버전도 준비
