import { motion as Motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Baby, Gift, MapPin, Sparkles } from "lucide-react";
import { useSettings } from "../../lib/settings";
import { useLang } from "../../lib/i18n";
import { LANGS } from "../../lib/strings";
import { whatsappLink } from "../../lib/site";
import { WhatsAppIcon } from "../ui/icons";
import HeroIllustration from "./HeroIllustration";

const PILL_ICONS = [Baby, WhatsAppIcon, Gift, MapPin, Sparkles];

/** Renders "*word*" as a highlighted word with a hand-drawn underline. */
function Highlighted({ text }) {
  const parts = String(text || "").split(/(\*[^*]+\*)/g);
  return parts.map((part, i) =>
    part.startsWith("*") && part.endsWith("*") ? (
      <span key={i} className="relative inline-block whitespace-nowrap text-rose">
        {part.slice(1, -1)}
        <svg viewBox="0 0 120 14" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full text-blush" aria-hidden>
          <path d="M3 9 Q30 2 60 8 T117 6" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
        </svg>
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

const Wave = ({ className }) => (
  <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className={`block h-10 w-full sm:h-14 ${className}`} aria-hidden>
    <path d="M0 30 Q180 0 360 30 T720 30 T1080 30 T1440 30 V60 H0Z" fill="currentColor" />
  </svg>
);

export default function Hero() {
  const { settings } = useSettings();
  const { hero, store, promise } = settings;
  const { t, pick } = useLang();
  const reduce = useReducedMotion();
  const highlights = (pick(hero.highlights) || []).filter((h) => String(h).trim());
  const eyebrow = pick(hero.eyebrow);
  const subtitle = pick(hero.subtitle);

  return (
    <section className="relative overflow-hidden">
      {/* confetti dots */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle at 8% 20%, #ffdbe8 0 10px, transparent 11px), radial-gradient(circle at 92% 8%, #ffdbe8 0 14px, transparent 15px), radial-gradient(circle at 3% 80%, #ffdbe8 0 12px, transparent 13px)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pb-10 pt-6 sm:px-6 sm:pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:px-8 lg:pb-16">
        <Motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {eyebrow && (
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 text-sm font-bold text-rose-deep shadow-soft">
              <span className="grid size-7 place-items-center rounded-full bg-blush">
                <Baby className="size-4" aria-hidden />
              </span>
              {eyebrow}
            </p>
          )}
          <h1 className="text-balance font-display font-semibold text-[2.7rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-6xl lg:text-[4.25rem]">
            <Highlighted text={pick(hero.title)} />
          </h1>
          {subtitle && <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{subtitle}</p>}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#shop"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-rose-deep px-7 py-4 text-base font-bold text-white shadow-[0_5px_0_0_#8f1f4b] transition hover:translate-y-0.5 hover:shadow-[0_3px_0_0_#8f1f4b] active:translate-y-1 active:shadow-none"
            >
              {t("hero.shop")}
              <ArrowRight className="size-5 transition group-hover:translate-x-0.5" aria-hidden />
            </a>
            <a
              href={whatsappLink(store.whatsapp, `Hi ${store.name}! I'd like to know about new arrivals.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink/10 bg-white px-7 py-4 text-base font-bold text-ink transition hover:border-rose/50"
            >
              <WhatsAppIcon className="size-5 text-rose" />
              {t("hero.order")}
            </a>
          </div>

          {highlights.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {highlights.map((h, i) => {
                const Icon = PILL_ICONS[i % PILL_ICONS.length];
                return (
                  <li key={i}>
                    {Icon === MapPin ? (
                      <a href="#visit" className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-white px-3.5 py-2 text-sm font-bold text-ink transition hover:border-rose/40">
                        <Icon className="size-4 text-rose" aria-hidden />
                        {h}
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-white px-3.5 py-2 text-sm font-bold text-ink">
                        <Icon className="size-4 text-rose" aria-hidden />
                        {h}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Motion.div>

        <Motion.div
          className="relative mx-auto w-full max-w-xl"
          initial={reduce ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          {hero.imageUrl ? (
            <div className="aspect-square overflow-hidden rounded-[3rem] border-8 border-white shadow-lift">
              <img src={hero.imageUrl} alt="" className="size-full object-cover" />
            </div>
          ) : (
            <HeroIllustration className="h-auto w-full" />
          )}
        </Motion.div>
      </div>

      {promise.enabled && <Wave className="relative text-blush" />}
    </section>
  );
}

export function PromiseBand() {
  const { settings } = useSettings();
  const { t, lang } = useLang();
  const { promise, store } = settings;
  if (!promise.enabled) return null;
  const titles = typeof promise.title === "string" ? { en: promise.title } : promise.title || {};
  const main = titles[lang] || titles.en;
  // the same promise in the other languages, as smaller lines
  const others = LANGS.filter((l) => l.code !== lang && titles[l.code] && titles[l.code] !== main).map((l) => ({ code: l.code, text: titles[l.code] }));

  return (
    <section className="bg-blush">
      <div className="mx-auto max-w-5xl px-4 pb-14 pt-8 text-center sm:px-6 sm:pb-16">
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-rose-deep">{t("promise.eyebrow", { store: store.name })}</p>
        <p className="mx-auto mt-4 max-w-3xl text-balance font-display text-3xl font-semibold leading-tight text-ink sm:text-5xl">“{main}”</p>
        {others.length > 0 && (
          <div className="mt-6 flex flex-col items-center gap-2 text-base font-semibold text-muted sm:text-lg">
            {others.map((o) => (
              <p key={o.code} lang={o.code}>
                {o.text}
              </p>
            ))}
          </div>
        )}
      </div>
      <Wave className="text-cream" />
    </section>
  );
}
