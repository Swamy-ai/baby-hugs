import { Suspense, lazy } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import ProtectedRoute from "./components/ProtectedRoute";

// Loaded on demand so the storefront doesn't download admin code.
const Login = lazy(() => import("./pages/Login"));
const CardPage = lazy(() => import("./pages/CardPage"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const LoyaltyAdmin = lazy(() => import("./pages/admin/LoyaltyAdmin"));
const ProductsAdmin = lazy(() => import("./pages/admin/ProductsAdmin"));
const BirthdaysAdmin = lazy(() => import("./pages/admin/BirthdaysAdmin"));
const SettingsAdmin = lazy(() => import("./pages/admin/SettingsAdmin"));

function PageFallback() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="size-10 animate-spin rounded-full border-4 border-blush border-t-rose" aria-label="Loading" />
    </div>
  );
}

const adminPages = (
  <>
    <Route index element={<Navigate to="loyalty" replace />} />
    <Route path="loyalty" element={<LoyaltyAdmin />} />
    <Route path="birthdays" element={<BirthdaysAdmin />} />
    <Route path="products" element={<ProductsAdmin />} />
    <Route path="settings" element={<SettingsAdmin />} />
  </>
);

function App() {
  return (
    <Router>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/card/:token" element={<CardPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            {adminPages}
          </Route>
          {/* Dev only: look at the admin screens without signing in. Reads live data; don't save here. */}
          {import.meta.env.DEV && (
            <Route path="/__admin-preview" element={<AdminLayout />}>
              {adminPages}
            </Route>
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
