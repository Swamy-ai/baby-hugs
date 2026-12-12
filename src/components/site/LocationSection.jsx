import { MapPin, Navigation } from "lucide-react";
import { useSettings } from "../../lib/settings";
import { useLang } from "../../lib/i18n";
import { mapsDirectionsLink, mapsEmbedUrl, whatsappLink } from "../../lib/site";
import { WhatsAppIcon } from "../ui/icons";

export default function LocationSection() {
  const { settings } = useSettings();
  const { t, pick } = useLang();
  const { store } = settings;
  const lat = Number(store.mapLat);
  const lng = Number(store.mapLng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || store.mapLat === "" || store.mapLng === "") return null;
  const location = pick(store.location);

  return (
    <section id="visit" className="scroll-mt-24 px-4 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-rose-deep">{t("visit.eyebrow")}</p>
          <h2 className="mt-2 text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl">{t("visit.title", { location })}</h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">{t("visit.body")}</p>

          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-soft">
            <MapPin className="size-4 text-rose" aria-hidden /> {store.name}, {location}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={mapsDirectionsLink(lat, lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-deep px-7 py-4 text-base font-bold text-white shadow-soft transition hover:bg-[#b52a5f]"
            >
              <Navigation className="size-5" aria-hidden />
              {t("visit.directions")}
            </a>
            <a
              href={whatsappLink(store.whatsapp, `Hi ${store.name}! I'd like to visit the store.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink/10 bg-white px-7 py-4 text-base font-bold text-ink transition hover:border-rose/40"
            >
              <WhatsAppIcon className="size-5 text-rose" />
              {t("visit.chat")}
            </a>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] bg-white p-2 shadow-lift">
          <iframe
            title={t("visit.mapTitle", { store: store.name })}
            src={mapsEmbedUrl(lat, lng)}
            className="block aspect-[4/3] w-full rounded-[1.5rem] border-0 sm:aspect-[16/10]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
