"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Notice =
  | { kind: "success"; text: string }
  | { kind: "neutral"; text: string }
  | { kind: "error"; text: string };

type FetchResult = { added: number; failed: number; failedSources: string[] };

const noticeClass: Record<Notice["kind"], string> = {
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  neutral: "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
  error: "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200",
};

function toNotice(result: FetchResult): Notice {
  const parts: string[] = [];
  if (result.added > 0) parts.push(`${result.added}건 추가됨`);
  if (result.failed > 0) parts.push(`실패 ${result.failed}건`);
  if (result.failedSources.length > 0) {
    parts.push(`${result.failedSources.join(", ")} 피드를 가져오지 못했습니다`);
  }

  if (result.added > 0) return { kind: "success", text: parts.join(" · ") };
  if (parts.length > 0) return { kind: "error", text: parts.join(" · ") };
  return { kind: "neutral", text: "새 뉴스가 없습니다" };
}

// 페이지 제목 줄(「뉴스」 + 「뉴스 가져오기」)과 결과 알림 띠.
export default function NewsHeader() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [notice, setNotice] = useState<Notice | null>(null);

  // 알림은 5초 뒤 사라진다.
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function handleFetch() {
    setLoading(true);
    setNotice(null);
    try {
      const res = await fetch("/api/news/fetch", { method: "POST" });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setNotice({
          kind: "error",
          text: body?.error ?? "뉴스를 가져오지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
        });
        return;
      }
      const result = body as FetchResult;
      setNotice(toNotice(result));
      if (result.added > 0) startRefresh(() => router.refresh());
    } catch {
      setNotice({ kind: "error", text: "뉴스를 가져오지 못했습니다. 잠시 뒤 다시 시도해 주세요." });
    } finally {
      setLoading(false);
    }
  }

  const busy = loading || refreshing;

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">뉴스</h1>
        <button
          type="button"
          onClick={handleFetch}
          disabled={busy}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy && (
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
            />
          )}
          {busy ? "가져오는 중…" : "뉴스 가져오기"}
        </button>
      </div>

      {notice && (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          className={`mb-6 flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm ${noticeClass[notice.kind]}`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="알림 닫기"
            className="shrink-0 rounded-lg px-2 text-base leading-none opacity-70 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
