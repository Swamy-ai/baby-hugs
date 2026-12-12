import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";
import { ExternalLink, Gift, LogOut, Package, Settings, ShieldAlert } from "lucide-react";
import { toast } from "react-toastify";
import { auth } from "../../firestore";
import { useSettings } from "../../lib/settings";
import { adminListConfigured, isAdminUser } from "../../lib/admin";
import { BrandMark } from "../ui/icons";

const TABS = [
  { to: "/admin/loyalty", label: "Loyalty", icon: Gift },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout() {
  const [user] = useAuthState(auth);
  const { settings } = useSettings();
  const navigate = useNavigate();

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
    `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition ${isActive ? "text-rose-deep" : "text-muted"}`;

  return (
    <div className="min-h-dvh pb-24 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark name={settings.store.name} className="!text-xl" />
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">Admin</span>
          </div>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Admin">
            {TABS.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={tabCls}>
                <Icon className="size-4" aria-hidden /> {label}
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
        <Outlet />
      </main>

      {/* phone tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Admin">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={bottomCls}>
            <Icon className="size-5" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
