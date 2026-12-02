import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { RunHistoryTable } from "../components/history/RunHistoryTable";
import { MetricsTable } from "../components/forecasts/MetricsTable";
import { ModelDetailsCard } from "../components/forecasts/ModelDetailsCard";
import { ForecastChart } from "../components/charts/ForecastChart";
import { ErrorState } from "../components/feedback/ErrorState";
import { LoadingState } from "../components/feedback/LoadingState";
import { forecastsApi } from "../api/forecastsApi";
import type { ForecastRunDetail, ForecastRunListItem } from "../types/forecast";
import { DEMO_MODE } from "../demo/demoMode";
import { routePaths } from "../app/routePaths";
import styles from "./ForecastHistoryPage.module.css";

export function ForecastHistoryPage() {
  const [runs, setRuns] = useState<ForecastRunListItem[]>([]);
  const [selected, setSelected] = useState<ForecastRunDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const list = await forecastsApi.list();
        if (!cancelled) {
          setRuns(list.items);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load history");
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

  const onSelect = async (run: ForecastRunListItem) => {
    setDetailLoading(true);
    setError(null);
    try {
      const detail = await forecastsApi.get(run.id);
      setSelected(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load run");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <AppShell>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Forecast history</h1>
          <Link to={routePaths.forecasts} className={styles.link}>
            ← New forecast
          </Link>
        </div>
        {DEMO_MODE ? (
          <p className={styles.demo}>Local demo forecast history — stored in this browser.</p>
        ) : null}

        {loading ? <LoadingState label="Loading forecast history..." /> : null}
        {error ? <ErrorState message={error} /> : null}
        {detailLoading ? <LoadingState label="Loading run..." /> : null}

        <RunHistoryTable runs={runs} selectedId={selected?.id} onSelect={onSelect} />

        {selected ? (
          <section className={styles.detail}>
            <MetricsTable metrics={selected.metrics_json} />
            <ForecastChart points={selected.points} />
            <ModelDetailsCard run={selected} />
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}