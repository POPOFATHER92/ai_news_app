"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";

const FALLBACK_ERROR = "Notion에 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.";

// 카드 하단(메타 줄 + Notion 저장 버튼). 실패하면 메타 줄 위에 오류 메시지를 보여 준다.
export default function NotionSaveFooter({
  articleId,
  notionPageUrl,
  children,
}: {
  articleId: number;
  notionPageUrl: string | null;
  children: ReactNode;
}) {
  const router = useRouter();
  const [savedUrl, setSavedUrl] = useState(notionPageUrl);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pageUrl = savedUrl ?? notionPageUrl;

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/news/${articleId}/notion`, { method: "POST" });
      const body = await res.json().catch(() => null);
      if (!res.ok || typeof body?.notionPageUrl !== "string") {
        setError(body?.error ?? FALLBACK_ERROR);
        return;
      }
      setSavedUrl(body.notionPageUrl);
      router.refresh();
    } catch {
      setError(FALLBACK_ERROR);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-auto">
      {error && (
        <p role="alert" className="mb-2 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        {children}
        {pageUrl ? (
          <a
            href={pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`shrink-0 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 ${focusRing}`}
          >
            저장됨 ↗
          </a>
        ) : (
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={`shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
          >
            {saving ? "저장 중…" : error ? "다시 시도" : "Notion 저장"}
          </button>
        )}
      </div>
    </div>
  );
}
