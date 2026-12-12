/*
 * Loyalty rules, in one place. Pure functions: no Firestore here.
 *
 *  - A bill of at least `minBill` earns 1 stamp.
 *  - When a customer has `stampsRequired` stamps, the reward is ready.
 *  - Redeeming gives rewardPercent% off the bill (capped at rewardCap when
 *    rewardCap > 0) and resets the card to 0 stamps.
 *  - If redeemBillEarnsStamp is on, the redeeming bill can also earn the
 *    first stamp of the new card.
 */

export function rules(loyalty) {
  return {
    minBill: Math.max(0, Number(loyalty.minBill) || 0),
    stampsRequired: Math.max(1, Math.round(Number(loyalty.stampsRequired) || 1)),
    rewardPercent: Math.min(100, Math.max(0, Number(loyalty.rewardPercent) || 0)),
    rewardCap: Math.max(0, Number(loyalty.rewardCap) || 0),
    redeemBillEarnsStamp: Boolean(loyalty.redeemBillEarnsStamp),
  };
}

export const rewardReady = (stamps, r) => stamps >= r.stampsRequired;

export function rewardDiscount(amount, r) {
  const raw = Math.round((amount * r.rewardPercent) / 100);
  return r.rewardCap > 0 ? Math.min(raw, r.rewardCap) : raw;
}

/** What happens if this bill is recorded now. */
export function computeBill({ stamps, amount, applyReward, r }) {
  const amt = Math.max(0, Number(amount) || 0);
  const redeem = Boolean(applyReward) && rewardReady(stamps, r);
  const discount = redeem ? rewardDiscount(amt, r) : 0;
  const qualifies = amt >= r.minBill && amt > 0;
  let earned = 0;
  let after = stamps;
  if (redeem) {
    after = 0;
    if (qualifies && r.redeemBillEarnsStamp) earned = 1;
  } else if (qualifies && stamps < r.stampsRequired) {
    earned = 1;
  }
  after = Math.min(r.stampsRequired, after + earned);
  return { amount: amt, discount, payable: Math.max(0, amt - discount), earned, redeemed: redeem, stampsAfter: after, qualifies };
}

/** 10-digit Indian mobile from whatever was typed (+91, spaces, leading 0). */
export function normalizePhone(input) {
  let d = String(input || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

export const isValidPhone = (p) => /^[6-9]\d{9}$/.test(p);

export const firstName = (name) => String(name || "").trim().split(/\s+/)[0] || "";

export const AGE_GROUPS = ["0–6m", "6–12m", "1–2 yrs", "3–5 yrs", "6–10 yrs"];

export function newCardToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
