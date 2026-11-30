import { useEffect, useState } from "react";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { AuditLogTable } from "../components/admin/AuditLogTable";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { EmptyState } from "../components/feedback/EmptyState";
import { WarningBanner } from "../components/feedback/WarningBanner";
import { adminApi } from "../api/adminApi";
import { useAuth } from "../hooks/useAuth";
import { ROLE_ADMIN } from "../lib/constants";
import type { AuditLogItem } from "../types/admin";
import styles from "./pages.module.css";

export function AdminAuditLogsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLE_ADMIN;
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const page = await adminApi.auditLogs();
        if (!cancelled) {
          setLogs(page.items);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load audit logs");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader title="Admin · Audit logs" subtitle="Recent security-relevant events" />
        {!isAdmin ? <WarningBanner message="Admin access required." /> : null}
        {loading && isAdmin ? <LoadingState label="Loading audit logs..." /> : null}
        {error && isAdmin ? <ErrorState message={error} /> : null}
        {isAdmin && !loading && logs.length === 0 ? (
          <EmptyState message="No audit logs found." />
        ) : null}
        {isAdmin && logs.length > 0 ? <AuditLogTable logs={logs} /> : null}
      </div>
    </AppShell>
  );
}