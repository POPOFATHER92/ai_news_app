import Parser from "rss-parser";

export type FeedSource = { name: string; url: string };

// 코드에 고정된 RSS 소스 (추가/삭제 UI 없음)
export const FEED_SOURCES: FeedSource[] = [
  { name: "TechCrunch AI", url: "https://techcrunch.com/category/artificial-intelligence/feed/" },
  { name: "The Verge AI", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml" },
];

export type FeedItem = {
  sourceName: string;
  url: string;
  title: string;
  description: string;
  publishedAt: Date;
};

const parser = new Parser();

// 피드 하나를 받아 공통 형태로 바꾼다. RSS 2.0(TechCrunch)과 Atom(The Verge)을 모두 처리한다.
// 링크나 발행일이 없는 항목은 버린다.
export async function fetchFeed(source: FeedSource): Promise<FeedItem[]> {
  const res = await fetch(source.url, {
    cache: "no-store",
    headers: { "User-Agent": "ai-news-collector/0.1 (personal RSS reader)" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    throw new Error(`${source.name} 피드 응답 오류 (HTTP ${res.status})`);
  }

  const feed = await parser.parseString(await res.text());

  return feed.items.flatMap((item) => {
    const url = item.link?.trim();
    const title = item.title?.trim();
    const date = item.isoDate ? new Date(item.isoDate) : null;
    if (!url || !title || !date || Number.isNaN(date.getTime())) return [];
    return [
      {
        sourceName: source.name,
        url,
        title,
        description: (item.contentSnippet ?? item.summary ?? "").trim().slice(0, 2000),
        publishedAt: date,
      },
    ];
  });
}
