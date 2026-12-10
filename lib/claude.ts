import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

// ANTHROPIC_API_KEY(또는 `ant auth login` 프로필)를 서버에서만 읽는다.
const client = new Anthropic();

const MODEL = "claude-haiku-5-5";

export type ProcessedArticle = {
  titleKo: string;
  summaryKo: string;
  category: string;
};

function buildSystemPrompt(categoryNames: string[], fallback: string) {
  return `당신은 해외 AI 뉴스를 한국 독자에게 전하는 편집자입니다.
영어 기사 제목과 본문 발췌를 받아 다음을 작성합니다.
- titleKo: 자연스러운 한국어 기사 제목. 회사·제품·모델 이름은 원문 표기를 유지합니다.
- summaryKo: 기사 핵심을 2~3문장으로 요약한 한국어 문장. 발췌에 없는 사실은 지어내지 않습니다.
- category: 아래 카테고리 목록에서 기사에 가장 알맞은 하나를 이름 그대로 고릅니다. 알맞은 것이 없으면 「${fallback}」를 고릅니다.

카테고리 목록:
${categoryNames.map((name) => `- ${name}`).join("\n")}`;
}

// 기사 하나를 한국어 제목·요약으로 바꾸고 카테고리 하나로 분류한다. 실패하면 예외를 던진다.
// categoryNames에는 fallback이 포함되어 있어야 한다.
export async function processArticle(
  input: { title: string; description: string },
  categoryNames: [string, ...string[]],
  fallback: string,
): Promise<ProcessedArticle> {
  // 구조화 출력이 등록된 카테고리 이름 중 하나만 고르도록 강제한다.
  const schema = z.object({
    titleKo: z.string(),
    summaryKo: z.string(),
    category: z.enum(categoryNames),
  });

  const response = await client.messages.parse({
    model: MODEL,
    max_tokens: 4000,
    system: buildSystemPrompt(categoryNames, fallback),
    output_config: {
      effort: "low",
      format: zodOutputFormat(schema),
    },
    messages: [
      {
        role: "user",
        content: `제목: ${input.title}\n\n본문 발췌:\n${input.description || "(없음)"}`,
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("Claude가 이 기사의 처리를 거절했습니다.");
  }
  if (response.stop_reason === "max_tokens" || !response.parsed_output) {
    throw new Error("Claude 응답을 해석하지 못했습니다.");
  }

  const { titleKo, summaryKo, category } = response.parsed_output;
  if (!titleKo.trim() || !summaryKo.trim()) {
    throw new Error("Claude 응답에 제목이나 요약이 비어 있습니다.");
  }
  return { titleKo: titleKo.trim(), summaryKo: summaryKo.trim(), category };
}
