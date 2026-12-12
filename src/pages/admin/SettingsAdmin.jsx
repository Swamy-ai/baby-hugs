import { useEffect, useRef, useState } from "react";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { ImagePlus, MapPin, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { db } from "../../firestore";
import { useSettings } from "../../lib/settings";
import { STRINGS } from "../../lib/strings";
import { DEFAULT_SETTINGS, SETTINGS_DOC, fillTemplate, formatINR, localize, loyaltySummary, mapsDirectionsLink, mergeSettings } from "../../lib/site";
import { uploadImage } from "../../lib/cloudinary";
import { birthdayMessage } from "../../lib/birthdays";
import { Button, Card, Input, LocalizedInput, Textarea, Toggle } from "../../components/admin/ui";

const SECTIONS = [
  ["store", "Store"],
  ["loyalty", "Loyalty"],
  ["birthday", "Birthdays"],
  ["hero", "Front page"],
  ["banners", "Banners"],
];

const NUMBER_FIELDS = { store: ["mapLat", "mapLng"], loyalty: ["minBill", "stampsRequired", "rewardPercent", "rewardCap"] };

function clean(value) {
  // Trim list items (one per line) and drop empty ones before saving.
  if (Array.isArray(value)) return value.map((s) => String(s).trim()).filter(Boolean);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clean(v)]));
  return value;
}

export default function SettingsAdmin() {
  const { settings, ready } = useSettings();
  const t = (key, vars) => fillTemplate(STRINGS.en[key] ?? key, vars || {});
  const [draft, setDraft] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState("store");
  const loaded = useRef(false);
  const fileRef = useRef(null);

  // Take the saved settings once they arrive; don't overwrite edits after that.
  useEffect(() => {
    if (ready && !loaded.current) {
      loaded.current = true;
      setDraft(settings);
    }
  }, [ready, settings]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(settings);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (section, key) => (value) => setDraft((d) => ({ ...d, [section]: { ...d[section], [key]: value } }));
  const ev = (section, key) => (e) => set(section, key)(e.target.value);
  // Keep what's typed (so "17." or "-" survive); convert to numbers on save.
  const num = (section, key) => (e) => set(section, key)(e.target.value.replace(/[^\d.-]/g, ""));

  const errors = {};
  const s = draft.store;
  const l = draft.loyalty;
  if (s.siteUrl.trim() && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(s.siteUrl.trim())) errors.siteUrl = "Start with https://, e.g. https://babyhugs.vercel.app";
  if (!/^\d{11,13}$/.test(String(s.whatsapp))) errors.whatsapp = "Country code + number, digits only, e.g. 917286031435";
  if (!(Number(s.mapLat) >= -90 && Number(s.mapLat) <= 90) || s.mapLat === "") errors.mapLat = "Latitude between -90 and 90";
  if (!(Number(s.mapLng) >= -180 && Number(s.mapLng) <= 180) || s.mapLng === "") errors.mapLng = "Longitude between -180 and 180";
  if (!(Number(l.minBill) >= 0) || l.minBill === "") errors.minBill = "Enter an amount";
  if (!(Number(l.stampsRequired) >= 1 && Number(l.stampsRequired) <= 10)) errors.stampsRequired = "Between 1 and 10";
  if (!(Number(l.rewardPercent) > 0 && Number(l.rewardPercent) <= 100)) errors.rewardPercent = "Between 1 and 100";
  if (!(Number(l.rewardCap) >= 0) || l.rewardCap === "") errors.rewardCap = "0 means no limit";
  const hasErrors = Object.keys(errors).length > 0;

  const save = async () => {
    if (hasErrors) return toast.error("Fix the highlighted fields first");
    setSaving(true);
    try {
      const data = clean(draft);
      // Settings must keep the same types as DEFAULT_SETTINGS or mergeSettings ignores them.
      for (const k of NUMBER_FIELDS.store) data.store[k] = Number(data.store[k]);
      for (const k of NUMBER_FIELDS.loyalty) data.loyalty[k] = Number(data.loyalty[k]);
      data.loyalty.stampsRequired = Math.round(data.loyalty.stampsRequired);
      await setDoc(doc(db, ...SETTINGS_DOC), { ...data, updatedAt: serverTimestamp() });
      setDraft(mergeSettings(DEFAULT_SETTINGS, data));
      toast.success("Saved. The shop updates right away.");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't save: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadHero = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      set("hero", "imageUrl")(await uploadImage(file));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return toast.error("Location isn't available on this device");
    navigator.geolocation.getCurrentPosition(
      (p) => setDraft((d) => ({ ...d, store: { ...d.store, mapLat: +p.coords.latitude.toFixed(6), mapLng: +p.coords.longitude.toFixed(6) } })),
      () => toast.error("Couldn't get your location. Allow location access and try again."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="pb-28">
      <div>
        <h1 className="font-display text-3xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-muted">Change what customers see. Text can be written in English, Telugu and Hindi; empty translations use English.</p>
      </div>

      <div className="no-scrollbar sticky top-16 z-10 -mx-4 mt-6 flex gap-1.5 overflow-x-auto bg-cream/90 px-4 py-2 backdrop-blur sm:mx-0 sm:px-0">
        {SECTIONS.map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition ${tab === k ? "bg-ink text-white" : "bg-white text-muted hover:text-ink"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-5">
        {tab === "store" && (
          <>
            <Card title="Store details">
              <div className="space-y-4">
                <Input label="Store name" value={s.name} onChange={ev("store", "name")} />
                <Input label="Website address" type="url" inputMode="url" value={s.siteUrl} onChange={ev("store", "siteUrl")} error={errors.siteUrl} placeholder="https://babyhugs.vercel.app" hint="Used in the stamp card links you send customers." />
                <LocalizedInput label="Tagline" value={s.tagline} onChange={set("store", "tagline")} />
                <LocalizedInput label="Town / location name" value={s.location} onChange={set("store", "location")} />
              </div>
            </Card>
            <Card title="WhatsApp orders" description="Where order buttons send customers.">
              <div className="space-y-4">
                <Input label="WhatsApp number" inputMode="numeric" value={s.whatsapp} onChange={(e) => set("store", "whatsapp")(e.target.value.replace(/\D/g, ""))} error={errors.whatsapp} hint="With country code, no + or spaces. 91 then the 10-digit number." />
                <Textarea label="Order message" value={s.orderMessage} onChange={ev("store", "orderMessage")} hint="{name}, {id} and {price} are replaced with the product's details." />
                <LocalizedInput label="“How to order” text" value={s.howToOrder} onChange={set("store", "howToOrder")} multiline />
              </div>
            </Card>
            <Card
              title="Map location"
              description="Shown in the “Visit us” section and used for directions."
              actions={
                <Button variant="soft" onClick={useMyLocation}>
                  <MapPin className="size-4" aria-hidden /> Use my location
                </Button>
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Latitude" inputMode="decimal" value={s.mapLat} onChange={num("store", "mapLat")} error={errors.mapLat} />
                <Input label="Longitude" inputMode="decimal" value={s.mapLng} onChange={num("store", "mapLng")} error={errors.mapLng} />
              </div>
              <p className="mt-3 text-xs text-muted">
                Tip: in Google Maps, long-press the shop and copy the numbers. Use “Use my location” only while standing in the shop.{" "}
                {!errors.mapLat && !errors.mapLng && (
                  <a href={mapsDirectionsLink(s.mapLat, s.mapLng)} target="_blank" rel="noreferrer" className="font-bold text-rose-deep underline">
                    Check on map
                  </a>
                )}
              </p>
            </Card>
          </>
        )}

        {tab === "loyalty" && (
          <>
            <Card title="Stamp card rules">
              <div className="space-y-4">
                <Toggle label="Loyalty program on" hint="Turn off to stop recording stamps." checked={l.enabled} onChange={set("loyalty", "enabled")} />
                <Toggle label="Show rewards on the shop" hint="The “Rewards” section on the front page." checked={l.showOnStorefront} onChange={set("loyalty", "showOnStorefront")} />
                <LocalizedInput label="Program name" value={l.programName} onChange={set("loyalty", "programName")} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Minimum bill for a stamp (₹)" inputMode="numeric" value={l.minBill} onChange={num("loyalty", "minBill")} error={errors.minBill} />
                  <Input label="Stamps needed for reward" inputMode="numeric" value={l.stampsRequired} onChange={num("loyalty", "stampsRequired")} error={errors.stampsRequired} />
                  <Input label="Reward discount (%)" inputMode="numeric" value={l.rewardPercent} onChange={num("loyalty", "rewardPercent")} error={errors.rewardPercent} />
                  <Input label="Maximum discount (₹)" inputMode="numeric" value={l.rewardCap} onChange={num("loyalty", "rewardCap")} error={errors.rewardCap} hint="0 = no limit" />
                </div>
                <Toggle label="Reward bill also earns a stamp" hint="When on, the bill that uses the reward starts the new card with 1 stamp." checked={l.redeemBillEarnsStamp} onChange={set("loyalty", "redeemBillEarnsStamp")} />
                <Textarea label="Extra conditions (optional)" value={l.terms} onChange={ev("loyalty", "terms")} placeholder="e.g. Not valid on sale items." />
              </div>
            </Card>
            {!hasErrors && (
              <div className="rounded-3xl bg-blush/60 p-5 text-sm">
                <p className="font-bold">Customers will read:</p>
                <p className="mt-1">{loyaltySummary(l, t)}</p>
                <p className="mt-2 text-xs text-muted">
                  Example: a {formatINR(l.minBill * 2)} bill with the reward pays {formatINR(Math.max(0, l.minBill * 2 - Math.min(Math.round((l.minBill * 2 * l.rewardPercent) / 100), l.rewardCap > 0 ? l.rewardCap : Infinity)))}.
                </p>
              </div>
            )}
          </>
        )}

        {tab === "birthday" && (
          <Card title="Birthday wishes" description="Sent from Admin → Birthdays with one tap. You can still edit each message before sending.">
            <div className="space-y-4">
              <Toggle label="Birthday wishes on" hint="Shows birthday reminders in the admin." checked={draft.birthday.enabled} onChange={set("birthday", "enabled")} />
              <LocalizedInput
                label="Message"
                value={draft.birthday.message}
                onChange={set("birthday", "message")}
                multiline
                hint="{child} = child's name, {parent} = parent's name, {age} = age they turn, {store} = shop name."
              />
              <div className="rounded-2xl bg-blush/60 p-4 text-sm">
                <p className="mb-1 font-bold">Preview</p>
                <p className="whitespace-pre-line">{birthdayMessage(localize(draft.birthday.message, "en"), { parent: "Lakshmi", child: "Anvi", turns: 3, store: s.name })}</p>
              </div>
            </div>
          </Card>
        )}

        {tab === "hero" && (
          <Card title="Front page" description="The first thing customers see. Wrap one word in *stars* to highlight it.">
            <div className="space-y-4">
              <LocalizedInput label="Small heading" value={draft.hero.eyebrow} onChange={set("hero", "eyebrow")} />
              <LocalizedInput label="Main heading" value={draft.hero.title} onChange={set("hero", "title")} />
              <LocalizedInput label="Description" value={draft.hero.subtitle} onChange={set("hero", "subtitle")} multiline />
              <LocalizedInput label="Highlights" value={draft.hero.highlights} onChange={set("hero", "highlights")} list hint="One per line. Shown as small pills." />
              <div>
                <p className="mb-1.5 text-sm font-bold">Photo (optional)</p>
                <p className="mb-3 text-xs text-muted">Without a photo, the shop illustration is shown.</p>
                {draft.hero.imageUrl ? (
                  <div className="flex items-center gap-4">
                    <img src={draft.hero.imageUrl} alt="" className="h-28 w-40 rounded-2xl object-cover" />
                    <Button variant="danger" onClick={() => set("hero", "imageUrl")("")}>
                      <Trash2 className="size-4" aria-hidden /> Remove
                    </Button>
                  </div>
                ) : (
                  <Button variant="soft" onClick={() => fileRef.current?.click()} loading={uploading}>
                    <ImagePlus className="size-4" aria-hidden /> Upload photo
                  </Button>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => uploadHero(e.target.files?.[0])} aria-label="Upload front page photo" />
              </div>
            </div>
          </Card>
        )}

        {tab === "banners" && (
          <>
            <Card title="Announcement bar" description="Thin strip at the very top of the shop.">
              <div className="space-y-4">
                <Toggle label="Show announcement" checked={draft.announcement.enabled} onChange={set("announcement", "enabled")} />
                <LocalizedInput label="Text" value={draft.announcement.text} onChange={set("announcement", "text")} />
              </div>
            </Card>
            <Card title="Promise banner" description="Big line under the front page.">
              <div className="space-y-4">
                <Toggle label="Show promise" checked={draft.promise.enabled} onChange={set("promise", "enabled")} />
                <LocalizedInput label="Text" value={draft.promise.title} onChange={set("promise", "title")} />
              </div>
            </Card>
            <Card title="Language welcome" description="On a customer's first visit, ask which language to show.">
              <div className="space-y-4">
                <Toggle label="Ask for language on first visit" checked={draft.welcome.enabled} onChange={set("welcome", "enabled")} />
                <LocalizedInput label="Welcome message" value={draft.welcome.messages} onChange={set("welcome", "messages")} hint="Each language shows its own message on its button." />
              </div>
            </Card>
          </>
        )}
      </div>

      {/* save bar */}
      <div className={`fixed inset-x-0 bottom-16 z-30 px-4 transition sm:bottom-6 ${dirty ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}>
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-white shadow-lift">
          <p className="text-sm font-bold">{hasErrors ? "Fix the highlighted fields" : "Unsaved changes"}</p>
          <div className="flex gap-2">
            <button onClick={() => setDraft(settings)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold text-white/80 hover:text-white">
              <RotateCcw className="size-4" aria-hidden /> Undo
            </button>
            <Button onClick={save} loading={saving} disabled={hasErrors}>
              Save
            </Button>
          </div>
        </div>
      </div>

      <p className="mt-10 text-center text-xs text-muted">
        <button
          className="underline hover:text-ink"
          onClick={() => {
            setDraft(DEFAULT_SETTINGS);
            toast.info("Defaults loaded. Press Save to keep them.");
          }}
        >
          Load the original defaults
        </button>
      </p>
    </div>
  );
}
