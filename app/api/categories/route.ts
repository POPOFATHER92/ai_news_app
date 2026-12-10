import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createCategory } from "@/lib/categories";

// 카테고리 추가. 카테고리는 모든 계정이 함께 쓰는 전역 목록이다.
export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name : "";

  try {
    const result = await createCategory(name);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result.category, { status: 201 });
  } catch (error) {
    console.error("[api/categories] 추가 실패:", error);
    return NextResponse.json(
      { error: "카테고리를 추가하지 못했습니다. 잠시 뒤 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
