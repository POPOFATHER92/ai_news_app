"use client";

import { Show, UserButton } from "@clerk/nextjs";
import ThemeToggle from "@/components/ThemeToggle";

// 테마 토글은 로그인 전 화면에서도 쓸 수 있도록 헤더를 항상 보여 주고, 프로필 버튼만 로그인 시에 둔다.
export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <span className="text-lg font-bold text-slate-900 dark:text-slate-100">AI News Collector</span>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </div>
    </header>
  );
}
