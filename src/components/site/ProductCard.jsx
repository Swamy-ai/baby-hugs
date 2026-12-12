import { motion as Motion, useReducedMotion } from "framer-motion";
import { Images, Shirt } from "lucide-react";
import { useSettings } from "../../lib/settings";
import { formatINR, orderLink, restockLink } from "../../lib/site";
import { WhatsAppIcon } from "../ui/icons";
import { useLang } from "../../lib/i18n";

export function ProductImage({ src, alt, className = "" }) {
  if (!src)
    return (
      <div className={`grid place-items-center bg-shell text-ink/20 ${className}`}>
        <Shirt className="size-12" aria-hidden />
      </div>
    );
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={className} />;
}

export default function ProductCard({ product, onOpen, index = 0 }) {
  const { settings } = useSettings();
  const { t } = useLang();
  const reduce = useReducedMotion();
  const [first, second] = product.images;
  const price = formatINR(product.price);

  return (
    <Motion.article
      className="group relative flex flex-col rounded-3xl bg-white p-2.5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-3"
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index % 8, 6) * 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="relative block overflow-hidden rounded-2xl bg-[#fff4f8] text-left"
        aria-label={t("card.view", { name: product.name })}
      >
        <div className="relative aspect-square">
          <ProductImage
            src={first}
            alt={product.name}
            className={`absolute inset-0 size-full object-contain mix-blend-multiply transition duration-500 ease-out group-hover:scale-[1.04] ${second ? "group-hover:opacity-0" : ""}`}
          />
          {second && (
            <ProductImage
              src={second}
              alt=""
              className="absolute inset-0 size-full scale-[1.04] object-contain mix-blend-multiply opacity-0 transition duration-500 ease-out group-hover:opacity-100"
            />
          )}
          {product.soldOut && (
            <span className="absolute left-2 top-2 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-white">{t("card.soldOut")}</span>
          )}
          {product.images.length > 1 && (
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-muted">
              <Images className="size-3" aria-hidden /> {product.images.length}
            </span>
          )}
        </div>
      </button>

      {/* price tag */}
      {price && (
        <span className="absolute -right-2 -top-3 z-10 rotate-6 rounded-2xl border-[3px] border-white bg-rose px-3 py-1.5 font-display text-lg font-bold leading-none text-white shadow-soft transition group-hover:rotate-12 sm:text-xl">
          {price}
        </span>
      )}

      <div className="flex flex-1 flex-col px-1 pt-3">
        {product.category && (
          <p className="hidden text-[11px] font-bold uppercase tracking-wider text-muted sm:block">{product.category}</p>
        )}
        <button type="button" onClick={() => onOpen(product)} className="text-left">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-ink first-letter:uppercase sm:text-base">{product.name}</h3>
        </button>
        {product.productId && <p className="mt-0.5 truncate text-xs font-semibold text-muted">#{product.productId}</p>}
        <div className="mt-auto pt-3">
          <a
            href={product.soldOut ? restockLink(settings.store, product) : orderLink(settings.store, product)}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 py-2.5 text-sm font-bold transition sm:px-4 ${
              product.soldOut
                ? "border-2 border-line bg-white text-muted hover:border-rose/40 hover:text-ink"
                : "bg-rose-deep text-white hover:bg-[#b52a5f]"
            }`}
          >
            <WhatsAppIcon className="size-4" />
            {product.soldOut ? (
              <>
                <span className="sm:hidden">{t("card.restockShort")}</span>
                <span className="hidden sm:inline">{t("card.restock")}</span>
              </>
            ) : (
              <>
                <span className="sm:hidden">{t("card.orderShort")}</span>
                <span className="hidden sm:inline">{t("card.order")}</span>
              </>
            )}
          </a>
        </div>
      </div>
    </Motion.article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-3xl bg-white p-3 shadow-soft">
      <div className="skeleton aspect-square rounded-2xl" />
      <div className="skeleton mt-4 h-4 w-3/4 rounded-full" />
      <div className="skeleton mt-2 h-4 w-1/3 rounded-full" />
      <div className="skeleton mt-4 h-10 rounded-full" />
    </div>
  );
}
