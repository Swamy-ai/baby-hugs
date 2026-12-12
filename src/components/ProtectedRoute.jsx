import { Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firestore";

const ProtectedRoute = ({ children }) => {
  const [user, loading] = useAuthState(auth);

  if (loading)
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="size-10 animate-spin rounded-full border-4 border-blush border-t-rose" aria-label="Loading" />
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

export default ProtectedRoute;
