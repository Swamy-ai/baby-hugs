import { useMemo, useState } from "react";
import { ArrowUpDown, Search, X } from "lucide-react";
import ProductCard, { ProductCardSkeleton } from "./ProductCard";
import { uniqueCategories } from "../../lib/products";
import { useLang } from "../../lib/i18n";

const SORTS = ["featured", "low", "high"];

export default function ShopSection({ products, loading, error, onOpen }) {
  const { t } = useLang();
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => uniqueCategories(products), [products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => (!category || p.categoryKey === category));
    if (q)
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.productId.toLowerCase().includes(q) || p.categoryKey.includes(q)
      );
    if (sort !== "featured") {
      const dir = sort === "low" ? 1 : -1;
      list = [...list].sort((a, b) => {
        if (a.priceNum === null) return 1;
        if (b.priceNum === null) return -1;
        return dir * (a.priceNum - b.priceNum);
      });
    }
    return list;
  }, [products, category, sort, query]);

  const chip = (active) =>
    `shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
      active ? "bg-rose-deep text-white shadow-soft" : "border-2 border-line bg-white text-ink/70 hover:border-blush hover:text-ink"
    }`;

  return (
    <section id="shop" className="scroll-mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-rose-deep">{t("shop.eyebrow")}</p>
            <h2 className="mt-2 font-display font-semibold text-4xl tracking-tight sm:text-5xl">{t("shop.title")}</h2>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative sm:flex-1 md:w-72 md:flex-none">
              <span className="sr-only">{t("shop.searchLabel")}</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("shop.search")}
                className="h-12 w-full rounded-full border border-line bg-white pl-11 pr-10 text-base placeholder:text-muted/70 focus:border-ink/30 focus:outline-none"
              />
              {query && (
                <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-shell" aria-label={t("shop.clearSearch")}>
                  <X className="size-4" />
                </button>
              )}
            </label>
            <label className="relative">
              <span className="sr-only">{t("shop.sortLabel")}</span>
              <ArrowUpDown className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-12 w-full appearance-none rounded-full border border-line bg-white pl-10 pr-5 text-sm font-medium focus:border-ink/30 focus:outline-none"
              >
                {SORTS.map((k) => (
                  <option key={k} value={k}>
                    {t(`shop.sort.${k}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t("shop.filterLabel")}>
            <button className={chip(!category)} onClick={() => setCategory("")} aria-pressed={!category}>
              {t("shop.all")} <span className="ml-1 opacity-60">{products.length}</span>
            </button>
            {categories.map((c) => (
              <button key={c.key} className={chip(category === c.key)} onClick={() => setCategory(c.key)} aria-pressed={category === c.key}>
                {c.label}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
          {loading && Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
          {!loading && visible.map((p, i) => <ProductCard key={p.id} product={p} index={i} onOpen={onOpen} />)}
        </div>

        {!loading && error && (
          <div className="mx-auto mt-6 max-w-md rounded-3xl bg-white p-8 text-center shadow-soft">
            <p className="font-display font-semibold text-2xl">{t("shop.error")}</p>
            <p className="mt-2 text-sm text-muted">{t("shop.errorHint")}</p>
            <button onClick={() => window.location.reload()} className="mt-5 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream">
              {t("shop.retry")}
            </button>
          </div>
        )}

        {!loading && !error && visible.length === 0 && (
          <div className="mx-auto mt-6 max-w-md rounded-3xl bg-white p-8 text-center shadow-soft">
            <p className="font-display font-semibold text-2xl">{products.length ? t("shop.noMatch") : t("shop.empty")}</p>
            <p className="mt-2 text-sm text-muted">
              {products.length ? t("shop.noMatchHint") : t("shop.emptyHint")}
            </p>
            {(query || category) && (
              <button
                onClick={() => {
                  setQuery("");
                  setCategory("");
                }}
                className="mt-5 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream"
              >
                {t("shop.showAll")}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
