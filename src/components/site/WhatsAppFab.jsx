import { useSettings } from "../../lib/settings";
import { whatsappLink } from "../../lib/site";
import { WhatsAppIcon } from "../ui/icons";
import { useLang } from "../../lib/i18n";

export default function WhatsAppFab() {
  const { settings } = useSettings();
  const { t } = useLang();
  const { store } = settings;
  return (
    <a
      href={whatsappLink(store.whatsapp, `Hi ${store.name}! I need some help.`)}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-5 right-5 z-30 flex h-14 min-w-14 items-center justify-center rounded-full bg-whatsapp px-4 text-white shadow-lift ring-4 ring-white transition hover:brightness-95 sm:bottom-8 sm:right-8"
      aria-label={t("fab.label")}
    >
      <WhatsAppIcon className="size-6" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap font-bold transition-all duration-300 group-hover:ml-2 group-hover:max-w-40 sm:block">
        {t("fab.text")}
      </span>
    </a>
  );
}
