import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { ModelDetailsCard } from "../components/forecasts/ModelDetailsCard";
import { ForecastChart } from "../components/charts/ForecastChart";
import { UncertaintyNote } from "../components/forecasts/UncertaintyNote";
import { DisclaimerBanner } from "../components/feedback/DisclaimerBanner";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { EmptyState } from "../components/feedback/EmptyState";
import { Card, CardFooter } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { forecastsApi } from "../api/forecastsApi";
import { reportsApi } from "../api/reportsApi";
import { routePaths } from "../app/routePaths";
import { downloadBlob } from "../api/reportsApi";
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

  if (loading) {
    return (
      <AppShell>
        <div className={styles.container}>
          <PageHeader title="Forecast results" subtitle="Loading your forecast data…" />
          <LoadingState label="Loading results…" />
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell>
        <div className={styles.container}>
          <PageHeader title="Forecast results" subtitle="Unable to load forecast" />
          <ErrorState message={error} />
        </div>
      </AppShell>
    );
  }

  if (!run) {
    return (
      <AppShell>
        <div className={styles.container}>
          <PageHeader title="Forecast results" subtitle="Forecast not found" />
          <EmptyState message="No forecast data available." />
        </div>
      </AppShell>
    );
  }

  const hasUncertainty = run.points.some(
    (p) => p.lower_bound !== null || p.upper_bound !== null
  );
  const statusBadgeVariant =
    run.status === "completed" ? "success" : run.status === "failed" ? "danger" : "warning";

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader
          title="Forecast results"
          subtitle={`${run.model_name} · horizon ${run.horizon} steps`}
          actions={
            <>
              <Link
                className={styles.link}
                to={routePaths.forecasts}
              >
                ← Configure
              </Link>
              <Link
                className={styles.link}
                to={routePaths.reportView(runId)}
              >
                View report →
              </Link>
            </>
          }
        />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-12 gap-6"
        >
          <div className="md:col-span-4">
            <Card title="Forecast summary" padded={false}>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Badge variant="primary" className="text-xs">
                    {run.model_name}
                  </Badge>
                  <Badge tone={statusBadgeVariant} className="text-xs">
                    {run.status}
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oracle-muted">Dataset version</span>
                    <span className="text-oracle-text">{run.dataset_version_id}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oracle-muted">Horizon</span>
                    <span className="text-oracle-text">
                      {run.horizon} steps
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oracle-muted">Algorithm</span>
                    <span className="text-oracle-text">{run.algorithm}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oracle-muted">Created</span>
                    <span className="text-oracle-text">
                      {new Date(run.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            <ModelDetailsCard run={run} />
          </div>

          <div className="md:col-span-8">
            <Card padded={false}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-oracle-text">Actual vs Predicted</h3>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Export chart
                    </Button>
                  </div>
                </div>
                <ForecastChart points={run.points} height={340} />
              </div>
            </Card>

            {hasUncertainty ? (
              <Card title="Prediction intervals" className="mt-6">
                <div className="p-6">
                  <p className="text-sm text-oracle-muted">
                    Uncertainty intervals show the expected range of future demand values.
                    These are model-based estimates and should be interpreted with caution.
                  </p>
                </div>
              </Card>
            ) : null}

            <UncertaintyNote />
            <DisclaimerBanner />
          </div>
        </motion.div>

        <Card title="Forecast table" className="mt-6">
          <div className="overflow-x-auto p-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-oracle-dim border-b border-oracle-border/50">
                  <th className="text-left pb-3">Timestamp</th>
                  <th className="text-left pb-3">Actual</th>
                  <th className="text-left pb-3">Predicted</th>
                  {hasUncertainty ? (
                    <>
                      <th className="text-left pb-3">Lower bound</th>
                      <th className="text-left pb-3">Upper bound</th>
                    </>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {run.points.map((point) => (
                  <tr key={point.timestamp} className="border-b border-oracle-border/30 hover:bg-oracle-panel/30 transition-colors">
                    <td className="py-3 text-oracle-muted">
                      {new Date(point.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 text-oracle-text">
                      {point.actual === null ? "—" : point.actual.toFixed(2)}
                    </td>
                    <td className="py-3 text-oracle-cyan">
                      {point.predicted.toFixed(2)}
                    </td>
                    {hasUncertainty ? (
                      <>
                        <td className="py-3 text-oracle-muted">
                          {point.lower_bound != null ? point.lower_bound.toFixed(2) : "—"}
                        </td>
                        <td className="py-3 text-oracle-muted">
                          {point.upper_bound != null ? point.upper_bound.toFixed(2) : "—"}
                        </td>
                      </>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CardFooter>
            <Button
              onClick={() => {
                reportsApi
                  .exportCsv(runId)
                  .then((blob) => downloadBlob(blob, `forecast-${runId}.csv`))
                  .catch((err) => {
                    setError(err instanceof Error ? err.message : "Export failed");
                  });
              }}
            >
              Export CSV
            </Button>
          </CardFooter>
        </Card>
      </div>
    </AppShell>
  );
}

