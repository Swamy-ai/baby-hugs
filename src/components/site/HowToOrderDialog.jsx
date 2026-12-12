import { MessageCircle, Search, Truck } from "lucide-react";
import Dialog from "../ui/Dialog";
import { useSettings } from "../../lib/settings";
import { whatsappLink } from "../../lib/site";
import { WhatsAppIcon } from "../ui/icons";
import { useLang } from "../../lib/i18n";

export default function HowToOrderDialog({ open, onClose }) {
  const { settings } = useSettings();
  const { t, pick } = useLang();
  const { store } = settings;
  const howToOrder = pick(store.howToOrder);
  const steps = [
    { icon: Search, title: t("how.s1"), body: t("how.s1b") },
    { icon: MessageCircle, title: t("how.s2"), body: t("how.s2b") },
    { icon: Truck, title: t("how.s3"), body: t("how.s3b") },
  ];
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("how.title")}
      footer={
        <a
          href={whatsappLink(store.whatsapp, `Hi ${store.name}! I'd like to place an order.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full border-[3px] border-ink bg-rose-deep px-6 py-3.5 font-bold text-white shadow-[0_4px_0_0_#2d2a4a]"
        >
          <WhatsAppIcon /> {t("how.cta")}
        </a>
      }
    >
      <ol className="space-y-5">
        {steps.map(({ icon: Icon, title, body }, i) => (
          <li key={i} className="flex gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blush text-rose-deep">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="mt-0.5 text-sm text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ol>
      {howToOrder && <p className="mt-6 rounded-2xl bg-white p-4 text-sm leading-relaxed text-muted">{howToOrder}</p>}
    </Dialog>
  );
}
