import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { onSnapshot } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";
import { Cake, ExternalLink, Gift, LogOut, Package, Settings, ShieldAlert } from "lucide-react";
import { toast } from "react-toastify";
import { auth } from "../../firestore";
import { useSettings } from "../../lib/settings";
import { adminListConfigured, isAdminUser } from "../../lib/admin";
import { customersCol } from "../../lib/loyaltyData";
import { wishedThisYear, withBirthdays } from "../../lib/birthdays";
import { BrandMark } from "../ui/icons";

const TABS = [
  { to: "/admin/loyalty", label: "Loyalty", icon: Gift },
  { to: "/admin/birthdays", label: "Birthdays", icon: Cake, badge: "birthdays" },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

// Dev only: /__admin-preview/...?mock shows sample customers (nothing is read or saved).
const MOCK = import.meta.env.DEV && window.location.pathname.startsWith("/__admin-preview") && new URLSearchParams(window.location.search).has("mock");
function mockCustomers() {
  const d = (offsetDays, years) => {
    const x = new Date();
    x.setDate(x.getDate() + offsetDays);
    x.setFullYear(x.getFullYear() - years);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  };
  return [
    ["Lakshmi", "9876543210", "Anvi", d(0, 3), 3],
    ["Ravi Kumar", "9123456780", "Charan", d(0, 1), 1],
    ["Sravani", "9988776655", "Ishaan", d(1, 5), 2],
    ["Priya", "9000011111", "Diya", d(9, 2), 0],
    ["Kiran", "9555512345", "Aarav", d(23, 7), 1],
    ["Meena", "9444409876", "", "", 0],
  ].map(([name, phone, childName, childBirthday, stamps], i) => ({ id: `mock${i}`, name, phone, childName, childBirthday, stamps, visits: stamps, totalSpent: stamps * 1200 }));
}

export default function AdminLayout() {
  const [user] = useAuthState(auth);
  const { settings } = useSettings();
  const navigate = useNavigate();
  const allowed = !user || isAdminUser(user);

  // One live customer list for all admin pages (Loyalty, Birthdays).
  const [customers, setCustomers] = useState({ list: [], loading: true, error: false });
  useEffect(() => {
    if (!allowed) return;
    if (MOCK) {
      setCustomers({ list: mockCustomers(), loading: false, error: false });
      return;
    }
    return onSnapshot(
      customersCol(),
      (snap) => setCustomers({ list: snap.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false, error: false }),
      (err) => {
        console.error(err);
        setCustomers({ list: [], loading: false, error: true });
      }
    );
  }, [allowed]);

  // Birthdays today that still need a wish → badge on the tab.
  const birthdaysToday = useMemo(() => withBirthdays(customers.list).filter((c) => c.days === 0 && !wishedThisYear(c)).length, [customers.list]);
  const badges = { birthdays: birthdaysToday };

  const logout = async () => {
    await signOut(auth);
    toast.success("Signed out");
    navigate("/");
  };

  if (user && !isAdminUser(user)) {
    return (
      <div className="grid min-h-dvh place-items-center p-6">
        <div className="max-w-sm rounded-3xl bg-white p-8 text-center shadow-soft">
          <ShieldAlert className="mx-auto size-10 text-rose-deep" aria-hidden />
          <h1 className="mt-4 font-display text-2xl font-semibold">No admin access</h1>
          <p className="mt-2 text-sm text-muted">{user.email} is signed in but isn't an admin of this store.</p>
          <button onClick={logout} className="mt-6 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const tabCls = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${isActive ? "bg-ink text-white" : "text-ink/70 hover:bg-white hover:text-ink"}`;
  const bottomCls = ({ isActive }) =>
    `flex min-w-0 flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition ${isActive ? "text-rose-deep" : "text-muted"}`;

  return (
    <div className="min-h-dvh pb-24 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark name={settings.store.name} className="!text-xl" />
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">Admin</span>
          </div>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Admin">
            {TABS.map(({ to, label, icon: Icon, badge }) => (
              <NavLink key={to} to={to} className={tabCls}>
                <Icon className="size-4" aria-hidden /> {label}
                {badges[badge] > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-rose-deep px-1.5 text-[11px] text-white">{badges[badge]}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <a href="/" target="_blank" rel="noopener noreferrer" className="grid size-10 place-items-center rounded-full text-muted hover:bg-white hover:text-ink" title="View shop" aria-label="View shop">
              <ExternalLink className="size-5" />
            </a>
            <button onClick={logout} className="grid size-10 place-items-center rounded-full text-muted hover:bg-white hover:text-ink" title="Sign out" aria-label="Sign out">
              <LogOut className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {!adminListConfigured() && (
        <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
          <p className="flex items-start gap-2 rounded-2xl bg-butter px-4 py-3 text-sm text-ink">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <b>Setup needed:</b> add the owner's email to <code>src/lib/admin.js</code> and <code>firestore.rules</code>, then publish the rules in the Firebase console. Until then any signed-in account can open this panel.
            </span>
          </p>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <Outlet context={{ customers }} />
      </main>

      {/* phone tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Admin">
        {TABS.map(({ to, label, icon: Icon, badge }) => (
          <NavLink key={to} to={to} className={bottomCls}>
            <span className="relative">
              <Icon className="size-5" aria-hidden />
              {badges[badge] > 0 && (
                <span className="absolute -right-2.5 -top-1.5 grid min-w-4 place-items-center rounded-full bg-rose-deep px-1 text-[10px] leading-4 text-white" aria-label={`${badges[badge]} today`}>
                  {badges[badge]}
                </span>
              )}
            </span>
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
