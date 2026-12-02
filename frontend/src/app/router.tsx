import { Routes, Route, Navigate } from "react-router-dom";
import { routePaths } from "./routePaths";
import { LandingPage } from "../pages/LandingPage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { OverviewDashboardPage } from "../pages/OverviewDashboardPage";
import { AccountSettingsPage } from "../pages/AccountSettingsPage";
import { DatasetWorkspacePage } from "../pages/DatasetWorkspacePage";
import { DatasetDetailPage } from "../pages/DatasetDetailPage";
import { ForecastConfigurationPage } from "../pages/ForecastConfigurationPage";
import { ForecastResultsPage } from "../pages/ForecastResultsPage";
import { RunHistoryPage } from "../pages/RunHistoryPage";
import { ScenarioSimulatorPage } from "../pages/ScenarioSimulatorPage";
import { ScenarioComparisonPage } from "../pages/ScenarioComparisonPage";
import { ReportViewPage } from "../pages/ReportViewPage";
import { AdminUsersPage } from "../pages/AdminUsersPage";
import { AdminJobsPage } from "../pages/AdminJobsPage";
import { AdminAuditLogsPage } from "../pages/AdminAuditLogsPage";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage";
import { ResetPasswordPage } from "../pages/ResetPasswordPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { ProtectedRoute } from "../routes/ProtectedRoute";
import { useAuth } from "../hooks/useAuth";

function GuestRoute() {
  const { token, loading } = useAuth();
  if (loading) {
    return <div className="flex h-screen items-center justify-center text-oracle-muted">Loading session…</div>;
  }
  if (token) {
    return <Navigate to={routePaths.dashboard} replace />;
  }
  return null;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<GuestRoute />}>
        <Route index element={<LandingPage />} />
        <Route path={routePaths.login} element={<LoginPage />} />
        <Route path={routePaths.register} element={<RegisterPage />} />
      </Route>
      <Route path={routePaths.forgotPassword} element={<ForgotPasswordPage />} />
      <Route path={routePaths.resetPassword} element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path={routePaths.dashboard} element={<OverviewDashboardPage />} />
        <Route path={routePaths.account} element={<AccountSettingsPage />} />
        <Route path={routePaths.datasets} element={<DatasetWorkspacePage />} />
        <Route path="/datasets/:datasetId" element={<DatasetDetailPage />} />
        <Route path={routePaths.forecasts} element={<ForecastConfigurationPage />} />
        <Route path={routePaths.forecastHistory} element={<RunHistoryPage />} />
        <Route path="/forecasts/:runId" element={<ForecastResultsPage />} />
        <Route path={routePaths.scenarios} element={<ScenarioSimulatorPage />} />
        <Route path="/scenarios/:scenarioId/compare" element={<ScenarioComparisonPage />} />
        <Route path={routePaths.reports} element={<Navigate to={routePaths.forecastHistory} replace />} />
        <Route path="/reports/:runId" element={<ReportViewPage />} />
        <Route path={routePaths.admin} element={<AdminUsersPage />} />
        <Route path={routePaths.adminUsers} element={<AdminUsersPage />} />
        <Route path={routePaths.adminJobs} element={<AdminJobsPage />} />
        <Route path={routePaths.adminAudit} element={<AdminAuditLogsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
