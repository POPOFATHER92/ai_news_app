// 카테고리 색. 사용자가 카테고리를 마음대로 추가하므로 색을 이름마다 고정하지 않고,
// 카테고리 id로 팔레트에서 골라 같은 카테고리는 카드 라벨과 필터 칩에서 항상 같은 색이 되게 한다.
// Tailwind가 클래스를 찾을 수 있도록 문자열을 통째로 적는다.
export type CategoryColor = {
  soft: string; // 카드 라벨, 선택되지 않은 필터 칩
  hover: string; // 선택되지 않은 필터 칩 호버
  solid: string; // 선택된 필터 칩
};

const PALETTE: CategoryColor[] = [
  { soft: "bg-sky-50 text-sky-700", hover: "hover:bg-sky-100", solid: "bg-sky-600 text-white" },
  { soft: "bg-emerald-50 text-emerald-700", hover: "hover:bg-emerald-100", solid: "bg-emerald-600 text-white" },
  { soft: "bg-amber-50 text-amber-800", hover: "hover:bg-amber-100", solid: "bg-amber-700 text-white" },
  { soft: "bg-violet-50 text-violet-700", hover: "hover:bg-violet-100", solid: "bg-violet-600 text-white" },
  { soft: "bg-rose-50 text-rose-700", hover: "hover:bg-rose-100", solid: "bg-rose-600 text-white" },
  { soft: "bg-teal-50 text-teal-700", hover: "hover:bg-teal-100", solid: "bg-teal-600 text-white" },
  { soft: "bg-orange-50 text-orange-800", hover: "hover:bg-orange-100", solid: "bg-orange-700 text-white" },
  { soft: "bg-fuchsia-50 text-fuchsia-700", hover: "hover:bg-fuchsia-100", solid: "bg-fuchsia-600 text-white" },
];

// 「기타」와 미분류 기사는 중립 색.
const NEUTRAL: CategoryColor = {
  soft: "bg-slate-100 text-slate-700",
  hover: "hover:bg-slate-200",
  solid: "bg-slate-700 text-white",
};

export function categoryColor(id: number | null, name: string | null): CategoryColor {
  if (id === null || name === null || name === "기타") return NEUTRAL;
  return PALETTE[id % PALETTE.length];
}
