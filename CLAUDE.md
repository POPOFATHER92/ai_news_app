# CLAUDE.md

이 파일은 Claude Code(claude.ai/code)가 이 저장소에서 작업할 때 참고하는 안내서입니다.

## 프로젝트 개요

해외 AI 뉴스를 RSS로 수집하고, Claude가 한국어로 번역·요약·카테고리 분류해 카드로 보여주는 개인용 웹앱입니다. 마음에 드는 뉴스는 Notion에 저장할 수 있습니다. 범위, 데이터 모델, API, 구현 순서의 기준 문서는 `PRD.md`이므로 기능을 만들기 전에 먼저 읽습니다. 화면을 만들거나 스타일을 바꿀 때는 UI 기준 문서(색상, 글자, 레이아웃, 카드·카테고리 바 컴포넌트, 상태 화면)를 따릅니다: @ui.md

현재 상태: `create-next-app` 스캐폴드만 있고 앱 코드는 아직 없습니다. 테스트 러너도 설정되어 있지 않습니다.

## 명령어

```bash
npm run dev     # 개발 서버 (http://localhost:3000)
npm run build   # 프로덕션 빌드
npm run lint    # ESLint (flat config, next core-web-vitals + typescript)
```

## Next.js 16 주의사항

이 프로젝트는 이전 버전과 호환되지 않는 변경이 있는 Next.js 16을 사용합니다. `AGENTS.md`는 Next.js 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 관련 문서를 먼저 읽으라고 요구합니다.

- `next.config.ts`에서 `cacheComponents`와 `partialPrefetching`이 켜져 있어 캐싱·프리페치 동작이 기존 App Router와 다릅니다. 데이터 페칭, 캐싱, 미들웨어를 다루기 전에 문서를 확인합니다.
- PRD는 `middleware.ts`를 가정하지만, 이 버전에서도 같은 파일명이 유효한지 확인해야 합니다.
- Tailwind v4는 PostCSS가 아니라 `next.config.ts`의 Turbopack 규칙(`@tailwindcss/turbopack`)으로 연결되어 있습니다.

## 기술 스택

| 영역 | 선택 |
|---|---|
| 프레임워크 | Next.js (App Router) |
| 로그인 | Clerk |
| 데이터베이스 | Neon (Postgres) + Drizzle ORM |
| 번역/요약/분류 | Claude API (`claude-haiku-5-5`) |
| Notion 저장 | Notion MCP 서버 (Claude API MCP connector 경유) |

## 아키텍처

### 폴더 구조 (루트 기준, `src/` 없음, import 별칭 `@/*`)
- `app/`: 뉴스 목록, 카테고리 관리, 로그인 페이지
- `app/api/`: 뉴스 가져오기, 뉴스 목록(카테고리 필터), 카테고리 CRUD, Notion 저장
- `lib/rss.ts`: RSS 수집·파싱
- `lib/claude.ts`: 번역·요약·분류 호출
- `lib/notion.ts`: Notion MCP 연동
- `lib/db/`: Drizzle 스키마와 클라이언트
- `middleware.ts`: Clerk 보호

### 인증과 데이터 격리
- 모든 페이지와 API를 Clerk로 보호하며, 미로그인 접근은 로그인 페이지로 보냅니다.
- 모든 엔드포인트는 Clerk 세션에서 `userId`를 읽고, 기사(`articles`)는 `userId` 기준으로 분리해 저장·조회합니다.
- 카테고리(`categories`)는 `userId` 없이 모든 계정이 공유하는 전역 목록입니다.

### 데이터 모델 (Drizzle)
- `categories`: id, name, createdAt / unique(name). `userId`, `description`, `isDefault` 컬럼은 없습니다.
- `articles`: id, userId, sourceName, url, originalTitle, titleKo, summaryKo, categoryId(nullable), publishedAt, notionPageUrl(nullable), createdAt / unique(userId, url)
- `articles`의 `(userId, url)` 유니크 제약이 중복 수집 방지의 기준입니다.

### 뉴스 가져오기 흐름
- 사용자가 버튼을 눌렀을 때만 실행합니다. 자동·주기 수집은 범위 밖입니다.
- RSS 소스(코드에 고정, 추가/삭제 UI 없음):
  - TechCrunch AI: `https://techcrunch.com/category/artificial-intelligence/feed/`
  - The Verge AI: `https://www.theverge.com/rss/ai-artificial-intelligence/index.xml`
- 소스당 최신 15건까지만 처리하고, 이미 저장된 URL(사용자별)은 제외합니다.
- 신규 기사마다 Claude를 한 번 호출해 JSON으로 한국어 제목, 한국어 요약(2~3문장), 카테고리 1개를 받습니다. 카테고리는 현재 등록된 목록에서 고르고, 맞는 것이 없으면 「기타」입니다.
- 필요하면 묶음 단위로 병렬 처리합니다. 일부 기사가 실패해도 나머지는 저장하고, 완료 시 "N건 추가됨"과 실패 건수를 알립니다.

### 카테고리 규칙
- 카테고리가 하나도 없으면 기본 카테고리를 자동 생성합니다: 모델/연구, 제품/서비스, 투자/비즈니스, 규제/정책, 기타.
- 「기타」는 이름(`name = '기타'`)으로 구분하며 삭제할 수 없습니다. 카테고리를 삭제하면 해당 기사는 「기타」로 이동합니다.
- 이름을 수정할 수 있습니다. 설명 컬럼이 없으므로 Claude 분류는 카테고리 이름만 사용합니다.
- 카테고리는 전역 공유이므로 한 계정의 추가·수정·삭제가 모든 계정에 반영됩니다.
- 변경 사항은 이후 수집부터 반영되며, 기존 기사의 일괄 재분류는 범위 밖입니다.

### Notion 저장
- 서버가 Claude API를 호출하고 Notion MCP 서버를 MCP connector로 연결해, 지정된 Notion 데이터베이스에 페이지를 만듭니다.
- 저장 항목: 한국어 제목, 요약, 카테고리, 출처, 원문 URL, 발행일.
- 성공하면 페이지 URL을 `articles.notionPageUrl`에 저장하고, 카드 버튼은 「저장됨」과 페이지 링크로 바뀝니다. 실패하면 오류 메시지를 보이고 재시도할 수 있어야 합니다.
- 구현은 반드시 `lib/notion.ts` 한 곳에 분리해, 불안정할 경우 Notion API 직접 호출로 교체할 수 있게 합니다.

## 환경변수

모든 비밀 키는 서버에서만 사용하고 클라이언트에 노출하지 않습니다.
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
- `DATABASE_URL` (Neon)
- `ANTHROPIC_API_KEY`
- Notion 연동 토큰, 저장 대상 Notion 데이터베이스 ID

## 구현 순서 (PRD §14)

1. Next.js + Clerk 세팅, 전체 로그인 보호
2. Neon + Drizzle 스키마와 마이그레이션
3. 카테고리 CRUD와 기본 카테고리 생성
4. RSS 수집 + Claude 번역/요약/분류 + 저장
5. 카드 UI + 카테고리 필터
6. Notion 저장(MCP)
7. 오류 처리와 전체 검증

## 알려진 리스크

- Notion MCP는 클라이언트용 도구라 MCP connector와 인증 설정이 필요하고, 저장마다 Claude 호출이 추가되어 느리고 비용이 더 듭니다.
- Vercel 등에 배포하면 함수 실행 시간 제한에 걸릴 수 있어 처리량 조정이나 분할 처리가 필요할 수 있습니다.
- RSS 피드 형식이 바뀌면 파서를 수정해야 합니다.

## 완료 조건 (PRD §15)

- 로그아웃 상태에서 모든 페이지와 API 접근이 차단됩니다.
- "뉴스 가져오기"를 다시 눌러도 중복 기사가 생기지 않습니다.
- 각 카드에 한국어 제목·요약과 카테고리가 표시됩니다.
- 카테고리 추가/수정/삭제가 이후 수집·분류·필터에 반영되고, 「기타」는 삭제할 수 없습니다.
- 「Notion 저장」 후 실제 Notion 데이터베이스에 페이지가 생기고 카드가 「저장됨」으로 바뀝니다.
- 다른 계정으로 로그인하면 내 데이터가 보이지 않습니다.
- RSS/Claude/Notion 실패 시 오류 메시지가 표시됩니다.
