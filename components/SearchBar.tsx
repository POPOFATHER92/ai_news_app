import Form from "next/form";
import Link from "next/link";

type Props = {
  query: string;
  categoryId?: number;
};

// 키워드 검색. GET 폼이라 Enter나 「검색」 버튼으로 /dashboard?q=...로 이동하고,
// 선택된 카테고리는 숨은 입력으로 함께 보내 유지한다.
export default function SearchBar({ query, categoryId }: Props) {
  const clearHref = categoryId === undefined ? "/dashboard" : `/dashboard?category=${categoryId}`;

  return (
    <Form action="/dashboard" role="search" className="flex shrink-0 items-center gap-2 md:w-80">
      {categoryId !== undefined && <input type="hidden" name="category" value={categoryId} />}
      <div className="relative min-w-0 flex-1">
        <input
          // 검색어가 바뀌면(초기화 포함) 입력창을 새로 그려 URL과 맞춘다.
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          maxLength={100}
          placeholder="키워드로 뉴스 검색"
          aria-label="뉴스 검색어"
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-900"
        />
      </div>
      <button
        type="submit"
        className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        검색
      </button>
      {query && (
        <Link
          href={clearHref}
          className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          초기화
        </Link>
      )}
    </Form>
  );
}
