import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { MetricsTable } from "../components/forecasts/MetricsTable";
import { ModelDetailsCard } from "../components/forecasts/ModelDetailsCard";
import { ForecastChart } from "../components/charts/ForecastChart";
import { UncertaintyNote } from "../components/forecasts/UncertaintyNote";
import { DisclaimerBanner } from "../components/feedback/DisclaimerBanner";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { forecastsApi } from "../api/forecastsApi";
import { routePaths } from "../app/routePaths";
import type { ForecastRunDetail } from "../types/forecast";
import styles from "./pages.module.css";

export function ForecastResultsPage() {
  const { runId = "" } = useParams();
  const [run, setRun] = useState<ForecastRunDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const detail = await forecastsApi.get(runId);
        if (!cancelled) {
          setRun(detail);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load forecast");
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
  }, [runId]);

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader
          title="Forecast results"
          subtitle={run ? `${run.model_name} · horizon ${run.horizon}` : undefined}
          actions={
            <>
              <Link className={styles.link} to={routePaths.forecasts}>
                ← Configure
              </Link>
              <Link className={styles.link} to={routePaths.reportView(runId)}>
                View report →
              </Link>
            </>
          }
        />
        {loading ? <LoadingState label="Loading results..." /> : null}
        {error ? <ErrorState message={error} /> : null}

        {run ? (
          <div className={styles.card}>
            <MetricsTable metrics={run.metrics_json} />
            <ForecastChart points={run.points} />
            <ModelDetailsCard run={run} />
          </div>
        ) : null}

        <UncertaintyNote />
        <DisclaimerBanner />
      </div>
    </AppShell>
  );
}