import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { Check, Languages, Menu, X, Smartphone, Sparkles } from "lucide-react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { auth } from "../../firestore";
import { useSettings } from "../../lib/settings";
import { useLang } from "../../lib/i18n";
import { LANGS } from "../../lib/strings";
import { requestInstall, useInstall } from "../../lib/install";
import { whatsappLink } from "../../lib/site";
import { BrandMark, WhatsAppIcon } from "../ui/icons";

function LanguageSwitcher() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = LANGS.find((l) => l.code === lang);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "mousedown" && ref.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-bold shadow-soft transition hover:text-rose-deep"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("lang.button")}
      >
        <Languages className="size-4 text-rose" aria-hidden />
        {current?.short}
      </button>
      <AnimatePresence>
        {open && (
          <Motion.ul
            role="listbox"
            aria-label={t("lang.button")}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl bg-white p-1.5 shadow-lift"
          >
            {LANGS.map((l) => (
              <li key={l.code}>
                <button
                  role="option"
                  aria-selected={l.code === lang}
                  onClick={() => {
                    setLang(l.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left font-semibold transition ${
                    l.code === lang ? "bg-blush text-rose-deep" : "hover:bg-cream"
                  }`}
                >
                  <span lang={l.code}>{l.native}</span>
                  {l.code === lang && <Check className="size-4" aria-hidden />}
                </button>
              </li>
            ))}
          </Motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SiteHeader({ onHowToOrder }) {
  const { settings } = useSettings();
  const { t, pick } = useLang();
  const [user] = useAuthState(auth);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const install = useInstall();
  const { store, announcement, loyalty } = settings;
  const announceText = pick(announcement.text);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#shop", label: t("nav.shop") },
    ...(loyalty.enabled && loyalty.showOnStorefront ? [{ href: "#rewards", label: t("nav.rewards") }] : []),
    { href: "#visit", label: t("nav.visit") },
  ];

  return (
    <>
      {announcement.enabled && announceText && (
        <div className="bg-ink px-4 py-2 text-center text-xs font-medium tracking-wide text-cream sm:text-sm">
          <Sparkles className="mr-1.5 inline size-3.5 -translate-y-px text-butter" aria-hidden />
          {announceText}
        </div>
      )}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? "border-b border-line/70 bg-cream/80 backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link to="/" aria-label={`${store.name} home`}>
            <BrandMark name={store.name} />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="rounded-full px-4 py-2 text-sm font-semibold text-ink/80 transition hover:bg-white hover:text-ink">
                {l.label}
              </a>
            ))}
            <button onClick={onHowToOrder} className="rounded-full px-4 py-2 text-sm font-semibold text-ink/80 transition hover:bg-white hover:text-ink">
              {t("nav.howToOrder")}
            </button>
            {user && (
              <Link to="/admin" className="rounded-full px-4 py-2 text-sm font-semibold text-rose-deep transition hover:bg-white">
                {t("nav.admin")}
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <a
              href={whatsappLink(store.whatsapp, `Hi ${store.name}!`)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream shadow-soft transition hover:bg-ink/90 sm:inline-flex"
            >
              <WhatsAppIcon className="size-4" /> {t("nav.chat")}
            </a>
            <button
              className="grid size-11 place-items-center rounded-full bg-white shadow-soft lg:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <Motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-line bg-cream lg:hidden"
              aria-label="Mobile"
            >
              <div className="flex flex-col gap-1 px-4 py-4">
                {links.map((l) => (
                  <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="rounded-2xl px-4 py-3 text-base font-semibold hover:bg-white">
                    {l.label}
                  </a>
                ))}
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onHowToOrder?.();
                  }}
                  className="rounded-2xl px-4 py-3 text-left text-base font-semibold hover:bg-white"
                >
                  {t("nav.howToOrder")}
                </button>
                {install.available && (
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      requestInstall();
                    }}
                    className="flex items-center gap-2 rounded-2xl px-4 py-3 text-left text-base font-semibold hover:bg-white"
                  >
                    <Smartphone className="size-5 text-rose-deep" aria-hidden /> {t("install.menu")}
                  </button>
                )}
                {user && (
                  <Link to="/admin" className="rounded-2xl px-4 py-3 text-base font-semibold text-rose-deep hover:bg-white">
                    {t("nav.admin")}
                  </Link>
                )}
                <a
                  href={whatsappLink(store.whatsapp, `Hi ${store.name}!`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-rose-deep px-5 py-3.5 font-bold text-white"
                >
                  <WhatsAppIcon /> {t("nav.chatWhatsApp")}
                </a>
              </div>
            </Motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
