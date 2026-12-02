import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { UserTable } from "../components/admin/UserTable";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { EmptyState } from "../components/feedback/EmptyState";
import { WarningBanner } from "../components/feedback/WarningBanner";
import { useAdminUsers } from "../hooks/useAdminUsers";
import { useAuth } from "../hooks/useAuth";
import { ROLE_ADMIN } from "../lib/constants";
import styles from "./pages.module.css";

export function AdminUsersPage() {
  const { user } = useAuth();
  const { data, loading, error } = useAdminUsers();
  const isAdmin = user?.role === ROLE_ADMIN;

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader title="Admin · Users" subtitle="All registered users" />
        {!isAdmin ? <WarningBanner message="Admin access required." /> : null}
        {loading && isAdmin ? <LoadingState label="Loading users..." /> : null}
        {error && isAdmin ? <ErrorState message={error} /> : null}
        {isAdmin && !loading && data.items.length === 0 ? (
          <EmptyState message="No users found." />
        ) : null}
        {isAdmin && data.items.length > 0 ? <UserTable users={data.items} /> : null}
      </div>
    </AppShell>
  );
}