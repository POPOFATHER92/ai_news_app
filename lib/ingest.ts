import { and, eq, inArray } from "drizzle-orm";
import { getCategories } from "@/lib/articles";
import { ensureDefaultCategories, FALLBACK_CATEGORY } from "@/lib/categories";
import { processArticle } from "@/lib/claude";
import { db } from "@/lib/db";
import { articles, type NewArticle } from "@/lib/db/schema";
import { FEED_SOURCES, fetchFeed, type FeedItem } from "@/lib/rss";

const WINDOW_MS = 24 * 60 * 60 * 1000; // 지난 24시간
const MAX_PER_SOURCE = 15; // 소스당 최대 처리 건수
const CONCURRENCY = 5; // Claude 동시 호출 수

export type IngestResult = {
  added: number;
  failed: number; // 번역 또는 저장에 실패한 기사 수
  failedSources: string[]; // 피드를 가져오지 못한 소스
};

export async function ingestNews(userId: string): Promise<IngestResult> {
  // 1. 피드를 동시에 가져온다. 한 소스가 실패해도 나머지는 계속한다.
  const since = Date.now() - WINDOW_MS;
  const settled = await Promise.allSettled(FEED_SOURCES.map(fetchFeed));

  const failedSources: string[] = [];
  const candidates: FeedItem[] = [];
  settled.forEach((result, i) => {
    if (result.status === "rejected") {
      console.error(`[ingest] ${FEED_SOURCES[i].name} 수집 실패:`, result.reason);
      failedSources.push(FEED_SOURCES[i].name);
      return;
    }
    const recent = result.value
      .filter((item) => item.publishedAt.getTime() >= since)
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
      .slice(0, MAX_PER_SOURCE);
    candidates.push(...recent);
  });

  // 2. 같은 URL이 두 번 나오거나 이미 저장된 기사는 Claude를 부르기 전에 뺀다.
  const unique = [...new Map(candidates.map((item) => [item.url, item])).values()];
  if (unique.length === 0) return { added: 0, failed: 0, failedSources };

  const existing = await db
    .select({ url: articles.url })
    .from(articles)
    .where(and(eq(articles.userId, userId), inArray(articles.url, unique.map((i) => i.url))));
  const existingUrls = new Set(existing.map((row) => row.url));
  const fresh = unique.filter((item) => !existingUrls.has(item.url));

  if (fresh.length === 0) return { added: 0, failed: 0, failedSources };

  // 3. 분류에 쓸 카테고리 목록을 수집 시점에 읽는다. 추가·수정은 다음 수집부터 반영된다.
  await ensureDefaultCategories();
  const categoryList = await getCategories();
  const nameToId = new Map(categoryList.map((c) => [c.name, c.id]));
  const fallbackId = nameToId.get(FALLBACK_CATEGORY) ?? null;
  const names = categoryList.map((c) => c.name) as [string, ...string[]];

  // 4. 묶음 단위로 병렬 처리(번역·요약·분류)한다. 실패한 기사는 건너뛰고 건수만 센다.
  const rows: NewArticle[] = [];
  let failed = 0;
  for (let i = 0; i < fresh.length; i += CONCURRENCY) {
    const batch = fresh.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(
      batch.map((item) => processArticle(item, names, FALLBACK_CATEGORY)),
    );
    results.forEach((result, j) => {
      const item = batch[j];
      if (result.status === "rejected") {
        console.error(`[ingest] 처리 실패 ${item.url}:`, result.reason);
        failed++;
        return;
      }
      rows.push({
        userId,
        sourceName: item.sourceName,
        url: item.url,
        originalTitle: item.title,
        titleKo: result.value.titleKo,
        summaryKo: result.value.summaryKo,
        categoryId: nameToId.get(result.value.category) ?? fallbackId,
        publishedAt: item.publishedAt,
      });
    });
  }

  // 5. 저장한다. 동시에 두 번 눌러도 (userId, url) 유니크 제약이 중복을 막는다.
  if (rows.length === 0) return { added: 0, failed, failedSources };
  const inserted = await db
    .insert(articles)
    .values(rows)
    .onConflictDoNothing({ target: [articles.userId, articles.url] })
    .returning({ id: articles.id });

  return { added: inserted.length, failed, failedSources };
}
