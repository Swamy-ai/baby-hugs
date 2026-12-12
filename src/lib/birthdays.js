/*
 * Child birthdays. Stored on the customer as childBirthday: "YYYY-MM-DD".
 * Pure functions: no Firestore here. Dates are local (shop time), not UTC.
 */
import { fillTemplate } from "./site";

export function parseBirthday(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return { y, m: mo, d };
}

export const startOfDay = (date = new Date()) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const toKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** The birthday's date in a given year (29 Feb → 28 Feb in other years). */
export function birthdayIn(b, year) {
  const d = b.m === 2 && b.d === 29 && !isLeap(year) ? 28 : b.d;
  return new Date(year, b.m - 1, d);
}

/** Next birthday on or after `from` (today counts). */
export function nextBirthday(b, from = new Date()) {
  const today = startOfDay(from);
  const thisYear = birthdayIn(b, today.getFullYear());
  return thisYear >= today ? thisYear : birthdayIn(b, today.getFullYear() + 1);
}

export const daysUntil = (b, from = new Date()) => Math.round((nextBirthday(b, from) - startOfDay(from)) / 86400000);

/** Age the child turns on `date`'s birthday (null if the year looks wrong). */
export function turnsOn(b, date) {
  const age = date.getFullYear() - b.y;
  return age >= 0 && age <= 25 ? age : null;
}

/** Age in whole months today. */
function monthsOld(b, today = new Date()) {
  let months = (today.getFullYear() - b.y) * 12 + (today.getMonth() + 1 - b.m);
  if (today.getDate() < b.d) months -= 1;
  return months;
}

/** Matches AGE_GROUPS in loyalty.js. */
export function ageGroupFor(b, today = new Date()) {
  const mo = monthsOld(b, today);
  if (mo < 0) return "";
  if (mo < 6) return "0–6m";
  if (mo < 12) return "6–12m";
  if (mo < 36) return "1–2 yrs";
  if (mo < 72) return "3–5 yrs";
  if (mo < 132) return "6–10 yrs";
  return "";
}

export function ageLabel(b, today = new Date()) {
  const mo = monthsOld(b, today);
  if (mo < 0) return "";
  if (mo < 24) return `${mo} month${mo === 1 ? "" : "s"}`;
  const y = Math.floor(mo / 12);
  return `${y} years`;
}

/** Customers with a valid birthday, with their next birthday worked out. */
export function withBirthdays(customers, today = new Date()) {
  return customers
    .map((c) => {
      const b = parseBirthday(c.childBirthday);
      if (!b) return null;
      const next = nextBirthday(b, today);
      return { ...c, b, next, days: daysUntil(b, today), turns: turnsOn(b, next) };
    })
    .filter(Boolean)
    .sort((a, z) => a.days - z.days);
}

/** Has this year's wish been sent? */
export const wishedThisYear = (c) => c.birthdayWishedYear === c.next.getFullYear();

export function birthdayMessage(template, { parent, child, turns, store }) {
  return fillTemplate(template, {
    parent: parent || "",
    child: child || "your little one",
    age: turns ?? "",
    store,
  })
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}
