/*
 * Product docs in Firestore were written by the old admin panel:
 * price and quantity are strings, category can be missing or mixed-case,
 * images can be missing or empty. Normalise them for display only —
 * nothing here writes back to Firestore.
 */
export function normalizeProduct(raw) {
  const images = Array.isArray(raw.images) ? raw.images.filter(Boolean) : [];
  const priceNum = Number(String(raw.price ?? "").replace(/[^\d.]/g, ""));
  const qtyStr = String(raw.quantity ?? "").trim();
  const qtyNum = qtyStr === "" ? null : Number(qtyStr);
  const category = String(raw.category ?? "").trim();
  return {
    ...raw,
    name: String(raw.name ?? "").trim() || "Untitled",
    images,
    priceNum: Number.isFinite(priceNum) && String(raw.price ?? "").trim() !== "" ? priceNum : null,
    quantityNum: Number.isFinite(qtyNum) ? qtyNum : null,
    soldOut: qtyNum === 0,
    category,
    categoryKey: category.toLowerCase(),
    productId: String(raw.productId ?? "").trim(),
  };
}

export function categoryLabel(cat) {
  if (!cat) return "Other";
  return cat.charAt(0).toUpperCase() + cat.slice(1);
}

/** Unique categories (case-insensitive), in order of first appearance. */
export function uniqueCategories(products) {
  const seen = new Map();
  for (const p of products) {
    if (!p.categoryKey) continue;
    if (!seen.has(p.categoryKey)) seen.set(p.categoryKey, categoryLabel(p.category));
  }
  return [...seen.entries()].map(([key, label]) => ({ key, label }));
}
