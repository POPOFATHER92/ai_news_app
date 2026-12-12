"use client";

import { Show, useAuth, useClerk } from "@clerk/nextjs";
import { useEffect } from "react";

// 로그인하지 않은 사용자에게는 앱 내용을 보여주지 않고 로그인 모달을 띄운다.
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { openSignIn } = useClerk();

  useEffect(() => {
    if (isLoaded && !isSignedIn) openSignIn();
  }, [isLoaded, isSignedIn, openSignIn]);

  return (
    <>
      <Show when="signed-in">{children}</Show>
      <Show when="signed-out">
        <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">AI News Collector</h1>
          <p className="text-slate-600 dark:text-slate-400">
            해외 AI 뉴스를 한국어로 요약해 보여드립니다. 계속하려면 로그인해 주세요.
          </p>
          <button
            type="button"
            onClick={() => openSignIn()}
            className="rounded-full bg-foreground px-6 py-3 font-medium text-background"
          >
            로그인
          </button>
        </main>
      </Show>
    </>
  );
}
