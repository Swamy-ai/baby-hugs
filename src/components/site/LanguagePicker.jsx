import { useEffect, useState } from "react";
import { ChevronRight, Heart } from "lucide-react";
import Dialog from "../ui/Dialog";
import { useSettings } from "../../lib/settings";
import { useLang } from "../../lib/i18n";
import { LANGS, STRINGS } from "../../lib/strings";
import { localize } from "../../lib/site";

/** First visit: ask which language to show. Closing it keeps English. */
export default function LanguagePicker() {
  const { settings, ready } = useSettings();
  const { chosen, setLang, lang } = useLang();
  const { welcome } = settings;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Wait for settings so a disabled picker never flashes.
    if (!ready || !welcome.enabled || chosen) return;
    const t = setTimeout(() => setOpen(true), 600);
    return () => clearTimeout(t);
  }, [ready, welcome.enabled, chosen]);

  const choose = (code) => {
    setLang(code);
    setOpen(false);
  };

  return (
    <Dialog open={open} onClose={() => choose(lang)} title={STRINGS.en["lang.title"]} size="sm" hideTitle>
      <div className="pt-4 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-blush text-rose-deep">
          <Heart className="size-7 fill-current" aria-hidden />
        </span>
        <h2 className="mt-4 font-display text-2xl font-semibold">{STRINGS.en["lang.title"]}</h2>
        <p className="mt-1 text-base font-semibold text-muted">
          <span lang="te">{STRINGS.te["lang.title"]}</span> · <span lang="hi">{STRINGS.hi["lang.title"]}</span>
        </p>
      </div>

      <ul className="mt-6 space-y-3">
        {LANGS.map((l) => (
          <li key={l.code}>
            <button
              onClick={() => choose(l.code)}
              lang={l.code}
              className="group flex w-full items-center gap-4 rounded-3xl border-2 border-line bg-white p-4 text-left transition hover:border-rose hover:shadow-soft"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blush font-display text-lg font-bold text-rose-deep">{l.short}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-semibold">{l.native}</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted">{localize(welcome.messages, l.code)}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-rose" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-center text-xs text-muted">{STRINGS[lang]["lang.subtitle"]}</p>
    </Dialog>
  );
}
