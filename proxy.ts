import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// 로그인은 모달로 처리하므로 별도 로그인 페이지가 없다.
// API는 여기서 401로 차단하고, 페이지는 AuthGate가 미로그인 시 콘텐츠를 렌더링하지 않는다.
export default clerkMiddleware(async (auth, req) => {
  if (req.nextUrl.pathname.startsWith("/api")) {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }
  }
});

export const config = {
  matcher: [
    // Next 내부 파일과 정적 파일은 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
