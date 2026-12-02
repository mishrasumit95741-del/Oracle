import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { routePaths } from "../app/routePaths";
import { LoadingState } from "../components/feedback/LoadingState";

export function ProtectedRoute() {
  const { token, loading } = useAuth();

  if (loading) {
    return <LoadingState label="Loading session..." />;
  }
  if (!token) {
    return <Navigate to={routePaths.datasets} replace />;
  }
  return <Outlet />;
}