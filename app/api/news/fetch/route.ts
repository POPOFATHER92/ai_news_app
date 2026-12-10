import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { ingestNews } from "@/lib/ingest";

// RSS 수집과 기사별 Claude 번역이 이어서 실행되므로 넉넉히 둔다.
export const maxDuration = 120;

// 뉴스 가져오기: 지난 24시간 RSS를 수집·번역해 현재 사용자의 기사로 저장한다.
export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  try {
    const result = await ingestNews(userId);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[api/news/fetch] 실패:", error);
    return NextResponse.json(
      { error: "뉴스를 가져오지 못했습니다. 잠시 뒤 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
