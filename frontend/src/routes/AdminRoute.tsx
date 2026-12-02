import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { routePaths } from "../app/routePaths";
import { ROLE_ADMIN } from "../lib/constants";
import { LoadingState } from "../components/feedback/LoadingState";

export function AdminRoute() {
  const { user, token, loading } = useAuth();

  if (loading) {
    return <LoadingState label="Loading session..." />;
  }
  if (!token) {
    return <Navigate to={routePaths.datasets} replace />;
  }
  if (user?.role !== ROLE_ADMIN) {
    return <Navigate to={routePaths.account} replace />;
  }
  return <Outlet />;
}