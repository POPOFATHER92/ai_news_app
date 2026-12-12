# UI 가이드: AI 뉴스 수집기

이 문서는 「AI 뉴스 수집기」 화면을 만들 때 따르는 UI 기준입니다. 스타일은 모두 Tailwind CSS v4 유틸리티 클래스로 작성합니다. 기능 범위는 `PRD.md`를 따릅니다.

## 1. 디자인 원칙

- **읽기 편하게**: 한국어 제목과 요약이 주인공입니다. 장식보다 글자 크기, 줄 간격, 여백을 먼저 챙깁니다.
- **깔끔하게**: 흰 배경, 옅은 회색 테두리, 포인트 색 하나만 씁니다. 그림자는 약하게, 둥근 모서리는 일정하게 둡니다.
- **한눈에**: 카드 하나에서 제목, 요약, 출처, 날짜, 카테고리, 동작 버튼을 모두 볼 수 있어야 합니다.
- **일관되게**: 같은 역할의 요소는 이 문서의 같은 클래스 조합을 씁니다.

## 2. 앱 이름

- 화면에 보이는 앱 이름은 **AI 뉴스 수집기**입니다. 헤더와 `<title>`(metadata)에 같은 이름을 씁니다.
- 현재 `components/Header.tsx`와 `app/layout.tsx`의 `metadata.title`은 "AI News Collector"로 되어 있으므로 이 이름으로 바꿉니다.

## 3. 색상

포인트 색은 `indigo` 하나, 중립 색은 `slate`를 씁니다.

| 역할 | 클래스 |
|---|---|
| 페이지 배경 | `bg-slate-50` |
| 카드·헤더 배경 | `bg-white` |
| 테두리 | `border-slate-200` |
| 본문 글자 (제목) | `text-slate-900` |
| 보조 글자 (요약) | `text-slate-600` |
| 메타 정보 (출처·날짜) | `text-slate-500` |
| 포인트 (주요 버튼, 선택된 카테고리) | `bg-indigo-600`, `text-indigo-600`, 호버 `hover:bg-indigo-700` |
| 성공 (저장됨) | `text-emerald-700`, `bg-emerald-50` |
| 오류 | `text-red-700`, `bg-red-50`, `border-red-200` |

- 카테고리 뱃지는 카테고리마다 색을 다르게 합니다. 카테고리는 사용자가 마음대로 추가하므로 이름별로 색을 고정하지 않고, `lib/categoryColor.ts`의 `categoryColor(id, name)`가 카테고리 id로 8색 팔레트(`bg-{색}-50 text-{색}-700`, 밝은 색은 `-800`)에서 골라 같은 카테고리는 항상 같은 색이 되게 합니다. 포인트 색(`indigo`)과 오류 색(`red`)은 팔레트에서 뺍니다.
- 「기타」와 미분류 기사는 중립 색 `bg-slate-100 text-slate-700`을 씁니다.
- 카테고리 바의 칩도 같은 색을 씁니다. 선택되지 않은 칩은 카드 라벨과 같은 옅은 색(`soft`), 선택된 칩은 같은 계열의 진한 색(`solid`, 예: `bg-sky-600 text-white`)입니다. 「전체」 칩만 포인트 색(`indigo`)을 유지합니다.
- **다크 모드**: 헤더 오른쪽 위의 토글 버튼(`components/ThemeToggle.tsx`)으로 전환합니다. `globals.css`의 `@custom-variant dark`로 `<html class="dark">`일 때 `dark:` 변형이 적용되고, 선택은 `localStorage("theme")`에 저장됩니다(저장값이 없으면 OS 설정). 첫 화면 깜빡임은 `app/layout.tsx`의 인라인 스크립트가 막습니다.
- 다크 모드 색 대응: 페이지 배경 `dark:bg-slate-950`, 카드·헤더·푸터 `dark:bg-slate-900`, 테두리 `dark:border-slate-800`(입력창·보조 버튼은 `-700`), 제목 `dark:text-slate-100`, 요약 `dark:text-slate-300`, 메타 `dark:text-slate-400`, 카테고리 뱃지 `dark:bg-{색}-500/15 dark:text-{색}-300`, 저장됨 `dark:bg-emerald-500/15 dark:text-emerald-300`, 오류 글자 `dark:text-red-400`. 새 요소를 만들 때도 이 대응을 함께 붙입니다.

## 4. 글꼴과 글자

- 글꼴은 `app/layout.tsx`에서 불러오는 Geist(`font-sans`)를 기본으로 하고, 한글은 시스템 글꼴로 대체됩니다. `globals.css`의 `body { font-family: Arial ... }`은 지워서 `font-sans`가 적용되게 합니다.
- 본문은 `leading-relaxed`로 줄 간격을 넉넉히 둡니다.
- 한국어 줄바꿈이 단어 중간에서 끊기지 않도록 카드 텍스트에 `break-keep`을 씁니다.

| 요소 | 클래스 |
|---|---|
| 페이지 제목 | `text-2xl font-bold text-slate-900` |
| 헤더 앱 이름 | `text-lg font-bold text-slate-900` |
| 카드 제목 | `text-lg font-semibold leading-snug text-slate-900` |
| 카드 요약 | `text-[15px] leading-relaxed text-slate-600` |
| 메타 정보 | `text-sm text-slate-500` |
| 뱃지·작은 버튼 | `text-xs font-medium` / `text-sm font-medium` |

## 5. 간격과 모양

- 간격은 4의 배수(`2`, `3`, `4`, `6`, `8`)만 씁니다.
- 둥근 모서리: 카드 `rounded-xl`, 버튼·입력창 `rounded-lg`, 뱃지·카테고리 칩 `rounded-full`.
- 그림자: 카드 기본 `shadow-sm`, 호버 시 `hover:shadow-md`. 그 외에는 그림자를 쓰지 않습니다.
- 콘텐츠 최대 폭은 `max-w-6xl mx-auto px-4 sm:px-6`입니다.

## 6. 화면 구성

메인 화면(`/`)은 뉴스 대시보드입니다.

```
┌──────────────────────────────────────────────────────────┐
│ AI 뉴스 수집기                       [카테고리 관리] (프로필) │  헤더
├──────────────────────────────────────────────────────────┤
│ 뉴스                                     [뉴스 가져오기]     │  페이지 제목 줄
│                                                          │
│ (전체) (모델/연구) (제품/서비스) (투자/비즈니스) ... [+ 추가]   │  카테고리 바
│                                                          │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐             │
│ │ 뉴스 카드    │ │ 뉴스 카드    │ │ 뉴스 카드    │             │  카드 그리드
│ └────────────┘ └────────────┘ └────────────┘             │
└──────────────────────────────────────────────────────────┘
```

```tsx
<main className="flex-1 bg-slate-50">
  <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    {/* 페이지 제목 줄 */}
    {/* 카테고리 바 */}
    {/* 카드 그리드 */}
  </div>
</main>
```

### 6.1 헤더

```tsx
<header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
  <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
    <Link href="/" className="text-lg font-bold text-slate-900">AI 뉴스 수집기</Link>
    <div className="flex items-center gap-4">
      <Link href="/categories" className="text-sm font-medium text-slate-600 hover:text-slate-900">
        카테고리 관리
      </Link>
      <UserButton />
    </div>
  </div>
</header>
```

### 6.2 페이지 제목 줄

```tsx
<div className="mb-6 flex items-center justify-between gap-4">
  <h1 className="text-2xl font-bold text-slate-900">뉴스</h1>
  <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
    뉴스 가져오기
  </button>
</div>
```

- 가져오는 중에는 버튼을 `disabled`로 두고 문구를 「가져오는 중…」으로 바꾸며, 앞에 작은 스피너를 붙입니다.

### 6.3 카테고리 바

뉴스 카드 목록 바로 위에 카테고리를 칩 형태로 한 줄에 보여 줍니다. 맨 앞은 「전체」, 맨 끝은 「+ 추가」 버튼입니다.

```tsx
<nav aria-label="카테고리" className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
  {/* 선택된 칩 */}
  <button aria-pressed="true"
    className="shrink-0 rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white">
    전체
  </button>
  {/* 선택되지 않은 칩 */}
  <button aria-pressed="false"
    className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900">
    모델/연구
  </button>
  {/* 카테고리 추가 버튼: 항상 마지막 */}
  <button
    className="shrink-0 rounded-full border border-dashed border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-500 hover:border-indigo-400 hover:text-indigo-600">
    + 추가
  </button>
</nav>
```

- 순서: 「전체」 → 등록된 카테고리(생성 순, 「기타」는 맨 뒤) → 「+ 추가」.
- 칩이 많으면 줄바꿈하지 않고 가로 스크롤합니다(`overflow-x-auto`, 칩은 `shrink-0`).
- 칩을 누르면 해당 카테고리의 뉴스만 보입니다. 선택 상태는 URL 쿼리(`?category=<id>`)로 유지해 새로고침해도 남게 합니다.
- **「+ 추가」 동작**: 누르면 버튼 자리가 작은 입력창으로 바뀝니다. Enter로 저장, Esc 또는 포커스 이탈로 취소합니다. 저장되면 새 칩이 「기타」 앞에 생기고 입력창은 다시 「+ 추가」 버튼이 됩니다.

```tsx
<form className="flex shrink-0 items-center gap-1">
  <input autoFocus placeholder="새 카테고리"
    className="w-32 rounded-full border border-indigo-400 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-indigo-200" />
</form>
```

- 이름이 비었거나 이미 있으면 저장하지 않고 입력창 아래에 `text-xs text-red-600`으로 이유를 보여 줍니다.
- 이름 수정과 삭제는 카테고리 관리 화면(`/categories`)에서 합니다. 카테고리 바에서는 추가만 합니다.

### 6.4 뉴스 카드 그리드

```tsx
<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
  {/* 카드들 (최신순) */}
</div>
```

### 6.5 뉴스 카드

표시 항목: 카테고리 뱃지, 한국어 제목, 한국어 요약, 출처, 발행일, 원문 링크, Notion 저장 버튼.

```tsx
<article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
  <span className={`mb-3 w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryColor(categoryId, categoryName).soft}`}>
    모델/연구
  </span>

  <h2 className="mb-2 break-keep text-lg font-semibold leading-snug text-slate-900">
    <a href={url} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600">
      {titleKo}
    </a>
  </h2>

  <p className="mb-4 line-clamp-4 break-keep text-[15px] leading-relaxed text-slate-600">
    {summaryKo}
  </p>

  <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
    <p className="text-sm text-slate-500">
      {sourceName} · <time dateTime={publishedAt}>2026. 12. 10.</time>
    </p>
    {/* Notion 버튼 */}
  </div>
</article>
```

- 제목은 원문 링크입니다(새 탭). 별도 「원문」 링크는 두지 않아 카드를 단순하게 유지합니다.
- 요약은 4줄까지만 보이고 넘치면 말줄임합니다(`line-clamp-4`).
- 날짜는 `Intl.DateTimeFormat("ko-KR")` 형식(예: 2026. 12. 10.)으로 표시합니다.
- `mt-auto`로 메타 줄을 카드 아래에 붙여, 같은 줄 카드들의 하단이 맞게 합니다.

### 6.6 Notion 저장 버튼 상태

| 상태 | 모양 |
|---|---|
| 기본 | `rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50` 「Notion 저장」 |
| 저장 중 | 같은 모양 + `disabled opacity-50`, 문구 「저장 중…」 |
| 저장됨 | `rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700` 링크 「저장됨 ↗」(Notion 페이지, 새 탭) |
| 실패 | 기본 버튼 문구를 「다시 시도」로 바꾸고, 메타 줄 위에 `text-xs text-red-600` 오류 메시지 |

## 7. 버튼 종류

| 종류 | 클래스 | 용도 |
|---|---|---|
| 주요 | `rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700` | 뉴스 가져오기, 저장 |
| 보조 | `rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50` | Notion 저장, 취소 |
| 위험 | `rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50` | 카테고리 삭제 |

모든 버튼에 `disabled:cursor-not-allowed disabled:opacity-50`을 붙이고, 키보드 포커스가 보이도록 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500`을 씁니다.

## 8. 상태 화면

### 알림 (뉴스 가져오기 결과)

페이지 제목 줄 아래에 띠 형태로 보이고, 5초 뒤 사라지거나 닫기 버튼으로 닫습니다.

```tsx
{/* 성공 */}
<div role="status" className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
  12건 추가됨 · 실패 1건
</div>
{/* 오류 */}
<div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
  뉴스를 가져오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
</div>
```

- 새 기사가 0건이면 「새 뉴스가 없습니다」를 중립 색(`border-slate-200 bg-white text-slate-700`)으로 보여 줍니다.

### 빈 화면

```tsx
<div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
  <p className="text-base font-medium text-slate-900">아직 뉴스가 없습니다</p>
  <p className="mt-1 text-sm text-slate-500">「뉴스 가져오기」를 눌러 최신 AI 뉴스를 받아 보세요.</p>
</div>
```

- 특정 카테고리에 기사가 없을 때는 「이 카테고리에 뉴스가 없습니다」로 문구만 바꿉니다.

### 로딩

카드 모양의 스켈레톤을 3~6개 보여 줍니다.

```tsx
<div className="animate-pulse rounded-xl border border-slate-200 bg-white p-5">
  <div className="mb-3 h-5 w-16 rounded-full bg-slate-100" />
  <div className="mb-2 h-5 w-full rounded bg-slate-100" />
  <div className="mb-4 h-5 w-2/3 rounded bg-slate-100" />
  <div className="h-16 w-full rounded bg-slate-100" />
</div>
```

## 9. 카테고리 관리 화면 (`/categories`)

메인과 같은 폭·배경을 쓰고, 카테고리를 목록으로 보여 줍니다.

```tsx
<ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
  <li className="flex items-center justify-between px-5 py-3">
    <span className="text-[15px] text-slate-900">모델/연구</span>
    <div className="flex gap-1">
      {/* 보조 버튼 「수정」, 위험 버튼 「삭제」 */}
    </div>
  </li>
</ul>
```

- 수정은 그 줄의 이름이 입력창으로 바뀌는 인라인 방식입니다.
- 「기타」 줄에는 삭제 버튼 대신 `text-xs text-slate-400` 「기본 카테고리」를 표시합니다.
- 삭제 전에 「이 카테고리의 뉴스는 '기타'로 이동합니다. 삭제할까요?」를 확인합니다.
- 카테고리는 모든 계정이 함께 쓰므로, 목록 위에 `text-sm text-slate-500`으로 「카테고리 변경은 모든 사용자에게 적용됩니다」를 안내합니다.

## 10. 반응형

| 폭 | 카드 열 수 | 비고 |
|---|---|---|
| 기본 (< 768px) | 1열 | 카테고리 바 가로 스크롤, 좌우 여백 `px-4` |
| `md` (≥ 768px) | 2열 | |
| `lg` (≥ 1024px) | 3열 | 콘텐츠 최대 폭 `max-w-6xl` |

## 11. 접근성

- 카테고리 칩은 `<button aria-pressed>`로 선택 상태를 알립니다.
- 알림 띠는 성공 `role="status"`, 오류 `role="alert"`를 씁니다.
- 새 탭으로 여는 링크는 `target="_blank" rel="noopener noreferrer"`를 붙입니다.
- 글자와 배경의 대비는 `slate-500` 이상(더 진한 색)만 본문에 씁니다. `slate-400`은 보조 안내 문구에만 씁니다.
- 아이콘만 있는 버튼에는 `aria-label`을 붙입니다.
