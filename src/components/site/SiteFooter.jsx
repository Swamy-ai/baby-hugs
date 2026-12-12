import { Link } from "react-router-dom";
import { MapPin, Smartphone } from "lucide-react";
import { useSettings } from "../../lib/settings";
import { useLang } from "../../lib/i18n";
import { mapsDirectionsLink, whatsappLink } from "../../lib/site";
import { requestInstall, useInstall } from "../../lib/install";
import { BrandMark, WhatsAppIcon } from "../ui/icons";

export default function SiteFooter() {
  const { settings } = useSettings();
  const { t, pick } = useLang();
  const install = useInstall();
  const { store } = settings;
  const pretty = String(store.whatsapp).replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "+91 ");
  const location = pick(store.location);
  const hasMap = Number.isFinite(Number(store.mapLat)) && Number.isFinite(Number(store.mapLng)) && store.mapLat !== "" && store.mapLng !== "";

  return (
    <footer className="mt-24 border-t border-line bg-shell/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <BrandMark name={store.name} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{pick(store.tagline)}</p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">{t("footer.contact")}</p>
          {location &&
            (hasMap ? (
              <a href={mapsDirectionsLink(store.mapLat, store.mapLng)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-rose-deep">
                <MapPin className="size-4 text-rose" aria-hidden /> {location}
              </a>
            ) : (
              <p className="flex items-center gap-2">
                <MapPin className="size-4 text-rose" aria-hidden /> {location}
              </p>
            ))}
          <a href={whatsappLink(store.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-rose-deep">
            <WhatsAppIcon className="size-4 text-rose" /> {pretty}
          </a>
        </div>
        <div className="flex items-end justify-start text-xs text-muted md:justify-end">
          <div className="space-y-2 md:text-right">
            <p>
              © {new Date().getFullYear()} {store.name}. {t("footer.love")}
            </p>
            {install.available && (
              <button onClick={requestInstall} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-bold text-rose-deep shadow-soft md:ml-auto">
                <Smartphone className="size-3.5" aria-hidden /> {t("install.menu")}
              </button>
            )}
            <div>
              <Link to="/login" className="underline decoration-line underline-offset-4 hover:text-ink">
                {t("footer.owner")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
