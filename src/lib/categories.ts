export const BUILTIN_CATEGORIES = [
  "Phones & Accessories",
  "Consumer Electronics",
  "Appliances",
  "Computers & Office",
  "Women's Fashion",
  "Men's Fashion",
  "Beauty & Personal Care",
  "Health & Household",
  "Home & Kitchen",
  "Home and Decor",
  "Furniture",
  "Groceries",
  "Baby Products",
  "Sports & Outdoors",
  "Automotive",
  "Other",
];

export function orderCategories(extra: string[]) {
  const base = BUILTIN_CATEGORIES.filter((category) => category !== "Other");
  const seen = new Set(base.map((category) => category.toLowerCase()));
  const added = extra.filter((category) => {
    const key = category.trim().toLowerCase();
    if (!key || key === "other" || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...base, ...added, "Other"];
}
