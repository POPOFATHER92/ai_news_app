import { count } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";

export const FALLBACK_CATEGORY = "기타";

export const DEFAULT_CATEGORIES = [
  "모델/연구",
  "제품/서비스",
  "투자/비즈니스",
  "규제/정책",
  FALLBACK_CATEGORY,
];

export const MAX_CATEGORY_NAME_LENGTH = 20;

export type CreateCategoryResult =
  | { ok: true; category: { id: number; name: string } }
  | { ok: false; error: string };

// 새 카테고리를 만든다. 이름이 비었거나, 너무 길거나, 이미 있으면 실패 이유를 돌려준다.
export async function createCategory(rawName: string): Promise<CreateCategoryResult> {
  const name = rawName.trim();
  if (!name) return { ok: false, error: "이름을 입력해 주세요." };
  if (name.length > MAX_CATEGORY_NAME_LENGTH) {
    return { ok: false, error: `이름은 ${MAX_CATEGORY_NAME_LENGTH}자 이내로 입력해 주세요.` };
  }

  // 첫 카테고리를 직접 추가해도 기본 카테고리가 빠지지 않게 먼저 보장한다.
  await ensureDefaultCategories();

  const [created] = await db
    .insert(categories)
    .values({ name })
    .onConflictDoNothing({ target: categories.name })
    .returning({ id: categories.id, name: categories.name });

  if (!created) return { ok: false, error: "이미 있는 카테고리입니다." };
  return { ok: true, category: created };
}

// 카테고리가 하나도 없으면 기본 카테고리를 만들고, 「기타」는 항상 존재하도록 보장한다.
// 동시에 호출돼도 categories_name_uniq 제약이 중복을 막는다.
export async function ensureDefaultCategories() {
  const [{ total }] = await db.select({ total: count() }).from(categories);
  const names = total === 0 ? DEFAULT_CATEGORIES : [FALLBACK_CATEGORY];

  await db
    .insert(categories)
    .values(names.map((name) => ({ name })))
    .onConflictDoNothing({ target: categories.name });
}
