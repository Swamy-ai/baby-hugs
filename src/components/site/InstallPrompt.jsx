import { useEffect, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { Plus, Share, SquarePlus, X } from "lucide-react";
import { toast } from "react-toastify";
import Dialog from "../ui/Dialog";
import { useLang } from "../../lib/i18n";
import { useSettings } from "../../lib/settings";
import { INSTALL_EVENT, useInstall } from "../../lib/install";

const DISMISS_KEY = "bh-install-dismissed";
const REMIND_AFTER = 14 * 24 * 60 * 60 * 1000; // ask again after 14 days

const isSafari = () => /safari/i.test(navigator.userAgent) && !/crios|fxios|edgios|chrome|android/i.test(navigator.userAgent);

function dismissedRecently() {
  try {
    return Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < REMIND_AFTER;
  } catch {
    return false;
  }
}

/** Phone banner offering to install, plus iPhone instructions. Mount once. */
export default function InstallPrompt() {
  const { t, chosen } = useLang();
  const { settings } = useSettings();
  const { available, ios, install } = useInstall();
  const [banner, setBanner] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);

  // Show the banner on phones a little after the language is picked.
  const languageDone = chosen || !settings.welcome.enabled;
  useEffect(() => {
    if (!available || !languageDone || dismissedRecently()) return;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const id = setTimeout(() => setBanner(true), 8000);
    return () => clearTimeout(id);
  }, [available, languageDone]);

  const run = async () => {
    setBanner(false);
    const outcome = await install();
    if (outcome === "ios") setIosHelp(true);
    else if (outcome === "accepted") toast.success(t("install.done"));
  };

  useEffect(() => {
    window.addEventListener(INSTALL_EVENT, run);
    return () => window.removeEventListener(INSTALL_EVENT, run);
  });

  const later = () => {
    setBanner(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      <AnimatePresence>
        {banner && available && (
          <Motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: "spring", bounce: 0.25 }}
            className="pb-safe fixed inset-x-3 bottom-3 z-50 rounded-3xl border-2 border-ink bg-white p-4 shadow-[0_6px_0_0_#2d2a4a]"
            role="dialog"
            aria-label={t("install.title")}
          >
            <button onClick={later} className="absolute right-2 top-2 grid size-9 place-items-center rounded-full text-muted" aria-label={t("install.later")}>
              <X className="size-4" />
            </button>
            <div className="flex items-center gap-3 pr-8">
              <img src="/pwa-192.png" alt="" className="size-12 shrink-0" />
              <div>
                <p className="font-display text-lg font-semibold leading-tight">{t("install.title")}</p>
                <p className="mt-0.5 text-xs text-muted">{t("install.body")}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={later} className="min-h-11 flex-1 rounded-full border-2 border-line text-sm font-bold">
                {t("install.later")}
              </button>
              <button onClick={run} className="inline-flex min-h-11 flex-[1.4] items-center justify-center gap-1.5 rounded-full bg-rose-deep text-sm font-bold text-white">
                <Plus className="size-4" aria-hidden /> {t("install.cta")}
              </button>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>

      <Dialog open={iosHelp} onClose={() => setIosHelp(false)} title={t("install.iosTitle")} size="sm">
        {ios && !isSafari() && <p className="mb-4 rounded-2xl bg-butter px-4 py-3 text-sm font-semibold">{t("install.iosSafari")}</p>}
        <ol className="space-y-3">
          {[
            [Share, t("install.ios1")],
            [SquarePlus, t("install.ios2")],
            [Plus, t("install.ios3")],
          ].map(([Icon, text], i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-white p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blush text-rose-deep">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="text-sm font-semibold">{text}</span>
            </li>
          ))}
        </ol>
      </Dialog>
    </>
  );
}
