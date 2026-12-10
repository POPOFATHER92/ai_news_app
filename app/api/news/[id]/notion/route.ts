import { auth } from "@clerk/nextjs/server";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { articles, categories } from "@/lib/db/schema";
import { NotionSaveError, saveArticleToNotion } from "@/lib/notion";

// Notion API 응답이 느릴 때를 대비해 여유를 둔다.
export const maxDuration = 60;

// Notion 저장: 현재 사용자의 기사 하나를 Notion 데이터베이스에 페이지로 만든다.
export async function POST(_req: NextRequest, ctx: RouteContext<"/api/news/[id]/notion">) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await ctx.params;
  const articleId = Number(id);
  if (!Number.isInteger(articleId) || articleId <= 0) {
    return NextResponse.json({ error: "기사를 찾을 수 없습니다." }, { status: 404 });
  }

  const [article] = await db
    .select({
      titleKo: articles.titleKo,
      summaryKo: articles.summaryKo,
      sourceName: articles.sourceName,
      url: articles.url,
      publishedAt: articles.publishedAt,
      notionPageUrl: articles.notionPageUrl,
      categoryName: categories.name,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(and(eq(articles.id, articleId), eq(articles.userId, userId)));

  if (!article) {
    return NextResponse.json({ error: "기사를 찾을 수 없습니다." }, { status: 404 });
  }

  // 이미 저장된 기사는 새 페이지를 만들지 않는다.
  if (article.notionPageUrl) {
    return NextResponse.json({ notionPageUrl: article.notionPageUrl });
  }

  try {
    const { pageUrl } = await saveArticleToNotion(article);

    // 동시에 두 번 저장된 경우에는 먼저 기록된 URL을 유지한다.
    const [updated] = await db
      .update(articles)
      .set({ notionPageUrl: pageUrl })
      .where(
        and(eq(articles.id, articleId), eq(articles.userId, userId), isNull(articles.notionPageUrl)),
      )
      .returning({ notionPageUrl: articles.notionPageUrl });

    if (updated) return NextResponse.json({ notionPageUrl: updated.notionPageUrl });

    const [current] = await db
      .select({ notionPageUrl: articles.notionPageUrl })
      .from(articles)
      .where(and(eq(articles.id, articleId), eq(articles.userId, userId)));
    return NextResponse.json({ notionPageUrl: current?.notionPageUrl ?? pageUrl });
  } catch (error) {
    if (error instanceof NotionSaveError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    console.error("[api/news/notion] 실패:", error);
    return NextResponse.json(
      { error: "Notion에 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
