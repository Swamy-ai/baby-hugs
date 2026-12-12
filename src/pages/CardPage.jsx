import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import { useReducedMotion } from "framer-motion";
import { Gift, SearchX } from "lucide-react";
import { db } from "../firestore";
import { useSettings } from "../lib/settings";
import { useLang } from "../lib/i18n";
import { LANGS } from "../lib/strings";
import { formatINR, whatsappLink } from "../lib/site";
import StampCard from "../components/site/StampCard";
import { BrandMark, WhatsAppIcon } from "../components/ui/icons";

/** Public stamp card: /card/:token. Shows only first name + stamp count. */
export default function CardPage() {
  const { token } = useParams();
  const { settings } = useSettings();
  const { lang, setLang, t, pick } = useLang();
  const reduce = useReducedMotion();
  const [card, setCard] = useState(undefined); // undefined loading, null missing

  useEffect(() => {
    if (!/^[a-f0-9]{32}$/.test(token || "")) {
      setCard(null);
      return;
    }
    return onSnapshot(
      doc(db, "loyaltyCards", token),
      (snap) => setCard(snap.exists() ? snap.data() : null),
      () => setCard(null)
    );
  }, [token]);

  const storeName = card?.storeName || settings.store.name;
  const reward = card ? t("rw.reward", { pct: card.rewardPercent }) + (card.rewardCap > 0 ? t("rw.cap", { amount: formatINR(card.rewardCap) }) : "") : "";
  const left = card ? Math.max(0, card.required - card.stamps) : 0;
  const updated = card?.updatedAt?.toDate?.();

  return (
    <div className="min-h-dvh bg-[radial-gradient(circle_at_15%_0%,#ffdbe8_0,transparent_45%),radial-gradient(circle_at_100%_100%,#fff1c2_0,transparent_40%)]">
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-5">
        <Link to="/" aria-label={settings.store.name}>
          <BrandMark name={settings.store.name} className="!text-xl" />
        </Link>
        <div className="flex gap-1 rounded-full bg-white/80 p-1" role="group" aria-label={t("lang.title")}>
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              aria-pressed={lang === l.code}
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${lang === l.code ? "bg-ink text-white" : "text-muted"}`}
            >
              {l.short}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-md px-5 pb-12 pt-8">
        {card === undefined ? (
          <div className="space-y-4">
            <div className="skeleton h-8 w-40 rounded-full" />
            <div className="skeleton h-72 rounded-[2rem]" />
          </div>
        ) : card === null ? (
          <div className="rounded-[2rem] bg-white p-8 text-center shadow-soft">
            <SearchX className="mx-auto size-10 text-rose-deep" aria-hidden />
            <h1 className="mt-4 font-display text-2xl font-semibold">{t("card.notFound")}</h1>
            <p className="mt-2 text-sm text-muted">{t("card.notFoundBody")}</p>
            <a href={whatsappLink(settings.store.whatsapp)} target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-6 font-bold text-white">
              <WhatsAppIcon className="size-5" /> WhatsApp
            </a>
          </div>
        ) : (
          <>
            <p className="text-sm font-bold text-rose-deep">{t("card.yourCard")}</p>
            <h1 className="mt-1 font-display text-4xl font-semibold">{t("card.hello", { name: card.firstName })}</h1>

            <div className="mt-8 px-2">
              <StampCard n={card.required} collected={card.stamps} rewardPercent={card.rewardPercent} programName={pick(settings.loyalty.programName)} storeName={storeName} reduce={reduce} t={t} />
            </div>

            <div className={`mt-10 rounded-3xl p-5 ${left === 0 ? "bg-rose-deep text-white" : "bg-white shadow-soft"}`}>
              <p className="flex items-center gap-2 font-display text-xl font-semibold">
                <Gift className="size-5" aria-hidden /> {left === 0 ? t("card.ready") : t("card.left", { n: left })}
              </p>
              <p className={`mt-1 text-sm ${left === 0 ? "text-white/90" : "text-muted"}`}>
                {left === 0 ? t("card.readyBody", { reward }) : t("card.progressBody", { n: left, reward })}
              </p>
            </div>
            <p className="mt-4 text-center text-xs text-muted">
              {t("rw.summary", { amount: formatINR(card.minBill), n: card.required, pct: card.rewardPercent, cap: card.rewardCap > 0 ? t("rw.cap", { amount: formatINR(card.rewardCap) }) : "" })}
            </p>
            {updated && <p className="mt-1 text-center text-xs text-muted">{t("card.updated", { date: updated.toLocaleDateString(lang === "en" ? "en-IN" : `${lang}-IN`, { day: "numeric", month: "short", year: "numeric" }) })}</p>}

            <Link to="/" className="mt-8 flex min-h-12 items-center justify-center rounded-full bg-ink font-bold text-white">
              {t("card.shop")}
            </Link>
          </>
        )}
      </main>
    </div>
  );
}
