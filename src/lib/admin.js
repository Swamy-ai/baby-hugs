/*
 * Who may use the admin panel.
 *
 * Put the owner's login email(s) here AND in firestore.rules (isAdmin()).
 * The list here only controls what the app shows; the Firestore rules are
 * what actually protect the data.
 *
 * While the list is empty, any signed-in account is treated as admin (the
 * old behaviour) and the panel shows a warning.
 */
export const ADMIN_EMAILS = ["admin.babyhugs@gmail.com"];

export function isAdminUser(user) {
  if (!user) return false;
  if (ADMIN_EMAILS.length === 0) return true;
  return ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(String(user.email || "").toLowerCase());
}

export const adminListConfigured = () => ADMIN_EMAILS.length > 0;
