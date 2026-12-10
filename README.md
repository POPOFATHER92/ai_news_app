# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 모아, Claude가 한국어로 번역·요약하고 카테고리를 붙여 카드로 보여 주는 개인용 웹앱입니다. 마음에 드는 뉴스는 버튼 하나로 Notion 데이터베이스에 저장할 수 있습니다.

## 주요 기능

- **뉴스 가져오기**: 버튼을 누르면 RSS 소스마다 최신 15건을 가져오고, 이미 저장한 기사는 건너뜁니다.
- **한국어 번역·요약·분류**: 새 기사마다 Claude(`claude-haiku-5-5`)가 한국어 제목, 2~3문장 요약, 카테고리 1개를 만듭니다.
- **카테고리 필터**: 카테고리 칩을 눌러 해당 뉴스만 봅니다. 카테고리 바에서 새 카테고리를 바로 추가할 수 있습니다.
- **Notion 저장**: 카드의 「Notion 저장」을 누르면 지정한 Notion 데이터베이스에 페이지가 생기고, 버튼이 「저장됨 ↗」 링크로 바뀝니다.
- **계정별 데이터 분리**: Clerk로 로그인하며, 기사는 계정마다 따로 저장됩니다. 카테고리는 모든 계정이 함께 씁니다.

### RSS 소스

| 소스 | 피드 |
|---|---|
| TechCrunch AI | https://techcrunch.com/category/artificial-intelligence/feed/ |
| The Verge AI | https://www.theverge.com/rss/ai-artificial-intelligence/index.xml |

## 기술 스택

| 영역 | 사용 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router), React 19, TypeScript |
| 스타일 | Tailwind CSS v4 |
| 로그인 | Clerk |
| 데이터베이스 | Neon (Postgres) + Drizzle ORM |
| 번역·요약·분류 | Claude API (`@anthropic-ai/sdk`) |
| Notion 저장 | Notion API (내부 통합 토큰) |
| RSS 파싱 | rss-parser |

## 시작하기

### 1. 준비물

- Node.js 20 이상
- [Clerk](https://clerk.com) 애플리케이션
- [Neon](https://neon.tech) Postgres 데이터베이스
- [Anthropic API 키](https://console.anthropic.com)
- Notion [내부 통합](https://www.notion.so/profile/integrations)과 저장할 데이터베이스

### 2. 설치

```bash
git clone https://github.com/POPOFATHER92/ai_news_app.git
cd ai_news_app
npm install
```

### 3. 환경변수

프로젝트 루트에 `.env.local`을 만들고 아래 값을 채웁니다. 모든 비밀 키는 서버에서만 쓰입니다.

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Neon
DATABASE_URL=

# Claude
ANTHROPIC_API_KEY=

# Notion
NOTION_TOKEN=          # 내부 통합 토큰 (ntn_...)
NOTION_DATABASE_ID=    # 저장할 데이터베이스 ID (32자리)
```

### 4. Notion 데이터베이스 준비

데이터베이스에 다음 속성을 만듭니다. 이름과 종류가 정확히 같아야 합니다.

| 속성 이름 | 종류 |
|---|---|
| 제목 | 제목(Title) |
| 요약 | 텍스트 |
| 카테고리 | 선택(Select) |
| 출처 | 선택(Select) |
| 원문 URL | URL |
| 발행일 | 날짜 |

그다음 데이터베이스 오른쪽 위 `···` → 「연결」에서 만든 통합을 추가해야 앱이 페이지를 만들 수 있습니다.

### 5. 데이터베이스 마이그레이션

```bash
npx drizzle-kit migrate
```

### 6. 실행

```bash
npm run dev
```

http://localhost:3000/dashboard 에서 로그인한 뒤 「뉴스 가져오기」를 누릅니다. 카테고리가 하나도 없으면 기본 카테고리(모델/연구, 제품/서비스, 투자/비즈니스, 규제/정책, 기타)가 자동으로 만들어집니다.

## 명령어

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 빌드 결과 실행 |
| `npm run lint` | ESLint 검사 |
| `npx drizzle-kit generate` | 스키마 변경으로 마이그레이션 파일 생성 |
| `npx drizzle-kit migrate` | 마이그레이션 적용 |

## 프로젝트 구조

```
app/
  dashboard/            뉴스 대시보드 (카드 목록 + 카테고리 필터)
  api/
    news/fetch/         POST: RSS 수집 → Claude 번역·분류 → 저장
    news/[id]/notion/   POST: 기사 하나를 Notion에 저장
    categories/         POST: 카테고리 추가
components/             헤더, 카테고리 바, 뉴스 카드, Notion 저장 버튼 등
lib/
  rss.ts                RSS 수집·파싱
  claude.ts             번역·요약·분류 호출
  ingest.ts             뉴스 가져오기 흐름 (중복 제외, 병렬 처리)
  notion.ts             Notion 페이지 생성
  categories.ts         카테고리 조회·기본값 생성
  categoryColor.ts      카테고리별 뱃지 색
  db/                   Drizzle 스키마와 클라이언트
drizzle/                마이그레이션 파일
proxy.ts                Clerk 인증 (미로그인 API 요청 차단)
```

## 데이터 모델

- `categories`: `id`, `name`(unique), `createdAt`. 모든 계정이 공유합니다.
- `articles`: `id`, `userId`, `sourceName`, `url`, `originalTitle`, `titleKo`, `summaryKo`, `categoryId`, `publishedAt`, `notionPageUrl`, `createdAt`. `(userId, url)` 유니크 제약으로 중복 수집을 막습니다.

## 참고 문서

- [`PRD.md`](PRD.md): 기능 범위, 데이터 모델, API, 구현 순서
- [`ui.md`](ui.md): 색상, 글자, 레이아웃, 컴포넌트 등 UI 기준
- [`CLAUDE.md`](CLAUDE.md): Claude Code 작업 안내
