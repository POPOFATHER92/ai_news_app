# PRD: AI News Collector

## 1. 개요
해외 AI 뉴스를 RSS로 수집하고, Claude가 한국어로 번역·요약·카테고리 분류하여 카드 형태로 보여주는 개인용 웹앱. 마음에 드는 뉴스는 Notion에 저장할 수 있다.

## 2. 목표
- 영어 AI 뉴스를 한국어 요약으로 빠르게 훑어본다.
- 뉴스를 카테고리별로 자동 분류하고, 카테고리를 자유롭게 관리한다.
- 선택한 뉴스를 한 번의 클릭으로 Notion에 보관한다.

## 3. 비목표 (이번 범위 제외)
- 자동/주기적 수집 (사용자가 버튼을 눌렀을 때만 수집)
- 다중 사용자 간 공유, 댓글, 소셜 기능
- RSS 소스 추가/삭제 UI (소스는 코드에 고정)
- 모바일 네이티브 앱

## 4. 기술 스택
| 영역 | 선택 |
|---|---|
| 프레임워크 | Next.js (App Router) |
| 로그인 | Clerk |
| 데이터베이스 | Neon (Postgres) + Drizzle ORM |
| 번역/요약/분류 | Claude API (`claude-haiku-5-5`) |
| Notion 저장 | Notion MCP 서버 (Claude API MCP connector 경유) |

## 5. RSS 소스
- TechCrunch AI: https://techcrunch.com/category/artificial-intelligence/feed/
- The Verge AI: https://www.theverge.com/rss/ai-artificial-intelligence/index.xml

## 6. 사용자 시나리오
1. 앱에 접속하면 로그인 화면이 나온다. 로그인하지 않으면 어떤 페이지도 볼 수 없다.
2. 로그인 후 뉴스 목록 화면에서 "뉴스 가져오기" 버튼을 누른다.
3. 새 뉴스가 한국어 제목·요약·카테고리가 붙은 카드로 나타난다.
4. 카테고리 탭을 눌러 해당 카테고리의 뉴스만 본다.
5. 카테고리 관리 화면에서 카테고리를 추가, 수정, 삭제한다.
6. 카드의 "Notion 저장" 버튼을 눌러 해당 뉴스를 Notion에 저장한다.

## 7. 기능 요구사항

### 7.1 인증
- Clerk로 로그인/로그아웃을 처리한다.
- middleware로 모든 페이지와 API를 보호한다. 미로그인 접근은 로그인 페이지로 이동한다.
- 모든 데이터는 `userId` 기준으로 분리 저장·조회한다.

### 7.2 뉴스 가져오기
- 버튼 클릭 시 두 RSS 피드를 서버에서 가져와 파싱한다.
- 소스당 최신 15건까지만 처리한다.
- 이미 저장된 기사(사용자별 URL 기준)는 제외하고 신규 기사만 처리한다.
- 신규 기사마다 Claude를 호출해 아래를 한 번에 생성한다(JSON 출력).
  - 한국어 제목
  - 한국어 요약 (2~3문장)
  - 카테고리 1개 (현재 등록된 카테고리 목록 중 선택, 맞는 것이 없으면 "기타")
- 처리 중에는 로딩 상태를 표시하고, 완료 시 "N건 추가됨"을 알린다.
- 일부 기사 처리에 실패해도 나머지는 저장하고, 실패 건수를 알린다.

### 7.3 뉴스 카드
- 표시 항목: 한국어 제목, 한국어 요약, 출처, 발행일, 카테고리 뱃지, 원문 링크, "Notion 저장" 버튼
- 최신순 정렬
- Notion에 저장된 기사는 버튼이 "저장됨"으로 바뀌고 Notion 페이지 링크를 제공한다.

### 7.4 카테고리 필터
- 상단에 "전체" + 카테고리 탭을 표시하고, 선택한 카테고리의 뉴스만 보여준다.

### 7.5 카테고리 관리
- 추가, 수정(이름·설명), 삭제가 가능하다.
- 설명은 Claude가 분류할 때 힌트로 사용한다.
- 최초 로그인 시 기본 카테고리를 자동 생성한다: 모델/연구, 제품/서비스, 투자/비즈니스, 규제/정책, 기타
- "기타"는 삭제할 수 없다.
- 카테고리를 삭제하면 해당 기사는 "기타"로 이동한다.
- 변경된 카테고리는 이후 수집부터 분류에 반영된다. 기존 기사의 일괄 재분류는 이번 범위에서 제외한다.

### 7.6 Notion 저장
- 카드의 버튼을 누르면 서버가 Claude API를 호출하고, Notion MCP 서버를 MCP connector로 연결해 해당 기사를 지정된 Notion 데이터베이스에 페이지로 생성한다.
- 저장 항목: 제목(한국어), 요약, 카테고리, 출처, 원문 URL, 발행일
- 성공 시 생성된 페이지 URL을 `articles.notionPageUrl`에 저장한다.
- 실패 시 오류 메시지를 보여주고 재시도할 수 있게 한다.
- 구현은 `lib/notion.ts` 한 곳에 분리해, 필요하면 Notion API 직접 호출 방식으로 교체할 수 있게 한다.

## 8. 데이터 모델 (Drizzle)
**categories**
- id, userId, name, description, isDefault(기타 보호용), createdAt
- unique(userId, name)

**articles**
- id, userId, sourceName, url, originalTitle, titleKo, summaryKo, categoryId(nullable, 삭제 시 "기타"로 이동), publishedAt, notionPageUrl(nullable), createdAt
- unique(userId, url)

## 9. API (Route Handler 또는 Server Action)
| 기능 | 동작 |
|---|---|
| 뉴스 가져오기 | RSS 수집 → Claude 처리 → 저장 |
| 뉴스 목록 | 카테고리 필터 지원 |
| 카테고리 CRUD | 목록, 추가, 수정, 삭제 |
| Notion 저장 | 기사 id를 받아 Notion에 저장 |

모든 엔드포인트는 Clerk 세션에서 `userId`를 읽어 사용한다.

## 10. 프로젝트 구조 (초안)
- `app/` : 뉴스 목록 페이지, 카테고리 관리 페이지, 로그인 페이지
- `app/api/` : 위 API
- `lib/rss.ts` : RSS 수집·파싱
- `lib/claude.ts` : 번역·요약·분류 호출
- `lib/notion.ts` : Notion MCP 연동
- `lib/db/` : Drizzle 스키마와 클라이언트
- `middleware.ts` : Clerk 보호

## 11. 환경변수
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
- `DATABASE_URL` (Neon)
- `ANTHROPIC_API_KEY`
- Notion 연동 토큰, 저장 대상 Notion 데이터베이스 ID
- 모든 비밀 키는 서버에서만 사용하고 클라이언트에 노출하지 않는다.

## 12. 비기능 요구사항
- **오류 처리:** RSS, Claude, Notion 호출 실패 시 사용자에게 이해 가능한 메시지를 보여준다.
- **비용 관리:** 모델은 Haiku급, 신규 기사만 호출, 소스당 15건 상한.
- **보안:** 인증 필수, 사용자별 데이터 격리, 키는 환경변수로만 관리.
- **응답 시간:** 수집은 시간이 걸릴 수 있으므로 로딩 표시를 제공하고, 필요 시 기사를 묶음 단위로 병렬 처리한다.

## 13. 리스크 및 열린 이슈
- **Notion MCP 방식:** Notion MCP는 클라이언트용 도구라 웹앱에서 쓰려면 MCP connector와 인증 설정이 필요하고, 저장할 때마다 Claude 호출이 추가되어 느리고 비용이 더 든다. 불안정하면 Notion API 직접 호출로 교체한다.
- **Vercel 등 배포 시 함수 실행 시간 제한:** 수집 처리가 길어질 수 있어 처리량 조정이나 분할 처리가 필요할 수 있다.
- **RSS 피드 형식 변경:** 소스 측 변경 시 파서 수정이 필요하다.

## 14. 구현 순서
1. Next.js + Clerk 세팅, 전체 로그인 보호
2. Neon + Drizzle 스키마와 마이그레이션
3. 카테고리 CRUD와 기본 카테고리 생성
4. RSS 수집 + Claude 번역/요약/분류 + 저장
5. 카드 UI + 카테고리 필터
6. Notion 저장(MCP)
7. 오류 처리와 전체 검증

## 15. 검증 기준 (완료 조건)
- 로그아웃 상태에서 모든 페이지와 API 접근이 차단된다.
- "뉴스 가져오기" 후 카드가 생성되고, 다시 눌러도 중복 기사가 생기지 않는다.
- 각 카드에 한국어 제목·요약과 카테고리가 표시된다.
- 카테고리 추가/수정/삭제가 이후 수집·분류·필터에 반영된다.
- "기타"는 삭제할 수 없고, 카테고리 삭제 시 기사가 "기타"로 이동한다.
- "Notion 저장" 후 실제 Notion 데이터베이스에 페이지가 생성되고 카드가 "저장됨"으로 바뀐다.
- 다른 계정으로 로그인하면 내 데이터가 보이지 않는다.
- RSS/Claude/Notion 실패 시 오류 메시지가 표시된다.
