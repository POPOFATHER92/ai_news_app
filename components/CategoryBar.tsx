import Link from "next/link";

type Props = {
  categories: { id: number; name: string }[];
  selectedId?: number;
};

const chip =
  "shrink-0 rounded-full px-4 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";
const selected = `${chip} bg-indigo-600 text-white`;
const unselected = `${chip} border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900`;

export default function CategoryBar({ categories, selectedId }: Props) {
  return (
    <nav aria-label="카테고리" className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
      <Link
        href="/dashboard"
        aria-current={selectedId === undefined ? "page" : undefined}
        className={selectedId === undefined ? selected : unselected}
      >
        전체
      </Link>
      {categories.map((c) => (
        <Link
          key={c.id}
          href={`/dashboard?category=${c.id}`}
          aria-current={selectedId === c.id ? "page" : undefined}
          className={selectedId === c.id ? selected : unselected}
        >
          {c.name}
        </Link>
      ))}
      {/* 「+ 추가」 버튼은 카테고리 API(구현 순서 3단계)와 함께 붙인다. */}
    </nav>
  );
}
