import { useEffect, useState } from "react";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { DatasetCountCard } from "../components/dashboard/DatasetCountCard";
import { RecentRunsCard } from "../components/dashboard/RecentRunsCard";
import { QuickStartActions } from "../components/dashboard/QuickStartActions";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { datasetsApi } from "../api/datasetsApi";
import { forecastsApi } from "../api/forecastsApi";
import type { ForecastRunListItem } from "../types/forecast";
import styles from "./pages.module.css";

export function OverviewDashboardPage() {
  const [datasetCount, setDatasetCount] = useState(0);
  const [runs, setRuns] = useState<ForecastRunListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [datasets, history] = await Promise.all([
          datasetsApi.list(),
          forecastsApi.list(),
        ]);
        if (cancelled) {
          return;
        }
        setDatasetCount(datasets.length);
        setRuns(history.items);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard");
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
  }, []);

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader title="Dashboard" subtitle="Overview of your workspace" />
        {loading ? <LoadingState label="Loading dashboard..." /> : null}
        {error ? <ErrorState message={error} /> : null}
        <div className={styles.grid}>
          <DatasetCountCard count={datasetCount} />
          <QuickStartActions />
        </div>
        <RecentRunsCard runs={runs} />
      </div>
    </AppShell>
  );
}