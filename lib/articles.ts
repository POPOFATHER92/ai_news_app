import { and, asc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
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

// ILIKE 패턴에서 %, _, \는 특수 문자라 글자 그대로 찾도록 이스케이프한다.
function likePattern(keyword: string) {
  return `%${keyword.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

// 사용자의 기사를 최신순으로 가져온다. 발행일이 없으면 수집일 기준으로 뒤에 둔다.
// keyword가 있으면 한국어 제목·요약과 원문 제목에서 대소문자 구분 없이 찾는다.
export async function getArticles(
  userId: string,
  categoryId?: number,
  keyword?: string,
): Promise<ArticleWithCategory[]> {
  const conditions: SQL[] = [eq(articles.userId, userId)];
  if (categoryId !== undefined) conditions.push(eq(articles.categoryId, categoryId));
  if (keyword) {
    const pattern = likePattern(keyword);
    conditions.push(
      or(
        ilike(articles.titleKo, pattern),
        ilike(articles.summaryKo, pattern),
        ilike(articles.originalTitle, pattern),
      )!,
    );
  }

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
    .where(and(...conditions))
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
