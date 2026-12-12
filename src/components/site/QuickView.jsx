import { useState } from "react";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";
import { Check, ChevronLeft, ChevronRight, Copy, ZoomIn } from "lucide-react";
import { toast } from "react-toastify";
import Dialog from "../ui/Dialog";
import { useSettings } from "../../lib/settings";
import { formatINR, orderLink, restockLink } from "../../lib/site";
import { WhatsAppIcon } from "../ui/icons";
import { ProductImage } from "./ProductCard";
import { useLang } from "../../lib/i18n";

function Gallery({ product }) {
  const { t } = useLang();
  const [active, setActive] = useState(0);
  const imgs = product.images;
  const go = (d) => setActive((i) => (i + d + imgs.length) % imgs.length);

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-white [&_[data-rmiz]]:size-full [&_[data-rmiz-content]]:size-full">
        {imgs.length ? (
          <Zoom zoomMargin={24}>
            <img src={imgs[active]} alt={`${product.name} — photo ${active + 1}`} className="size-full cursor-zoom-in object-contain" />
          </Zoom>
        ) : (
          <ProductImage className="size-full" />
        )}
        {imgs.length > 0 && (
          <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold shadow-soft">
            <ZoomIn className="size-3.5" aria-hidden /> {t("qv.zoom")}
          </span>
        )}
        {imgs.length > 1 && (
          <>
            <button onClick={() => go(-1)} className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-soft" aria-label={t("qv.prev")}>
              <ChevronLeft className="size-5" />
            </button>
            <button onClick={() => go(1)} className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-soft" aria-label={t("qv.next")}>
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>
      {imgs.length > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {imgs.map((src, i) => (
            <button
              key={src + i}
              onClick={() => setActive(i)}
              className={`size-16 shrink-0 overflow-hidden rounded-2xl border-2 transition ${i === active ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"}`}
              aria-label={t("qv.showPhoto", { n: i + 1 })}
              aria-current={i === active}
            >
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function QuickView({ product, onClose }) {
  const { settings } = useSettings();
  const { t, pick } = useLang();
  const [copied, setCopied] = useState(false);
  const open = Boolean(product);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(product.productId);
      setCopied(true);
      toast.success(t("qv.copied"));
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.info(`Product ID: ${product.productId}`);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title={product?.name || "Product"} size="xl" hideTitle>
      {product && (
        <div className="grid gap-8 pt-2 md:grid-cols-[1.1fr_1fr] md:gap-10">
          <Gallery key={product.id} product={product} />
          <div className="flex flex-col">
            {product.category && (
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-deep">{product.category}</p>
            )}
            <h2 className="mt-2 font-display font-semibold text-3xl leading-tight first-letter:uppercase sm:text-4xl">{product.name}</h2>
            {formatINR(product.price) && <p className="mt-4 font-display font-semibold text-3xl">{formatINR(product.price)}</p>}

            <dl className="mt-6 divide-y divide-line rounded-3xl border border-line bg-white/70 text-sm">
              {product.productId && (
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <dt className="text-muted">{t("qv.productId")}</dt>
                  <dd className="flex items-center gap-2 font-semibold">
                    {product.productId}
                    <button onClick={copyId} className="grid size-8 place-items-center rounded-full bg-shell hover:bg-line" aria-label={t("qv.copyId")}>
                      {copied ? <Check className="size-4 text-mint-deep" /> : <Copy className="size-4" />}
                    </button>
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <dt className="text-muted">{t("qv.availability")}</dt>
                <dd className={`font-semibold ${product.soldOut ? "text-rose-deep" : "text-mint-deep"}`}>
                  {product.soldOut
                    ? t("card.soldOut")
                    : product.quantityNum !== null && product.quantityNum <= 3
                    ? t("qv.fewLeft", { n: product.quantityNum })
                    : t("qv.inStock")}
                </dd>
              </div>
            </dl>

            <p className="mt-6 text-sm leading-relaxed text-muted">{pick(settings.store.howToOrder)}</p>

            <div className="sticky bottom-0 -mx-6 mt-auto bg-cream/95 px-6 pb-2 pt-4 backdrop-blur md:static md:mx-0 md:bg-transparent md:p-0 md:pt-8">
              <a
                href={product.soldOut ? restockLink(settings.store, product) : orderLink(settings.store, product)}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-semibold shadow-soft transition ${
                  product.soldOut ? "border border-ink/15 bg-white text-ink hover:border-ink/30" : "bg-rose-deep text-white hover:bg-[#b52a5f]"
                }`}
              >
                <WhatsAppIcon className={`size-5 ${product.soldOut ? "text-rose" : ""}`} />
                {product.soldOut ? t("qv.soldOutRestock") : t("card.order")}
              </a>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}
