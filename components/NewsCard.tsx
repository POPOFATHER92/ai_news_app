import type { ArticleWithCategory } from "@/lib/articles";
import { categoryColor } from "@/lib/categoryColor";

const dateFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul" });

export default function NewsCard({ article }: { article: ArticleWithCategory }) {
  const {
    url,
    titleKo,
    summaryKo,
    sourceName,
    publishedAt,
    categoryId,
    categoryName,
    notionPageUrl,
  } = article;

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <span
        className={`mb-3 w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryColor(categoryId, categoryName).soft}`}
      >
        {categoryName ?? "기타"}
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
          {sourceName}
          {publishedAt && (
            <>
              {" · "}
              <time dateTime={publishedAt.toISOString()}>{dateFormat.format(publishedAt)}</time>
            </>
          )}
        </p>
        {notionPageUrl ? (
          <a
            href={notionPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            저장됨 ↗
          </a>
        ) : (
          // Notion 저장은 구현 순서 6단계에서 연결한다.
          <button
            type="button"
            disabled
            className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Notion 저장
          </button>
        )}
      </div>
    </article>
  );
}
