/*
 * Shared by the card preview functions (Vercel).
 * Reads loyaltyCards/{token} through the Firestore REST API. Firestore rules
 * allow anyone to `get` one card by its exact token, so no login is needed.
 * The card holds only a first name and stamp counts.
 */
const PROJECT = "store-a3ba6";

export const TOKEN_RE = /^[a-f0-9]{32}$/;

export async function readCard(token) {
  if (!TOKEN_RE.test(token || "")) return null;
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/loyaltyCards/${token}`);
  if (!res.ok) return null;
  const { fields = {} } = await res.json();
  const val = (f) => (f ? (f.stringValue ?? Number(f.integerValue ?? f.doubleValue ?? 0)) : undefined);
  return {
    firstName: String(val(fields.firstName) || ""),
    stamps: Number(val(fields.stamps) || 0),
    required: Math.max(1, Number(val(fields.required) || 3)),
    rewardPercent: Number(val(fields.rewardPercent) || 0),
    rewardCap: Number(val(fields.rewardCap) || 0),
    minBill: Number(val(fields.minBill) || 0),
    storeName: String(val(fields.storeName) || "BabyHugs"),
  };
}

export const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export const titleCase = (s) => String(s || "").replace(/^\p{L}/u, (c) => c.toUpperCase());

export function describe(card) {
  const left = Math.max(0, card.required - card.stamps);
  const title = `${titleCase(card.firstName)}'s ${card.storeName} stamp card`;
  const status =
    left === 0
      ? `Reward ready: ${card.rewardPercent}% off your next purchase!`
      : `${card.stamps} of ${card.required} stamps · ${left} more for ${card.rewardPercent}% off`;
  return { title, status, left };
}
