import Link from "next/link";
import AddCategory from "@/components/AddCategory";
import { categoryColor } from "@/lib/categoryColor";

type Props = {
  categories: { id: number; name: string }[];
  selectedId?: number;
  query?: string;
};

// 모든 칩에 1px 테두리를 두어 선택 여부와 관계없이 크기가 같게 한다.
const chip =
  "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";

// 「전체」는 포인트 색, 각 카테고리는 카드 라벨과 같은 색을 쓴다.
const allSelected = `${chip} border-transparent bg-indigo-600 text-white`;
const allUnselected = `${chip} border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white`;

function categoryChip(id: number, name: string, isSelected: boolean) {
  const color = categoryColor(id, name);
  return isSelected
    ? `${chip} border-transparent ${color.solid}`
    : `${chip} border-transparent ${color.soft} ${color.hover}`;
}

// 카테고리를 바꿔도 검색어는 유지한다.
function dashboardHref(categoryId: number | undefined, query: string | undefined) {
  const params = new URLSearchParams();
  if (categoryId !== undefined) params.set("category", String(categoryId));
  if (query) params.set("q", query);
  const search = params.toString();
  return search ? `/dashboard?${search}` : "/dashboard";
}

export default function CategoryBar({ categories, selectedId, query }: Props) {
  return (
    <nav aria-label="카테고리" className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1">
      <Link
        href={dashboardHref(undefined, query)}
        aria-current={selectedId === undefined ? "page" : undefined}
        className={selectedId === undefined ? allSelected : allUnselected}
      >
        전체
      </Link>
      {categories.map((c) => (
        <Link
          key={c.id}
          href={dashboardHref(c.id, query)}
          aria-current={selectedId === c.id ? "page" : undefined}
          className={categoryChip(c.id, c.name, selectedId === c.id)}
        >
          {c.name}
        </Link>
      ))}
      <AddCategory />
    </nav>
  );
}
