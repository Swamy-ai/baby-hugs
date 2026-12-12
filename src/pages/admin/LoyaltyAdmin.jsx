import { useEffect, useMemo, useState } from "react";
import { limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { Download, Gift, Image as ImageIcon, Minus, Pencil, Phone, Plus, Receipt, Search, Send, ShieldAlert, Trash2, UserPlus, Users } from "lucide-react";
import { toast } from "react-toastify";
import { useSettings } from "../../lib/settings";
import { STRINGS } from "../../lib/strings";
import { fillTemplate, formatINR, localize, whatsappLink } from "../../lib/site";

// Admin screens are English; StampCard needs a t() for its labels.
const tEn = (key, vars) => fillTemplate(STRINGS.en[key] ?? key, vars || {});
import { AGE_GROUPS, computeBill, firstName, isValidPhone, normalizePhone, rewardReady, rules } from "../../lib/loyalty";
import { adjustStamps, createCustomer, customersCol, deleteCustomer, ensureCardToken, recordBill, updateCustomer, visitsCol } from "../../lib/loyaltyData";
import { drawCardImage } from "../../lib/cardImage";
import Dialog from "../../components/ui/Dialog";
import StampCard from "../../components/site/StampCard";
import { Button, ConfirmDialog, EmptyState, Input, Textarea, Toggle } from "../../components/admin/ui";

const toDate = (v) => (v?.toDate ? v.toDate() : v instanceof Date ? v : null);
const fmtDate = (v) => {
  const d = toDate(v);
  return d ? d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
};
const today = () => {
  const d = new Date(); // local date, not UTC
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/* ───────────────────────── add / edit form ───────────────────────── */

const EMPTY = { name: "", phone: "", childName: "", ageGroup: "", notes: "" };

function CustomerForm({ open, initial, onClose, onSaved, r, storeName, presetPhone }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const editing = Boolean(initial?.id);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(initial ? { ...EMPTY, ...initial } : { ...EMPTY, phone: presetPhone || "" });
  }, [open, initial, presetPhone]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    const e = {};
    if (!form.name.trim()) e.name = "Enter the parent's name";
    if (!isValidPhone(normalizePhone(form.phone))) e.phone = "Enter a 10-digit mobile number";
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      if (editing) {
        await updateCustomer(initial.id, initial, form, r, storeName);
        toast.success("Customer updated");
        onSaved?.({ ...initial, ...form, phone: normalizePhone(form.phone) });
      } else {
        const c = await createCustomer(form, r, storeName);
        toast.success(`${c.name} added`);
        onSaved?.(c);
      }
      onClose();
    } catch (err) {
      if (err.existing) setErrors({ phone: err.message });
      else toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editing ? "Edit customer" : "New customer"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="soft" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {editing ? "Save changes" : "Add customer"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Input label="Parent's name" value={form.name} onChange={set("name")} error={errors.name} placeholder="e.g. Lakshmi" autoFocus />
        <Input label="Mobile number" type="tel" inputMode="numeric" value={form.phone} onChange={set("phone")} error={errors.phone} placeholder="98765 43210" hint="Used to find the customer and to send the card on WhatsApp." />
        <Input label="Child's name (optional)" value={form.childName} onChange={set("childName")} />
        <div>
          <p className="mb-1.5 text-sm font-bold">Child's age group (optional)</p>
          <div className="flex flex-wrap gap-1.5">
            {AGE_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={form.ageGroup === g}
                onClick={() => setForm((f) => ({ ...f, ageGroup: f.ageGroup === g ? "" : g }))}
                className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${form.ageGroup === g ? "bg-ink text-white" : "border-2 border-line bg-white text-muted hover:text-ink"}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <Textarea label="Notes (optional)" value={form.notes} onChange={set("notes")} placeholder="Sizes, preferences…" />
      </div>
    </Dialog>
  );
}

/* ───────────────────────── customer detail ───────────────────────── */

function VisitHistory({ id }) {
  const [visits, setVisits] = useState(null);
  useEffect(
    () =>
      onSnapshot(
        query(visitsCol(id), orderBy("date", "desc"), limit(20)),
        (snap) => setVisits(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => setVisits([])
      ),
    [id]
  );
  if (!visits) return <div className="skeleton h-16 rounded-2xl" />;
  if (!visits.length) return <p className="rounded-2xl bg-white p-4 text-sm text-muted">No bills recorded yet.</p>;
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white">
      {visits.map((v) => (
        <li key={v.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
          <div>
            <p className="font-bold">{v.manual ? "Stamp correction" : formatINR(v.amount)}</p>
            <p className="text-xs text-muted">
              {fmtDate(v.date)}
              {v.discount > 0 && ` · ${formatINR(v.discount)} off · paid ${formatINR(v.payable)}`}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${v.redeemed ? "bg-rose-deep text-white" : v.stampEarned > 0 ? "bg-blush text-rose-deep" : v.stampEarned < 0 ? "bg-shell text-muted" : "bg-cream text-muted"}`}
          >
            {v.redeemed ? "Reward used" : v.stampEarned > 0 ? `+${v.stampEarned} stamp` : v.stampEarned < 0 ? `${v.stampEarned} stamp` : "No stamp"}
          </span>
        </li>
      ))}
    </ul>
  );
}

function BillCalculator({ customer, r, loyalty, storeName }) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [applyReward, setApplyReward] = useState(true);
  const [saving, setSaving] = useState(false);
  const stamps = customer.stamps || 0;
  const ready = rewardReady(stamps, r);
  const res = computeBill({ stamps, amount, applyReward: ready && applyReward, r });
  const valid = res.amount > 0;

  const save = async () => {
    setSaving(true);
    try {
      const out = await recordBill(customer.id, { amount: res.amount, applyReward: ready && applyReward, date }, r, storeName);
      toast.success(out.redeemed ? `Reward applied · collect ${formatINR(out.payable)}` : out.earned ? "Bill saved · +1 stamp" : "Bill saved");
      setAmount("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white p-4 sm:p-5">
      <p className="flex items-center gap-2 font-display text-lg font-semibold">
        <Receipt className="size-5 text-rose-deep" aria-hidden /> Record a bill
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
        <Input label="Bill amount (₹)" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))} placeholder={`e.g. ${r.minBill}`} />
        <Input label="Date" type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
      </div>
      {ready && (
        <div className="mt-3">
          <Toggle label={`Use reward: ${r.rewardPercent}% off${r.rewardCap ? ` (up to ${formatINR(r.rewardCap)})` : ""}`} hint="The card is full. Turn off to save the reward for later." checked={applyReward} onChange={setApplyReward} />
        </div>
      )}
      {valid && (
        <dl className="mt-3 space-y-1 rounded-2xl bg-cream p-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Bill</dt>
            <dd>{formatINR(res.amount)}</dd>
          </div>
          {res.discount > 0 && (
            <div className="flex justify-between text-rose-deep">
              <dt>Reward discount</dt>
              <dd>−{formatINR(res.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-line pt-1 font-display text-lg font-semibold">
            <dt>Customer pays</dt>
            <dd>{formatINR(res.payable)}</dd>
          </div>
          <p className="pt-1 text-xs text-muted">
            {res.redeemed
              ? `Card resets to ${res.stampsAfter} stamp${res.stampsAfter === 1 ? "" : "s"}.`
              : res.earned
                ? `Earns 1 stamp: ${stamps} → ${res.stampsAfter} of ${r.stampsRequired}.`
                : !res.qualifies
                  ? `No stamp: bills of ${formatINR(r.minBill)} or more earn a stamp.`
                  : "No stamp: the card is already full."}
          </p>
        </dl>
      )}
      <Button className="mt-4 w-full" onClick={save} loading={saving} disabled={!valid || !loyalty.enabled}>
        Save bill
      </Button>
      {!loyalty.enabled && <p className="mt-2 text-center text-xs text-muted">The loyalty program is turned off in Settings.</p>}
    </div>
  );
}

function CustomerSheet({ customer, onClose, onEdit, onDelete, r, loyalty, storeName, siteUrl }) {
  const [busy, setBusy] = useState(false);
  if (!customer) return null;
  const stamps = customer.stamps || 0;

  const adjust = async (d) => {
    setBusy(true);
    try {
      await adjustStamps(customer.id, d, r, storeName);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Where card links point. Never send a localhost link to a customer.
  const isLocal = /^(localhost|127\.|192\.168\.|10\.)/.test(window.location.hostname);
  const base = (siteUrl || "").trim().replace(/\/+$/, "") || (isLocal ? "" : window.location.origin);

  const message = async () => {
    const token = await ensureCardToken(customer, r, storeName);
    const left = Math.max(0, r.stampsRequired - stamps);
    const status = left === 0 ? `Your reward is ready: ${r.rewardPercent}% off your next purchase!` : `You have ${stamps} of ${r.stampsRequired} stamps. ${left} more for ${r.rewardPercent}% off.`;
    return `Hi ${customer.name}! ${status}` + (base ? `\nSee your ${storeName} stamp card: ${base}/card/${token}` : "");
  };

  const sendMessage = async () => {
    try {
      const text = await message();
      if (!base) toast.info("No link added: set the website address in Settings → Store.");
      window.open(whatsappLink(`91${customer.phone}`, text), "_blank", "noopener");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const shareImage = async () => {
    setBusy(true);
    try {
      const [text, blob] = await Promise.all([
        message(),
        drawCardImage({
          name: customer.name,
          stamps,
          required: r.stampsRequired,
          rewardPercent: r.rewardPercent,
          rewardCap: r.rewardCap,
          minBill: r.minBill,
          storeName,
          programName: localize(loyalty.programName, "en"),
          formatINR,
        }),
      ]);
      const file = new File([blob], `${storeName}-card-${firstName(customer.name) || "customer"}.png`.replace(/\s+/g, "-"), { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        // Phone: opens the share sheet; pick WhatsApp, then the customer.
        await navigator.share({ files: [file], text });
      } else {
        // Computer: download the image and open the chat to attach it.
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        window.open(whatsappLink(`91${customer.phone}`, text), "_blank", "noopener");
        toast.info("Card image downloaded. Attach it in the WhatsApp chat.");
      }
    } catch (err) {
      if (err.name !== "AbortError") toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} title={customer.name} size="lg">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <a href={`tel:${customer.phone}`} className="inline-flex items-center gap-1 font-bold text-ink">
            <Phone className="size-4" aria-hidden /> {customer.phone}
          </a>
          {customer.childName && <span>Child: {customer.childName}{customer.ageGroup && ` (${customer.ageGroup})`}</span>}
          {!customer.childName && customer.ageGroup && <span>Age: {customer.ageGroup}</span>}
          <span>{customer.visits || 0} visits · {formatINR(customer.totalSpent || 0)} spent</span>
        </div>
        {customer.notes && <p className="rounded-2xl bg-butter/60 px-4 py-3 text-sm">{customer.notes}</p>}

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-4">
            <div className="px-2 pt-3">
              <StampCard n={r.stampsRequired} collected={stamps} rewardPercent={r.rewardPercent} programName={localize(loyalty.programName, "en")} storeName={storeName} reduce t={tEn} title={customer.name} />
            </div>
            <div className="flex items-center justify-center gap-2">
              <Button variant="soft" onClick={() => adjust(-1)} disabled={busy || stamps === 0} aria-label="Remove a stamp" className="px-3">
                <Minus className="size-4" />
              </Button>
              <span className="min-w-28 text-center text-sm font-bold">
                {stamps} of {r.stampsRequired} stamps
              </span>
              <Button variant="soft" onClick={() => adjust(1)} disabled={busy || stamps >= r.stampsRequired} aria-label="Add a stamp" className="px-3">
                <Plus className="size-4" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="dark" onClick={shareImage} loading={busy}>
                <ImageIcon className="size-4" aria-hidden /> Send card image
              </Button>
              <Button variant="soft" onClick={sendMessage}>
                <Send className="size-4" aria-hidden /> Send link
              </Button>
            </div>
          </div>
          <BillCalculator key={customer.id} customer={customer} r={r} loyalty={loyalty} storeName={storeName} />
        </div>

        <div>
          <p className="mb-2 font-display text-lg font-semibold">Bill history</p>
          <VisitHistory id={customer.id} />
        </div>

        <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4">
          <Button variant="danger" onClick={onDelete}>
            <Trash2 className="size-4" aria-hidden /> Delete
          </Button>
          <Button variant="soft" onClick={onEdit}>
            <Pencil className="size-4" aria-hidden /> Edit details
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

/* ───────────────────────── CSV ───────────────────────── */

function exportCsv(customers) {
  const cols = [
    ["Parent", (c) => c.name],
    ["Phone", (c) => c.phone],
    ["Child", (c) => c.childName],
    ["Age group", (c) => c.ageGroup],
    ["Stamps", (c) => c.stamps || 0],
    ["Visits", (c) => c.visits || 0],
    ["Total spent", (c) => c.totalSpent || 0],
    ["Last bill", (c) => c.lastBill ?? ""],
    ["Last visit", (c) => (toDate(c.lastVisit) ? toDate(c.lastVisit).toISOString().slice(0, 10) : "")],
    ["Notes", (c) => c.notes],
  ];
  const esc = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // stop spreadsheet formulas
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [cols.map((c) => c[0]).join(","), ...customers.map((c) => cols.map(([, f]) => esc(f(c))).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `babyhugs-customers-${today()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ───────────────────────── page ───────────────────────── */

export default function LoyaltyAdmin() {
  const { settings } = useSettings();
  const loyalty = settings.loyalty;
  const r = useMemo(() => rules(loyalty), [loyalty]);
  const storeName = localize(settings.store.name, "en") || "BabyHugs";

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState(null); // null | {} new | customer
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        customersCol(),
        (snap) => {
          setCustomers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          setLoadError(false);
          setLoading(false);
        },
        (err) => {
          console.error(err);
          setLoadError(true);
          setLoading(false);
        }
      ),
    []
  );

  const open = customers.find((c) => c.id === openId) || null;
  const readyCount = customers.filter((c) => rewardReady(c.stamps || 0, r)).length;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return customers
      .filter((c) => (filter === "ready" ? rewardReady(c.stamps || 0, r) : filter === "progress" ? !rewardReady(c.stamps || 0, r) : true))
      .filter((c) => !q || (c.name || "").toLowerCase().includes(q) || (c.childName || "").toLowerCase().includes(q) || (digits.length >= 3 && (c.phone || "").includes(digits)))
      .sort((a, b) => (toDate(b.lastVisit || b.createdAt)?.getTime() || 0) - (toDate(a.lastVisit || a.createdAt)?.getTime() || 0));
  }, [customers, search, filter, r]);

  const searchedPhone = normalizePhone(search);
  const canAddFromSearch = isValidPhone(searchedPhone) && visible.length === 0;

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteCustomer(toDelete);
      toast.success(`${toDelete.name} deleted`);
      setToDelete(null);
      setOpenId(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Loyalty cards</h1>
          <p className="mt-1 text-sm text-muted">
            1 stamp per bill of {formatINR(r.minBill)}+ · {r.stampsRequired} stamps = {r.rewardPercent}% off
            {!loyalty.enabled && <span className="ml-2 rounded-full bg-butter px-2 py-0.5 text-xs font-bold text-ink">Program off</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="soft" onClick={() => exportCsv(visible)} disabled={!visible.length}>
            <Download className="size-4" aria-hidden /> <span className="hidden sm:inline">Export CSV</span>
          </Button>
          <Button onClick={() => setForm({})}>
            <UserPlus className="size-4" aria-hidden /> Add customer
          </Button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          ["Customers", customers.length],
          ["Reward ready", readyCount],
          ["Total spent", formatINR(customers.reduce((s, c) => s + (c.totalSpent || 0), 0))],
        ].map(([label, value]) => (
          <div key={label} className="rounded-3xl bg-white p-4 shadow-soft">
            <p className="text-xs font-bold text-muted">{label}</p>
            <p className="mt-1 truncate font-display text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search customers</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by phone or name"
            className="h-12 w-full rounded-full border-2 border-line bg-white pl-11 pr-4 text-base focus:border-rose/50 focus:outline-none"
          />
        </label>
        <div className="flex gap-1.5">
          {[
            ["all", "All"],
            ["ready", `Reward ready${readyCount ? ` (${readyCount})` : ""}`],
            ["progress", "In progress"],
          ].map(([k, label]) => (
            <button key={k} onClick={() => setFilter(k)} className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition ${filter === k ? "bg-ink text-white" : "bg-white text-muted hover:text-ink"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="skeleton h-20 rounded-3xl" />
            ))}
          </div>
        ) : loadError ? (
          <EmptyState icon={ShieldAlert} title="Can't open customer cards" body="Firestore blocked access. Publish firestore.rules with the owner's email in the Firebase console, then sign in with that email." />
        ) : canAddFromSearch ? (
          <EmptyState icon={UserPlus} title="New customer?" body={`No card for ${searchedPhone} yet.`} action={<Button onClick={() => setForm({ phone: searchedPhone, presetOnly: true })}>Add {searchedPhone}</Button>} />
        ) : customers.length === 0 ? (
          <EmptyState icon={Users} title="No customers yet" body="Add a customer at the counter. Their stamps fill up automatically as you record bills." action={<Button onClick={() => setForm({})}>Add customer</Button>} />
        ) : visible.length === 0 ? (
          <EmptyState icon={Search} title="No one matches" body="Try a different name or phone number." />
        ) : (
          <ul className="space-y-2.5">
            {visible.map((c) => {
              const ready = rewardReady(c.stamps || 0, r);
              return (
                <li key={c.id}>
                  <button onClick={() => setOpenId(c.id)} className="flex w-full items-center gap-3 rounded-3xl bg-white p-3 pr-4 text-left shadow-soft transition hover:shadow-lift sm:gap-4">
                    <span className={`grid size-12 shrink-0 place-items-center rounded-2xl font-display text-lg font-semibold ${ready ? "bg-rose-deep text-white" : "bg-blush text-rose-deep"}`}>
                      {ready ? <Gift className="size-5" aria-hidden /> : (c.name || "?").charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{c.name}</span>
                      <span className="block truncate text-xs text-muted">
                        {c.phone}
                        {c.childName && ` · ${c.childName}`}
                        {c.lastVisit && ` · last ${fmtDate(c.lastVisit)}`}
                      </span>
                    </span>
                    <span className="flex shrink-0 gap-1" aria-label={`${c.stamps || 0} of ${r.stampsRequired} stamps`}>
                      {Array.from({ length: Math.min(r.stampsRequired, 10) }, (_, i) => (
                        <span key={i} className={`size-3 rounded-full ${i < (c.stamps || 0) ? "bg-rose" : "bg-line"}`} />
                      ))}
                    </span>
                    {ready && <span className="hidden shrink-0 rounded-full bg-rose-deep px-2.5 py-1 text-xs font-bold text-white sm:inline">Reward ready</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <CustomerForm
        open={form !== null}
        initial={form?.id ? form : null}
        presetPhone={form?.presetOnly ? form.phone : ""}
        onClose={() => setForm(null)}
        onSaved={(c) => {
          setSearch("");
          setOpenId(c.id);
        }}
        r={r}
        storeName={storeName}
      />
      {open && !form && !toDelete && (
        <CustomerSheet
          customer={open}
          onClose={() => setOpenId(null)}
          onEdit={() => setForm(open)}
          onDelete={() => setToDelete(open)}
          r={r}
          loyalty={loyalty}
          storeName={storeName}
          siteUrl={settings.store.siteUrl}
        />
      )}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this customer?"
        body={toDelete ? `${toDelete.name}'s card, stamps and bill history will be deleted. Their card link will stop working. This can't be undone.` : ""}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
        loading={deleting}
      />
    </div>
  );
}
