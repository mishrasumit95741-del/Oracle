import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { RunHistoryTable } from "../components/history/RunHistoryTable";
import { RunSearchBar } from "../components/history/RunSearchBar";
import { RunStatusFilter } from "../components/history/RunStatusFilter";
import { MetricsTable } from "../components/forecasts/MetricsTable";
import { ModelDetailsCard } from "../components/forecasts/ModelDetailsCard";
import { ForecastChart } from "../components/charts/ForecastChart";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { useRunHistory } from "../hooks/useRunHistory";
import { useDebounce } from "../hooks/useDebounce";
import { routePaths } from "../app/routePaths";
import type { ForecastRunDetail, ForecastRunListItem } from "../types/forecast";
import styles from "./pages.module.css";

export function RunHistoryPage() {
  const { runs, loading, error, loadDetail } = useRunHistory();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [selected, setSelected] = useState<ForecastRunDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    return runs.filter((run) => {
      const matchesStatus = status === "" || run.status === status;
      const matchesTerm =
        term === "" ||
        run.model_name.toLowerCase().includes(term) ||
        run.algorithm.toLowerCase().includes(term);
      return matchesStatus && matchesTerm;
    });
  }, [runs, debouncedSearch, status]);

  const onSelect = async (run: ForecastRunListItem) => {
    setDetailLoading(true);
    setDetailError(null);
    try {
      setSelected(await loadDetail(run.id));
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "Failed to load run");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader
          title="Run history"
          actions={
            <Link className={styles.link} to={routePaths.forecasts}>
              ← New forecast
            </Link>
          }
        />
        {loading ? <LoadingState label="Loading history..." /> : null}
        {error ? <ErrorState message={error} /> : null}
        {detailLoading ? <LoadingState label="Loading run..." /> : null}
        {detailError ? <ErrorState message={detailError} /> : null}

        <div className={styles.row}>
          <RunSearchBar value={search} onChange={setSearch} />
          <RunStatusFilter value={status} onChange={setStatus} />
        </div>

        <RunHistoryTable runs={filtered} selectedId={selected?.id} onSelect={onSelect} />

        {selected ? (
          <div className={styles.card}>
            <MetricsTable metrics={selected.metrics_json} />
            <ForecastChart points={selected.points} />
            <ModelDetailsCard run={selected} />
            <Link className={styles.link} to={routePaths.reportView(selected.id)}>
              View report →
            </Link>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}