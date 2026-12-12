/*
 * Firestore access for the loyalty program (admin only).
 *
 *  customers/{id}                 private: name, phone, child, stamps…
 *  customers/{id}/visits/{id}     bill history
 *  loyaltyCards/{token}           public by exact token only: first name +
 *                                 stamp count, for the customer's card link
 */
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  runTransaction,
  updateDoc,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firestore";
import { computeBill, firstName, newCardToken, normalizePhone } from "./loyalty";

export const customersCol = () => collection(db, "customers");
export const customerDoc = (id) => doc(db, "customers", id);
export const visitsCol = (id) => collection(db, "customers", id, "visits");
const cardDoc = (token) => doc(db, "loyaltyCards", token);

function publicCard(c, r, storeName) {
  return {
    firstName: firstName(c.name),
    stamps: c.stamps || 0,
    required: r.stampsRequired,
    rewardPercent: r.rewardPercent,
    rewardCap: r.rewardCap,
    minBill: r.minBill,
    storeName,
    updatedAt: serverTimestamp(),
  };
}

export async function findByPhone(phone) {
  const snap = await getDocs(query(customersCol(), where("phone", "==", phone), limit(1)));
  return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
}

export async function createCustomer(form, r, storeName) {
  const phone = normalizePhone(form.phone);
  const existing = await findByPhone(phone);
  if (existing) {
    const err = new Error(`${existing.name} already has this phone number`);
    err.existing = existing;
    throw err;
  }
  const ref = doc(customersCol());
  const token = newCardToken();
  const data = {
    name: form.name.trim(),
    phone,
    childName: (form.childName || "").trim(),
    ageGroup: form.ageGroup || "",
    childBirthday: /^\d{4}-\d{2}-\d{2}$/.test(form.childBirthday || "") ? form.childBirthday : "",
    notes: (form.notes || "").trim(),
    stamps: 0,
    visits: 0,
    totalSpent: 0,
    lastVisit: null,
    lastBill: null,
    cardToken: token,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const batch = writeBatch(db);
  batch.set(ref, data);
  batch.set(cardDoc(token), publicCard(data, r, storeName));
  await batch.commit();
  return { id: ref.id, ...data };
}

export async function updateCustomer(id, current, form, r, storeName) {
  const phone = normalizePhone(form.phone);
  if (phone !== current.phone) {
    const existing = await findByPhone(phone);
    if (existing && existing.id !== id) throw new Error(`${existing.name} already has this phone number`);
  }
  const patch = {
    name: form.name.trim(),
    phone,
    childName: (form.childName || "").trim(),
    ageGroup: form.ageGroup || "",
    childBirthday: /^\d{4}-\d{2}-\d{2}$/.test(form.childBirthday || "") ? form.childBirthday : "",
    notes: (form.notes || "").trim(),
    updatedAt: serverTimestamp(),
  };
  const batch = writeBatch(db);
  batch.update(customerDoc(id), patch);
  if (current.cardToken) batch.set(cardDoc(current.cardToken), publicCard({ ...current, ...patch }, r, storeName));
  await batch.commit();
}

export async function deleteCustomer(c) {
  const visits = await getDocs(visitsCol(c.id));
  const batch = writeBatch(db);
  visits.forEach((v) => batch.delete(v.ref));
  if (c.cardToken) batch.delete(cardDoc(c.cardToken));
  batch.delete(customerDoc(c.id));
  await batch.commit();
}

/** Record a bill atomically: recompute from the latest stamp count. */
export async function recordBill(id, { amount, applyReward, date }, r, storeName) {
  return runTransaction(db, async (tx) => {
    const ref = customerDoc(id);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("Customer not found");
    const c = snap.data();
    const res = computeBill({ stamps: c.stamps || 0, amount, applyReward, r });
    const when = date ? new Date(`${date}T12:00:00`) : new Date();
    const visitRef = doc(visitsCol(id));
    tx.set(visitRef, {
      date: when,
      amount: res.amount,
      discount: res.discount,
      payable: res.payable,
      stampEarned: res.earned,
      redeemed: res.redeemed,
      stampsBefore: c.stamps || 0,
      stampsAfter: res.stampsAfter,
      createdAt: serverTimestamp(),
    });
    const patch = {
      stamps: res.stampsAfter,
      visits: (c.visits || 0) + 1,
      totalSpent: (c.totalSpent || 0) + res.payable,
      lastVisit: when,
      lastBill: res.amount,
      updatedAt: serverTimestamp(),
    };
    tx.update(ref, patch);
    if (c.cardToken) tx.set(cardDoc(c.cardToken), publicCard({ ...c, ...patch }, r, storeName));
    return res;
  });
}

/** Manual correction: add or remove stamps (logged as a visit with no bill). */
export async function adjustStamps(id, delta, r, storeName) {
  return runTransaction(db, async (tx) => {
    const ref = customerDoc(id);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("Customer not found");
    const c = snap.data();
    const after = Math.max(0, Math.min(r.stampsRequired, (c.stamps || 0) + delta));
    if (after === (c.stamps || 0)) return after;
    tx.set(doc(visitsCol(id)), {
      date: new Date(),
      amount: 0,
      discount: 0,
      payable: 0,
      stampEarned: after - (c.stamps || 0),
      redeemed: false,
      manual: true,
      stampsBefore: c.stamps || 0,
      stampsAfter: after,
      createdAt: serverTimestamp(),
    });
    tx.update(ref, { stamps: after, updatedAt: serverTimestamp() });
    if (c.cardToken) tx.set(cardDoc(c.cardToken), publicCard({ ...c, stamps: after }, r, storeName));
    return after;
  });
}

/** Give a customer a card link (for customers created before links existed). */
export async function ensureCardToken(c, r, storeName) {
  if (c.cardToken) return c.cardToken;
  const token = newCardToken();
  const batch = writeBatch(db);
  batch.update(customerDoc(c.id), { cardToken: token, updatedAt: serverTimestamp() });
  batch.set(cardDoc(token), publicCard(c, r, storeName));
  await batch.commit();
  return token;
}

/** Remember that this year's birthday wish was sent (shows a tick in Birthdays). */
export function markBirthdayWished(id, year) {
  return updateDoc(customerDoc(id), { birthdayWishedYear: year, birthdayWishedAt: serverTimestamp() });
}
