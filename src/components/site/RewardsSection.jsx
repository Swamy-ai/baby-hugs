import { motion as Motion, useReducedMotion } from "framer-motion";
import { Gift, Heart, Receipt } from "lucide-react";
import StampCard from "./StampCard";
import { useSettings } from "../../lib/settings";
import { formatINR, loyaltySummary } from "../../lib/site";
import { useLang } from "../../lib/i18n";

export default function RewardsSection() {
  const { settings } = useSettings();
  const { t, pick } = useLang();
  const reduce = useReducedMotion();
  const { loyalty } = settings;
  if (!loyalty.enabled || !loyalty.showOnStorefront) return null;
  const programName = pick(loyalty.programName);

  const n = Math.max(1, Number(loyalty.stampsRequired) || 3);
  const reward = t("rw.reward", { pct: loyalty.rewardPercent });
  const cap = Number(loyalty.rewardCap) > 0 ? t("rw.cap", { amount: formatINR(loyalty.rewardCap) }) : "";

  const steps = [
    { icon: Receipt, title: t("rw.s1", { amount: formatINR(loyalty.minBill) }), body: t("rw.s1b") },
    { icon: Heart, title: t("rw.s2", { n }), body: t("rw.s2b") },
    { icon: Gift, title: t("rw.s3", { reward, cap }), body: t("rw.s3b") },
  ];

  return (
    <section id="rewards" className="scroll-mt-24 px-3 pt-16 sm:px-6 sm:pt-24 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border-[3px] border-ink bg-blush px-5 py-10 text-ink sm:rounded-[2.5rem] sm:px-12 sm:py-14 shadow-[0_8px_0_0_#2d2a4a] sm:px-12 lg:py-20">

        <div className="relative grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <p className="w-fit -rotate-2 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-extrabold uppercase tracking-[0.15em] text-rose-deep">{programName}</p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {t("rw.title")}
            </h2>
            <ol className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">
              {steps.map(({ icon: Icon, title, body }, i) => (
                <li key={i} className="flex gap-4">
                  <span className={`grid size-12 shrink-0 rotate-[-4deg] place-items-center rounded-2xl border-[3px] border-ink shadow-[0_3px_0_0_#2d2a4a] bg-white`}>
                    <Icon className="size-5 text-rose" aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-xs leading-relaxed text-muted">
              {loyaltySummary(loyalty, t)} {pick(loyalty.terms)}
            </p>
          </div>

          <StampCard
            n={n}
            rewardPercent={loyalty.rewardPercent}
            programName={programName}
            storeName={settings.store.name}
            t={t}
            reduce={reduce}
          />
        </div>
      </div>
    </section>
  );
}

