import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Cake, CalendarDays, Check, ChevronLeft, ChevronRight, PartyPopper, ShieldAlert, UserPlus } from "lucide-react";
import { toast } from "react-toastify";
import { useSettings } from "../../lib/settings";
import { localize, whatsappLink } from "../../lib/site";
import { LANGS } from "../../lib/strings";
import { birthdayIn, birthdayMessage, startOfDay, toKey, wishedThisYear, withBirthdays } from "../../lib/birthdays";
import { markBirthdayWished } from "../../lib/loyaltyData";
import Dialog from "../../components/ui/Dialog";
import { Button, EmptyState } from "../../components/admin/ui";
import { WhatsAppIcon } from "../../components/ui/icons";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LANG_KEY = "bh-admin-wish-lang";

const whenLabel = (days) => (days === 0 ? "Today" : days === 1 ? "Tomorrow" : days === -1 ? "Yesterday" : days < 0 ? `${-days} days ago` : `In ${days} days`);
const dateLabel = (d) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

/* ───────────────────────── send wish ───────────────────────── */

function WishDialog({ kid, onClose, settings }) {
  const [lang, setLang] = useState(() => localStorage.getItem(LANG_KEY) || "en");
  const store = localize(settings.store.name, "en") || "BabyHugs";
  const make = (l) => birthdayMessage(localize(settings.birthday.message, l), { parent: kid.name, child: kid.childName, turns: kid.turns, store });
  const [text, setText] = useState(() => make(lang));
  const [sending, setSending] = useState(false);

  const pickLang = (l) => {
    setLang(l);
    setText(make(l));
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  };

  const send = async () => {
    window.open(whatsappLink(`91${kid.phone}`, text), "_blank", "noopener");
    setSending(true);
    try {
      await markBirthdayWished(kid.id, kid.next.getFullYear());
      toast.success(`Marked as wished: ${kid.childName || kid.name}`);
      onClose();
    } catch (err) {
      toast.error("WhatsApp opened, but couldn't mark as sent: " + err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Wish ${kid.childName || kid.name}`}
      footer={
        <Button className="w-full !bg-whatsapp hover:!bg-whatsapp/90" onClick={send} loading={sending} disabled={!text.trim()}>
          <WhatsAppIcon className="size-5" /> Send on WhatsApp
        </Button>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-muted">
          To {kid.name} · {kid.phone}
          {kid.turns != null && ` · turns ${kid.turns}`} on {dateLabel(kid.next)}
        </p>
        <div className="flex gap-1.5" role="group" aria-label="Message language">
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              aria-pressed={lang === l.code}
              onClick={() => pickLang(l.code)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${lang === l.code ? "bg-ink text-white" : "border-2 border-line bg-white text-muted"}`}
            >
              {l.native}
            </button>
          ))}
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold">Message</span>
          <textarea
            lang={lang}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-44 w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-base leading-relaxed focus:border-rose/50 focus:outline-none"
          />
        </label>
        <p className="text-xs text-muted">
          Change the saved message in <Link to="/admin/settings" className="font-bold underline">Settings → Birthdays</Link>.
        </p>
      </div>
    </Dialog>
  );
}

/* ───────────────────────── pieces ───────────────────────── */

function KidRow({ kid, onWish }) {
  const done = wishedThisYear(kid);
  return (
    <li className="flex min-w-0 items-center gap-3 rounded-3xl bg-white p-3 pr-3.5 shadow-soft">
      <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${kid.days === 0 ? "bg-rose-deep text-white" : "bg-blush text-rose-deep"}`}>
        <span className="text-center font-display leading-none">
          <span className="block text-lg font-semibold">{kid.next.getDate()}</span>
          <span className="block text-[10px] font-bold uppercase">{kid.next.toLocaleDateString("en-IN", { month: "short" })}</span>
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">
          {kid.childName || "Child"}
          {kid.turns != null && <span className="font-semibold text-muted"> · {ordinal(kid.turns)} birthday</span>}
        </span>
        <span className="block truncate text-xs text-muted">
          {whenLabel(kid.days)} · {kid.name} · {kid.phone}
        </span>
      </span>
      {done ? (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-mint/40 px-3 py-2 text-xs font-bold text-mint-deep">
          <Check className="size-4" aria-hidden /> Sent
        </span>
      ) : (
        <button
          onClick={() => onWish(kid)}
          className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-bold text-white ${kid.days <= 1 ? "bg-whatsapp" : "bg-ink"}`}
        >
          <WhatsAppIcon className="size-4" /> Wish
        </button>
      )}
    </li>
  );
}

function Calendar({ month, setMonth, byDay, selected, setSelected }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday first
  const todayKey = toKey(new Date());
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  const monthCount = cells.reduce((n, d) => n + (d ? (byDay.get(toKey(d)) || []).length : 0), 0);

  return (
    <div className="rounded-3xl bg-white p-4 shadow-soft sm:p-5">
      <div className="flex items-center justify-between">
        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="grid size-11 place-items-center rounded-full hover:bg-cream" aria-label="Previous month">
          <ChevronLeft className="size-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-xl font-semibold">{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
          <p className="text-xs text-muted">{monthCount ? `${monthCount} birthday${monthCount === 1 ? "" : "s"}` : "No birthdays"}</p>
        </div>
        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="grid size-11 place-items-center rounded-full hover:bg-cream" aria-label="Next month">
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase text-muted">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d.slice(0, 2)}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const key = toKey(d);
          const kids = byDay.get(key) || [];
          const isToday = key === todayKey;
          const isSel = key === selected;
          return (
            <button
              key={key}
              onClick={() => setSelected(isSel ? null : key)}
              aria-pressed={isSel}
              aria-label={`${d.toDateString()}${kids.length ? `, ${kids.length} birthday${kids.length === 1 ? "" : "s"}` : ""}`}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl text-sm font-bold transition ${
                isSel ? "bg-ink text-white" : kids.length ? "bg-blush text-rose-deep hover:bg-blush/70" : isToday ? "bg-cream text-ink ring-2 ring-rose/40" : "text-ink/70 hover:bg-cream"
              }`}
            >
              {d.getDate()}
              {kids.length > 0 && (
                <span className={`mt-0.5 flex items-center gap-0.5 text-[10px] ${isSel ? "text-white" : "text-rose-deep"}`}>
                  <Cake className="size-3" aria-hidden />
                  {kids.length > 1 && kids.length}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────────────── page ───────────────────────── */

export default function BirthdaysAdmin() {
  const { customers: feed } = useOutletContext();
  const { settings } = useSettings();
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selected, setSelected] = useState(null);
  const [wish, setWish] = useState(null);

  const kids = useMemo(() => withBirthdays(feed.list), [feed.list]);
  const missing = feed.list.filter((c) => !c.childBirthday).length;
  const today = kids.filter((k) => k.days === 0);
  const upcoming = kids.filter((k) => k.days > 0 && k.days <= 30);

  // Birthdays by date for the month shown (works across years).
  const byDay = useMemo(() => {
    const map = new Map();
    for (const k of kids) {
      const d = birthdayIn(k.b, month.getFullYear());
      if (d.getMonth() !== month.getMonth()) continue;
      const key = toKey(d);
      // In the calendar, "turns" is for the year shown.
      const entry = { ...k, next: d, days: Math.round((d - startOfDay()) / 86400000), turns: k.b.y && month.getFullYear() - k.b.y >= 0 ? month.getFullYear() - k.b.y : null };
      map.set(key, [...(map.get(key) || []), entry]);
    }
    return map;
  }, [kids, month]);

  const selectedKids = selected ? byDay.get(selected) || [] : [];

  if (feed.error)
    return <EmptyState icon={ShieldAlert} title="Can't open customers" body="Firestore blocked access. Sign in with the owner's email." />;

  return (
    <div>
      <div>
        <h1 className="font-display text-3xl font-semibold">Birthdays</h1>
        <p className="mt-1 text-sm text-muted">
          {kids.length} child{kids.length === 1 ? "" : "ren"} with a birthday saved
          {missing > 0 && ` · ${missing} customer${missing === 1 ? "" : "s"} without one`}
        </p>
      </div>

      {!settings.birthday.enabled && (
        <p className="mt-4 rounded-2xl bg-butter px-4 py-3 text-sm">Birthday wishes are turned off in Settings → Birthdays.</p>
      )}

      {feed.loading ? (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="skeleton h-20 rounded-3xl" />
          ))}
        </div>
      ) : kids.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Cake}
            title="No birthdays yet"
            body="Add the child's birthday when you add or edit a customer in Loyalty. They'll show up here, with a reminder on the day."
            action={
              <Link to="/admin/loyalty" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-rose-deep px-5 text-sm font-bold text-white">
                <UserPlus className="size-4" aria-hidden /> Go to customers
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-6">
            <section>
              <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold">
                <PartyPopper className="size-5 text-rose-deep" aria-hidden /> Today
              </h2>
              {today.length ? (
                <ul className="space-y-2.5">
                  {today.map((k) => (
                    <KidRow key={k.id} kid={k} onWish={setWish} />
                  ))}
                </ul>
              ) : (
                <p className="rounded-3xl bg-white/60 px-4 py-5 text-sm text-muted">No birthdays today.</p>
              )}
            </section>

            <section>
              <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold">
                <CalendarDays className="size-5 text-rose-deep" aria-hidden /> Next 30 days
              </h2>
              {upcoming.length ? (
                <ul className="space-y-2.5">
                  {upcoming.map((k) => (
                    <KidRow key={k.id} kid={k} onWish={setWish} />
                  ))}
                </ul>
              ) : (
                <p className="rounded-3xl bg-white/60 px-4 py-5 text-sm text-muted">Nothing in the next 30 days.</p>
              )}
            </section>
          </div>

          <div className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Calendar month={month} setMonth={setMonth} byDay={byDay} selected={selected} setSelected={setSelected} />
            {selected && (
              <section>
                <h3 className="mb-2 text-sm font-bold text-muted">{new Date(`${selected}T12:00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</h3>
                {selectedKids.length ? (
                  <ul className="space-y-2.5">
                    {selectedKids.map((k) => (
                      <KidRow key={k.id} kid={k} onWish={setWish} />
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-3xl bg-white/60 px-4 py-4 text-sm text-muted">No birthdays on this day.</p>
                )}
              </section>
            )}
          </div>
        </div>
      )}

      {wish && <WishDialog kid={wish} settings={settings} onClose={() => setWish(null)} />}
    </div>
  );
}
