import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";
import { toast } from "react-toastify";
import { auth } from "../firestore";
import { useSettings } from "../lib/settings";
import { BrandMark } from "../components/ui/icons";
import { Button, Input } from "../components/admin/ui";

const MESSAGES = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "Wrong email or password.",
  "auth/invalid-email": "That doesn't look like an email address.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
  "auth/network-request-failed": "No internet connection.",
};

export default function Login() {
  const { settings } = useSettings();
  const [user, loading] = useAuthState(auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (!loading && user) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(MESSAGES[err.code] || "Couldn't sign in. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!email.trim()) return setError("Type your email first, then press “Forgot password”.");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      toast.success("If that email has an account, a reset link is on its way.");
    } catch (err) {
      setError(MESSAGES[err.code] || "Couldn't send the reset email.");
    }
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-[radial-gradient(circle_at_20%_10%,#ffdbe8_0,transparent_45%),radial-gradient(circle_at_90%_90%,#fff1c2_0,transparent_40%)] px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> Back to shop
        </Link>
        <form onSubmit={submit} className="rounded-[2rem] bg-white p-7 shadow-lift sm:p-8" noValidate>
          <BrandMark name={settings.store.name} />
          <h1 className="mt-6 flex items-center gap-2 font-display text-2xl font-semibold">
            <Lock className="size-5 text-rose-deep" aria-hidden /> Owner sign in
          </h1>
          <p className="mt-1 text-sm text-muted">Manage products, loyalty cards and the shop.</p>

          <div className="mt-6 space-y-4">
            <Input label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            <div className="relative">
              <Input label="Password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className="pr-12" />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute bottom-1.5 right-1.5 grid size-10 place-items-center rounded-xl text-muted hover:text-ink"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-blush px-4 py-3 text-sm font-semibold text-rose-deep">
              {error}
            </p>
          )}

          <Button type="submit" className="mt-6 w-full" loading={busy} disabled={!email || !password}>
            Sign in
          </Button>
          <button type="button" onClick={reset} className="mt-3 w-full text-center text-sm font-bold text-muted hover:text-ink">
            Forgot password?
          </button>
        </form>
      </div>
    </div>
  );
}
