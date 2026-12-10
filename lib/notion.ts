// Notion 저장은 이 파일에만 둔다.
// 처음에는 Claude API + Notion MCP(mcp.notion.com)로 구현했지만, 호스팅 MCP 서버는
// OAuth 토큰만 받아서 내부 통합 토큰(ntn_...)으로는 연결되지 않는다.
// 그래서 Notion REST API를 직접 호출한다.

const NOTION_API = "https://api.notion.com/v1";
const NOTION_VERSION = "2022-06-28";
// Notion rich_text 한 조각의 최대 길이.
const MAX_TEXT = 2000;

// 저장 대상 데이터베이스(「AI 뉴스 북마크」)의 속성 이름.
const PROPS = {
  title: "제목",
  summary: "요약",
  category: "카테고리",
  source: "출처",
  url: "원문 URL",
  publishedAt: "발행일",
} as const;

export type NotionArticle = {
  titleKo: string;
  summaryKo: string;
  categoryName: string | null;
  sourceName: string;
  url: string;
  publishedAt: Date | null;
};

// 사용자에게 그대로 보여 줄 수 있는 메시지를 담는 오류.
export class NotionSaveError extends Error {}

function requireEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new NotionSaveError(`${name} 환경변수가 설정되지 않았습니다.`);
  }
  return value;
}

function text(content: string) {
  return [{ type: "text", text: { content: content.slice(0, MAX_TEXT) } }];
}

// Select 옵션 이름에는 쉼표를 쓸 수 없다.
function selectName(name: string) {
  return name.replace(/,/g, " ").slice(0, 100);
}

function buildPageBody(databaseId: string, article: NotionArticle) {
  const properties: Record<string, unknown> = {
    [PROPS.title]: { title: text(article.titleKo) },
    [PROPS.summary]: { rich_text: text(article.summaryKo) },
    [PROPS.category]: { select: { name: selectName(article.categoryName ?? "기타") } },
    [PROPS.source]: { select: { name: selectName(article.sourceName) } },
    [PROPS.url]: { url: article.url },
  };
  if (article.publishedAt) {
    properties[PROPS.publishedAt] = {
      date: { start: article.publishedAt.toISOString().slice(0, 10) },
    };
  }

  return {
    parent: { database_id: databaseId },
    properties,
    // 요약은 페이지 본문에도 넣는다.
    children: [{ object: "block", type: "paragraph", paragraph: { rich_text: text(article.summaryKo) } }],
  };
}

function errorMessage(status: number, code: string | undefined) {
  if (status === 401 || code === "unauthorized") {
    return "Notion 토큰이 올바르지 않습니다. NOTION_TOKEN을 확인해 주세요.";
  }
  if (status === 404 || code === "object_not_found") {
    return "Notion 데이터베이스를 찾을 수 없습니다. 데이터베이스 ID와, 데이터베이스에 통합이 연결되어 있는지 확인해 주세요.";
  }
  if (status === 403 || code === "restricted_resource") {
    return "Notion 데이터베이스에 쓸 권한이 없습니다. 통합 연결 권한을 확인해 주세요.";
  }
  if (status === 400 || code === "validation_error") {
    return "Notion 데이터베이스의 속성이 예상과 다릅니다. 속성 이름과 종류를 확인해 주세요.";
  }
  if (status === 429) {
    return "Notion 요청이 많습니다. 잠시 뒤 다시 시도해 주세요.";
  }
  return "Notion 저장 중 오류가 발생했습니다. 잠시 뒤 다시 시도해 주세요.";
}

// 기사 하나를 지정된 Notion 데이터베이스에 페이지로 만들고 그 URL을 돌려준다.
export async function saveArticleToNotion(article: NotionArticle): Promise<{ pageUrl: string }> {
  const token = requireEnv("NOTION_TOKEN");
  const databaseId = requireEnv("NOTION_DATABASE_ID");

  let res: Response;
  try {
    res = await fetch(`${NOTION_API}/pages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildPageBody(databaseId, article)),
      cache: "no-store",
    });
  } catch (error) {
    console.error("[notion] 요청 실패:", error);
    throw new NotionSaveError("Notion에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
  }

  const data = (await res.json().catch(() => null)) as
    | { url?: string; code?: string; message?: string }
    | null;

  if (!res.ok) {
    console.error("[notion] 페이지 생성 실패:", res.status, data?.code, data?.message);
    throw new NotionSaveError(errorMessage(res.status, data?.code));
  }
  if (!data?.url) {
    throw new NotionSaveError("Notion 페이지 주소를 받지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
  }
  return { pageUrl: data.url };
}
