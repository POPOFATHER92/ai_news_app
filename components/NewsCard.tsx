import type { ArticleWithCategory } from "@/lib/articles";
import { categoryColor } from "@/lib/categoryColor";
import NotionSaveFooter from "@/components/NotionSaveFooter";

const dateFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul" });

export default function NewsCard({ article }: { article: ArticleWithCategory }) {
  const {
    id,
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
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:shadow-none dark:hover:border-slate-700">
      <span
        className={`mb-3 w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryColor(categoryId, categoryName).soft}`}
      >
        {categoryName ?? "기타"}
      </span>

      <h2 className="mb-2 break-keep text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
        <a href={url} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400">
          {titleKo}
        </a>
      </h2>

      <p className="mb-4 line-clamp-4 break-keep text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
        {summaryKo}
      </p>

      <NotionSaveFooter articleId={id} notionPageUrl={notionPageUrl}>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {sourceName}
          {publishedAt && (
            <>
              {" · "}
              <time dateTime={publishedAt.toISOString()}>{dateFormat.format(publishedAt)}</time>
            </>
          )}
        </p>
      </NotionSaveFooter>
    </article>
  );
}
