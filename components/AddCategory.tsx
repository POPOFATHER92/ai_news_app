"use client";

import { useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";

const MAX_LENGTH = 20;

// 카테고리 바 끝의 「+ 추가」. 누르면 입력창으로 바뀌고, Enter로 저장, Esc나 포커스 이탈로 취소한다.
export default function AddCategory() {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [, startRefresh] = useTransition();

  function close() {
    setEditing(false);
    setName("");
    setError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;

    const trimmed = name.trim();
    if (!trimmed) {
      setError("이름을 입력해 주세요.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "카테고리를 추가하지 못했습니다.");
        return;
      }
      close();
      startRefresh(() => router.refresh());
    } catch {
      setError("카테고리를 추가하지 못했습니다.");
    } finally {
      setSaving(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") close();
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="shrink-0 rounded-full border border-dashed border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-500 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-600 dark:text-slate-400 dark:hover:border-indigo-400 dark:hover:text-indigo-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
      >
        + 추가
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex shrink-0 flex-col gap-1">
      <input
        autoFocus
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError(null);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (!saving) close();
        }}
        readOnly={saving}
        maxLength={MAX_LENGTH}
        placeholder="새 카테고리"
        aria-label="새 카테고리 이름"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "add-category-error" : undefined}
        className="w-32 rounded-full border border-indigo-400 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-indigo-200 read-only:opacity-50 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-900"
      />
      {error && (
        <p id="add-category-error" role="alert" className="px-3 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  );
}
