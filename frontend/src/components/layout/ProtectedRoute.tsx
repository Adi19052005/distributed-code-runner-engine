import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // show loader while auth state is resolving
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="animate-spin w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full" />
      </div>
    );
  }

  // redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <Navigate
        to="api/users/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // render protected content
  return <>{children}</>;
}

export default ProtectedRoute;