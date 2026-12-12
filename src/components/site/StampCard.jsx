import { motion as Motion } from "framer-motion";
import { Gift, Heart, Smile, Star } from "lucide-react";

const STAMP_ICONS = [Heart, Star, Smile];

/**
 * Stamp card. `collected` defaults to all-but-one (the storefront sample).
 * `rewardPercent` shows in the burst. `t` comes from useLang().
 */
export default function StampCard({ n, collected: given, rewardPercent, programName, storeName, reduce, t, title, hint }) {
  const collected = Math.min(n, Math.max(0, given ?? n - 1));
  const left = Math.max(0, n - collected);
  const pct = Math.round((collected / n) * 100);
  // Stamps + 1 reward badge: one row up to 5, otherwise two even rows.
  const cells = n + 1;
  const cols = cells <= 5 ? cells : Math.ceil(cells / 2);
  const small = cols >= 5;
  return (
    <Motion.div
      className="relative mx-auto w-full max-w-sm"
      initial={reduce ? false : { rotate: -4, y: 24, opacity: 0 }}
      whileInView={{ rotate: -3, y: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, type: "spring", bounce: 0.35 }}
      aria-hidden
    >
      {/* tape */}
      <span className="absolute -top-3 left-1/2 z-10 h-7 w-24 -translate-x-1/2 rotate-[-4deg] rounded-sm border-2 border-ink/10 bg-white/80" />

      <div className="overflow-hidden rounded-[2rem] border-[3px] border-ink bg-white text-ink shadow-[0_8px_0_0_#2d2a4a]">
        {/* header */}
        <div className="relative border-b-[3px] border-dashed border-ink bg-rose px-6 pb-5 pt-7 text-white">
          <p className="w-fit rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.15em] text-rose-deep">
            {programName}
          </p>
          <p className="mt-2 font-display text-2xl font-bold leading-tight">{title || t("rw.card", { store: storeName })}</p>
          {/* sun face */}
          <svg viewBox="-50 -50 100 100" className="absolute -right-3 -top-3 size-20" aria-hidden>
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x={-4} y={-46} width={8} height={14} rx={4} fill="#fff" transform={`rotate(${i * 45})`} />
            ))}
            <circle r={26} fill="#fff" stroke="#2d2a4a" strokeWidth={3} />
            <circle cx={-8} cy={-3} r={3} fill="#2d2a4a" />
            <circle cx={8} cy={-3} r={3} fill="#2d2a4a" />
            <path d="M-8 7 Q0 15 8 7" stroke="#2d2a4a" strokeWidth={3} fill="none" strokeLinecap="round" />
          </svg>
        </div>

        {/* stamps */}
        <div className="px-6 pb-6 pt-5">
          <div className="grid gap-2.5 sm:gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: n }, (_, i) => {
              const done = i < collected;
              const Icon = STAMP_ICONS[i % STAMP_ICONS.length];
              return (
                <div
                  key={i}
                  className={`grid aspect-square place-items-center rounded-full border-[3px] ${
                    done ? "border-ink bg-rose text-white shadow-[0_3px_0_0_#2d2a4a]" : "border-dashed border-ink/30 text-ink/40"
                  }`}
                  style={done ? { transform: `rotate(${(i % 2 ? 8 : -10) + i * 3}deg)` } : undefined}
                >
                  {done ? <Icon className={`${small ? "size-4" : "size-6"} fill-current`} /> : <span className={`font-display font-bold ${small ? "text-sm" : "text-lg"}`}>{i + 1}</span>}
                </div>
              );
            })}
            {/* reward burst */}
            <div className="relative grid aspect-square place-items-center">
              <svg viewBox="-50 -50 100 100" className="absolute inset-0 size-full" aria-hidden>
                <path
                  d={Array.from({ length: 24 }, (_, k) => {
                    const r = k % 2 ? 38 : 48;
                    const a = (k * Math.PI) / 12;
                    return `${k ? "L" : "M"}${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
                  }).join(" ") + "Z"}
                  fill="#c9306a"
                  stroke="#2d2a4a"
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
              </svg>
              <span className={`relative text-center font-display font-bold leading-none text-white ${small ? "text-[10px]" : "text-[13px]"}`}>
                <Gift className={`mx-auto mb-0.5 ${small ? "size-3" : "size-4"}`} />
                {rewardPercent}%
                <br />
                {t("rw.off")}
              </span>
            </div>
          </div>

          {/* progress */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>{t("rw.progress", { a: collected, n })}</span>
              <span className="text-rose-deep">{left === 0 ? t("card.ready") : left === 1 ? t("rw.oneMore") : t("card.left", { n: left })}</span>
            </div>
            <div className="mt-1.5 h-4 overflow-hidden rounded-full border-[3px] border-ink bg-white">
              <div
                className="h-full rounded-full bg-[repeating-linear-gradient(45deg,#ff6b9a_0_8px,#ff8fb3_8px_16px)]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <p className="mt-4 text-center text-xs font-semibold text-muted">{hint ?? t("rw.cardHint")}</p>
        </div>
      </div>
    </Motion.div>
  );
}
