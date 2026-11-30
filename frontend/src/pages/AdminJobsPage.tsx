import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { JobMonitorTable } from "../components/admin/JobMonitorTable";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { EmptyState } from "../components/feedback/EmptyState";
import { WarningBanner } from "../components/feedback/WarningBanner";
import { useAdminJobs } from "../hooks/useAdminJobs";
import { useAuth } from "../hooks/useAuth";
import { ROLE_ADMIN } from "../lib/constants";
import styles from "./pages.module.css";

export function AdminJobsPage() {
  const { user } = useAuth();
  const { data, loading, error } = useAdminJobs();
  const isAdmin = user?.role === ROLE_ADMIN;

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader title="Admin · Jobs" subtitle="Background job monitor" />
        {!isAdmin ? <WarningBanner message="Admin access required." /> : null}
        {loading && isAdmin ? <LoadingState label="Loading jobs..." /> : null}
        {error && isAdmin ? <ErrorState message={error} /> : null}
        {isAdmin && !loading && data.items.length === 0 ? (
          <EmptyState message="No jobs found." />
        ) : null}
        {isAdmin && data.items.length > 0 ? <JobMonitorTable jobs={data.items} /> : null}
      </div>
    </AppShell>
  );
}