import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import Dialog from "../ui/Dialog";
import { LANGS } from "../../lib/strings";

export function Button({ variant = "primary", loading, className = "", children, ...props }) {
  const styles = {
    primary: "bg-rose-deep text-white hover:bg-[#b52a5f] disabled:bg-rose-deep/50",
    dark: "bg-ink text-white hover:bg-ink/90 disabled:bg-ink/50",
    soft: "bg-white text-ink border-2 border-line hover:border-rose/40 disabled:text-muted",
    danger: "bg-white text-rose-deep border-2 border-rose/30 hover:bg-blush disabled:opacity-50",
    ghost: "text-ink hover:bg-white disabled:text-muted",
  };
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function Field({ label, hint, error, children, id: given }) {
  const auto = useId();
  const id = given || auto;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-bold text-ink">
          {label}
        </label>
      )}
      {typeof children === "function" ? children(id) : children}
      {error ? <p className="text-xs font-semibold text-rose-deep">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

const inputCls =
  "w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-base text-ink placeholder:text-muted/60 transition focus:border-rose/50 focus:outline-none disabled:bg-shell";

export function Input({ label, hint, error, className = "", ...props }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id) => <input id={id} className={`${inputCls} ${className}`} aria-invalid={Boolean(error) || undefined} {...props} />}
    </Field>
  );
}

export function Textarea({ label, hint, error, className = "", ...props }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id) => <textarea id={id} className={`${inputCls} min-h-24 ${className}`} {...props} />}
    </Field>
  );
}

export function Toggle({ label, hint, checked, onChange }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl bg-white p-4">
      <div>
        <label htmlFor={id} className="block text-sm font-bold">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      </div>
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-rose-deep" : "bg-line"}`}
      >
        <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
      </button>
    </div>
  );
}

export function Card({ title, description, children, actions, className = "" }) {
  return (
    <section className={`rounded-3xl bg-white/70 p-5 shadow-soft sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-xl font-semibold">{title}</h2>}
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function ConfirmDialog({ open, title, body, confirmLabel = "Delete", onConfirm, onClose, loading }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="soft" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{body}</p>
    </Dialog>
  );
}

/** Edit one text in English, Telugu and Hindi. value: string | {en,te,hi} */
export function LocalizedInput({ label, hint, value, onChange, multiline = false, list = false }) {
  const [tab, setTab] = useState("en");
  const obj = typeof value === "string" || Array.isArray(value) ? { en: value } : value || {};
  const current = obj[tab] ?? (list ? [] : "");
  const set = (v) => onChange({ ...obj, [tab]: v });

  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <div>
          <div className="mb-2 flex gap-1" role="tablist" aria-label={`${label} language`}>
            {LANGS.map((l) => {
              const filled = list ? (obj[l.code] || []).length > 0 : String(obj[l.code] || "").trim() !== "";
              return (
                <button
                  key={l.code}
                  role="tab"
                  type="button"
                  aria-selected={tab === l.code}
                  onClick={() => setTab(l.code)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${tab === l.code ? "bg-ink text-white" : "bg-white text-muted hover:text-ink"}`}
                >
                  {l.native}
                  {!filled && l.code !== "en" && <span className="ml-1 text-rose">•</span>}
                </button>
              );
            })}
          </div>
          {list ? (
            <textarea
              id={id}
              lang={tab}
              className={`${inputCls} min-h-28`}
              value={(current || []).join("\n")}
              onChange={(e) => set(e.target.value.split("\n"))}
              placeholder={tab === "en" ? "One per line" : "Empty = use English"}
            />
          ) : multiline ? (
            <textarea id={id} lang={tab} className={`${inputCls} min-h-24`} value={current} onChange={(e) => set(e.target.value)} placeholder={tab === "en" ? "" : "Empty = use English"} />
          ) : (
            <input id={id} lang={tab} className={inputCls} value={current} onChange={(e) => set(e.target.value)} placeholder={tab === "en" ? "" : "Empty = use English"} />
          )}
        </div>
      )}
    </Field>
  );
}

export function EmptyState({ icon: Icon, title, body, action }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-line bg-white/50 px-6 py-12 text-center">
      {Icon && (
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-blush text-rose-deep">
          <Icon className="size-6" aria-hidden />
        </span>
      )}
      <p className="mt-4 font-display text-xl font-semibold">{title}</p>
      {body && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
