"use client";

import { Show, UserButton } from "@clerk/nextjs";

export default function Header() {
  return (
    <Show when="signed-in">
      <header className="flex items-center justify-between border-b border-black/10 px-6 py-3 dark:border-white/15">
        <span className="font-semibold">AI News Collector</span>
        <UserButton />
      </header>
    </Show>
  );
}
