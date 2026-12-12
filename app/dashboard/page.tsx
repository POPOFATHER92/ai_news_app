import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import CategoryBar from "@/components/CategoryBar";
import NewsCard from "@/components/NewsCard";
import NewsHeader from "@/components/NewsHeader";
import SearchBar from "@/components/SearchBar";
import { getArticles, getCategories } from "@/lib/articles";

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <main className="flex-1 bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <NewsHeader />

        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

// 로그인 정보와 URL 쿼리는 요청 시점 데이터라 Suspense 안에서 읽는다.
async function DashboardContent({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  const { userId } = await auth();
  if (!userId) return null;

  const { category, q } = await searchParams;
  const query = (typeof q === "string" ? q : "").trim().slice(0, 100);
  const parsed = Number(typeof category === "string" ? category : NaN);

  const categories = await getCategories();
  const selectedId = categories.some((c) => c.id === parsed) ? parsed : undefined;
  const articles = await getArticles(userId, selectedId, query || undefined);

  return (
    <>
      {/* 카테고리 바와 검색창을 한 줄에 둔다. 좁은 화면에서는 검색창이 아래로 내려간다. */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
        <CategoryBar categories={categories} selectedId={selectedId} query={query} />
        <SearchBar query={query} categoryId={selectedId} />
      </div>

      {articles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 dark:border-slate-700 dark:bg-slate-900 py-16 text-center">
          <p className="break-keep text-base font-medium text-slate-900 dark:text-slate-100">
            {query
              ? `「${query}」에 맞는 뉴스가 없습니다`
              : selectedId === undefined
                ? "아직 뉴스가 없습니다"
                : "이 카테고리에 뉴스가 없습니다"}
          </p>
          {query ? (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">다른 키워드로 검색해 보세요.</p>
          ) : selectedId === undefined && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              「뉴스 가져오기」를 눌러 최신 AI 뉴스를 받아 보세요.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
        <div className="flex flex-1 gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-8 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
        <div className="h-9 animate-pulse rounded-lg bg-slate-200 md:w-80 dark:bg-slate-800" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 h-5 w-16 rounded-full bg-slate-100 dark:bg-slate-800" />
            <div className="mb-2 h-5 w-full rounded bg-slate-100 dark:bg-slate-800" />
            <div className="mb-4 h-5 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-16 w-full rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </>
  );
}
