import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { ReportSummary } from "../components/reports/ReportSummary";
import { ProvenanceSection } from "../components/reports/ProvenanceSection";
import { CaveatsSection } from "../components/reports/CaveatsSection";
import { ReportExportButtons } from "../components/reports/ReportExportButtons";
import { MetricsTable } from "../components/forecasts/MetricsTable";
import { ForecastChart } from "../components/charts/ForecastChart";
import { DisclaimerBanner } from "../components/feedback/DisclaimerBanner";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { reportsApi } from "../api/reportsApi";
import { forecastsApi } from "../api/forecastsApi";
import { routePaths } from "../app/routePaths";
import type { ReportSummary as ReportSummaryData } from "../types/report";
import type { ForecastRunDetail } from "../types/forecast";
import styles from "./pages.module.css";

export function ReportViewPage() {
  const { runId = "" } = useParams();
  const [report, setReport] = useState<ReportSummaryData | null>(null);
  const [run, setRun] = useState<ForecastRunDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [nextReport, nextRun] = await Promise.all([
          reportsApi.get(runId),
          forecastsApi.get(runId),
        ]);
        if (!cancelled) {
          setReport(nextReport);
          setRun(nextRun);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load report");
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
          title="Report"
          subtitle={`Run ${runId.slice(0, 8)}`}
          actions={
            <>
              <Link className={styles.link} to={routePaths.forecastHistory}>
                ← History
              </Link>
              <ReportExportButtons runId={runId} />
            </>
          }
        />
        {loading ? <LoadingState label="Loading report..." /> : null}
        {error ? <ErrorState message={error} /> : null}

        {report ? (
          <>
            <ReportSummary report={report} />
            <div className={styles.grid}>
              <ProvenanceSection metadata={report.metadata} />
              <CaveatsSection caveats={report.caveats} />
            </div>
          </>
        ) : null}

        {run ? (
          <div className={styles.card}>
            <MetricsTable metrics={run.metrics_json} />
            <ForecastChart points={run.points} />
          </div>
        ) : null}

        <DisclaimerBanner />
      </div>
    </AppShell>
  );
}