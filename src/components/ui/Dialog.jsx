import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { X } from "lucide-react";
import { useLang } from "../../lib/i18n";

/**
 * Accessible popup. Bottom sheet on phones, centered card on larger screens.
 * Closes on Esc, backdrop click and the X button; locks page scroll; returns
 * focus to whatever was focused before it opened.
 */
export default function Dialog({ open, onClose, title, children, size = "md", hideTitle = false, footer }) {
  const lang = useLang();
  const panelRef = useRef(null);
  const lastFocus = useRef(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current?.();
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll(
          'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => panelRef.current?.focus(), 30);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      lastFocus.current?.focus?.();
    };
  }, [open]);

  const widths = { sm: "sm:max-w-md", md: "sm:max-w-lg", lg: "sm:max-w-3xl", xl: "sm:max-w-5xl" };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          <Motion.div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <Motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-4xl bg-cream shadow-lift outline-none sm:rounded-4xl ${widths[size]}`}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
          >
            <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden />
            <div className={`flex items-start justify-between gap-4 px-6 pt-4 sm:pt-6 ${hideTitle ? "absolute right-0 top-0 z-10" : ""}`}>
              {!hideTitle && <h2 className="font-display font-semibold text-2xl leading-tight">{title}</h2>}
              <button
                onClick={onClose}
                className="-mr-2 grid size-10 shrink-0 place-items-center rounded-full bg-white/80 text-muted shadow-soft transition hover:text-ink"
                aria-label={lang ? lang.t("close") : "Close"}
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 pb-6 pt-3">{children}</div>
            {footer && <div className="border-t border-line bg-white/60 px-6 py-4 pb-safe">{footer}</div>}
          </Motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
