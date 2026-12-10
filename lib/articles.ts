import { asc, eq, sql, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { articles, categories } from "@/lib/db/schema";

export type ArticleWithCategory = {
  id: number;
  sourceName: string;
  url: string;
  titleKo: string;
  summaryKo: string;
  publishedAt: Date | null;
  notionPageUrl: string | null;
  categoryId: number | null;
  categoryName: string | null;
};

// 사용자의 기사를 최신순으로 가져온다. 발행일이 없으면 수집일 기준으로 뒤에 둔다.
export async function getArticles(
  userId: string,
  categoryId?: number,
): Promise<ArticleWithCategory[]> {
  return db
    .select({
      id: articles.id,
      sourceName: articles.sourceName,
      url: articles.url,
      titleKo: articles.titleKo,
      summaryKo: articles.summaryKo,
      publishedAt: articles.publishedAt,
      notionPageUrl: articles.notionPageUrl,
      categoryId: articles.categoryId,
      categoryName: categories.name,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(
      categoryId === undefined
        ? eq(articles.userId, userId)
        : and(eq(articles.userId, userId), eq(articles.categoryId, categoryId)),
    )
    .orderBy(
      sql`${articles.publishedAt} desc nulls last`,
      sql`${articles.createdAt} desc`,
    );
}

// 카테고리는 생성 순, 「기타」는 맨 뒤.
export async function getCategories() {
  return db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(sql`${categories.name} = '기타'`, asc(categories.createdAt), asc(categories.id));
}
