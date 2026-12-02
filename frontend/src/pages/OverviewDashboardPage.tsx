import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { formatDate, formatShortDate } from "../lib/dates";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { RecentRunsCard } from "../components/dashboard/index";
import {
  DemandTrendChart,
  ModelComparisonChart,
  DatasetQualityChart,
  ForecastActivityChart,
} from "../components/charts";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { EmptyState } from "../components/feedback/EmptyState";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { datasetsApi } from "../api/datasetsApi";
import { forecastsApi } from "../api/forecastsApi";
import { routePaths } from "../app/routePaths";
import type { ForecastRunListItem } from "../types/forecast";
import type { QualityReport } from "../types/qualityReport";
import {
  Upload,
  Activity,
  Clock,
  LayoutGrid,
  BarChart3,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Zap,
  Play,
  Settings,
  Monitor,
} from "lucide-react";
import styles from "./pages.module.css";

const DEMO_DATASETS = [
  { id: "demo-1", name: "Electricity Demand - Region A", created_at: "2026-11-25T10:00:00Z", size: 8760 },
  { id: "demo-2", name: "Retail Sales - Q4 2026", created_at: "2026-11-20T14:30:00Z", size: 365 },
  { id: "demo-3", name: "Energy Load Profile - Industrial", created_at: "2026-11-15T09:15:00Z", size: 4380 },
];

const DEMO_RUNS: ForecastRunListItem[] = [
  {
    id: "run-1",
    model_id: "model-1",
    model_name: "Prophet",
    algorithm: "prophet",
    dataset_version_id: "demo-1",
    horizon: 24,
    status: "completed",
    created_at: "2026-11-26T08:00:00Z",
    metrics_json: { mae: 12.45, rmse: 18.32 },
  },
  {
    id: "run-2",
    model_id: "model-2",
    model_name: "ARIMA",
    algorithm: "arima",
    dataset_version_id: "demo-1",
    horizon: 24,
    status: "completed",
    created_at: "2026-11-26T07:45:00Z",
    metrics_json: { mae: 15.20, rmse: 21.10 },
  },
  {
    id: "run-3",
    model_id: "model-1",
    model_name: "Prophet",
    algorithm: "prophet",
    dataset_version_id: "demo-2",
    horizon: 7,
    status: "completed",
    created_at: "2026-11-21T16:20:00Z",
    metrics_json: { mae: 8.90, rmse: 13.55 },
  },
  {
    id: "run-4",
    model_id: "model-3",
    model_name: "LSTM",
    algorithm: "lstm",
    dataset_version_id: "demo-3",
    horizon: 48,
    status: "running",
    created_at: "2026-11-27T09:10:00Z",
    metrics_json: null,
  },
  {
    id: "run-5",
    model_id: "model-2",
    model_name: "ARIMA",
    algorithm: "arima",
    dataset_version_id: "demo-2",
    horizon: 7,
    status: "completed",
    created_at: "2026-11-20T20:00:00Z",
    metrics_json: { mae: 9.45, rmse: 14.20 },
  },
];

const DEMO_QUALITY: QualityReport = {
  row_count: 8760,
  column_count: 5,
  duplicate_timestamps: 12,
  irregular_intervals: 0,
  non_numeric_features: [],
  missing_values: [
    { column: "demand_mw", count: 45, percentage: 0.5 },
    { column: "temperature_c", count: 8, percentage: 0.1 },
    { column: "humidity_pct", count: 3, percentage: 0.03 },
  ],
  date_start: "2026-01-01T00:00:00Z",
  date_end: "2026-12-31T23:00:00Z",
  is_valid: true,
  warnings: [],
};

export function OverviewDashboardPage() {
  const [datasets, setDatasets] = useState<{ id: string; name: string; created_at: string; row_count?: number | null }[]>([]);
  const [runs, setRuns] = useState<ForecastRunListItem[]>([]);
  const [quality, setQuality] = useState<QualityReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [datasetList, history] = await Promise.all([
        datasetsApi.list(),
        forecastsApi.list(),
      ]);

      if (!datasetList) {
        setDemoMode(true);
        setDatasets(DEMO_DATASETS);
        setRuns(DEMO_RUNS);
        setQuality(DEMO_QUALITY);
        setLoading(false);
        return;
      }

      setDatasets(
        datasetList.map((d) => ({
          id: d.id,
          name: d.name,
          created_at: d.created_at,
          row_count: d.size,
        }))
      );
      setRuns(history.items);

      if (datasetList.length > 0) {
        try {
          const q = await datasetsApi.getQuality(datasetList[0].id);
          setQuality(q);
        } catch {
          setQuality(DEMO_QUALITY);
        }
      }
    } catch (err) {
      setDemoMode(true);
      setDatasets(DEMO_DATASETS);
      setRuns(DEMO_RUNS);
      setQuality(DEMO_QUALITY);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const totalDatasets = datasets.length;
  const totalForecasts = runs.length;
  const completedRuns = runs.filter((r) => r.status === "completed");
  const runningRuns = runs.filter((r) => r.status === "running" || r.status === "pending");
  const avgMae =
    completedRuns.length > 0
      ? completedRuns.reduce((sum, r) => sum + (r.metrics_json?.mae ?? 0), 0) /
        completedRuns.length
      : 0;

  const modelMetrics = useMemo(() => {
    return completedRuns.map((r) => ({
      model: `${r.model_name}`,
      mae: r.metrics_json?.mae ?? 0,
      rmse: r.metrics_json?.rmse ?? 0,
    }));
  }, [completedRuns]);

  const qualityData = useMemo(() => {
    if (!quality) return [];
    const total = quality.row_count || 0;
    const missing = quality.missing_values.reduce((sum, m) => sum + m.count, 0);
    return [
      { category: "Valid", count: Math.max(0, total - quality.duplicate_timestamps - missing) },
      { category: "Missing", count: missing },
      { category: "Duplicates", count: quality.duplicate_timestamps },
    ];
  }, [quality]);

  const activityData = useMemo(() => {
    return runs
      .slice(0, 20)
      .reverse()
      .map((r, i) => ({
        timestamp: r.created_at,
        count: i + 1,
        status: r.status as "completed" | "pending" | "failed",
      }));
  }, [runs]);

  const demoBadge = demoMode ? (
    <Badge variant="cyan" className="text-xs px-2 py-1">
      <Zap className="h-3 w-3 mr-1" /> Demo Mode
    </Badge>
  ) : null;

  if (loading) {
    return (
      <AppShell>
        <div className={styles.container}>
          <PageHeader title="Dashboard" subtitle="Overview of your workspace" />
          <LoadingState label="Loading dashboard…" />
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell>
        <div className={styles.container}>
          <PageHeader title="Dashboard" subtitle="Failed to load workspace" />
          <ErrorState message={error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader
          title="Dashboard"
          subtitle={`Welcome back · ${formatDate(new Date())}`}
          actions={demoBadge}
        />

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-2xl border border-oracle-border/50 bg-gradient-to-br from-oracle-surface via-oracle-panel to-oracle-surface/80 p-8 mb-8 shadow-xl overflow-hidden"
        >
          <div className="absolute inset-0 -z-10 opacity-10 blur-xl bg-oracle-primary/20 rounded-full" />
          <div className="absolute -right-8 -top-24 w-64 h-64 bg-oracle-cyan/10 rounded-full blur-2xl" />
          <div className="absolute -left-8 -bottom-24 w-64 h-64 bg-oracle-violet/10 rounded-full blur-2xl" />
          <div className="max-w-4xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-3xl font-bold text-oracle-text tracking-tight mb-2">
                  Predictive Intelligence Platform
                </h2>
                <p className="text-oracle-muted text-sm max-w-md">
                  Monitor datasets, run forecasts, and simulate scenarios with real-time model
                  performance tracking.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  asChild
                  variant="primary"
                  size="lg"
                  className="shadow-lg shadow-oracle-primary/25"
                >
                  <a href={routePaths.datasets} className="w-full flex items-center justify-center gap-2">
                    <Upload className="h-4 w-4" /> Upload Dataset
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                >
                  <a href={routePaths.forecasts} className="w-full flex items-center justify-center gap-2">
                    <Activity className="h-4 w-4" /> New Forecast
                  </a>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <motion.div
                whileHover={{ y: -4 }}
                className="p-6 rounded-xl border border-oracle-border/30 bg-oracle-panel/50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-oracle-muted uppercase tracking-wider">
                      Total Datasets
                    </p>
                    <p className="text-3xl font-bold text-oracle-text">{totalDatasets}</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-oracle-blue/10 flex items-center justify-center text-oracle-blue">
                    <LayoutGrid className="h-5 w-5" />
                  </div>
                </div>
              </motion.div>
              <motion.div
                whileHover={{ y: -4 }}
                className="p-6 rounded-xl border border-oracle-border/30 bg-oracle-panel/50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-oracle-muted uppercase tracking-wider">
                      Total Forecasts
                    </p>
                    <p className="text-3xl font-bold text-oracle-text">{totalForecasts}</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-oracle-cyan/10 flex items-center justify-center text-oracle-cyan">
                    <Activity className="h-5 w-5" />
                  </div>
                </div>
              </motion.div>
              <motion.div
                whileHover={{ y: -4 }}
                className="p-6 rounded-xl border border-oracle-border/30 bg-oracle-panel/50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-oracle-muted uppercase tracking-wider">
                      Avg MAE
                    </p>
                    <p className="text-3xl font-bold text-oracle-text">
                      {avgMae > 0 ? avgMae.toFixed(2) : "—"}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-oracle-violet/10 flex items-center justify-center text-oracle-violet">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                </div>
              </motion.div>
              <motion.div
                whileHover={{ y: -4 }}
                className="p-6 rounded-xl border border-oracle-border/30 bg-oracle-panel/50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-oracle-muted uppercase tracking-wider">
                      Active Runs
                    </p>
                    <p className="text-3xl font-bold text-oracle-text">{runningRuns.length}</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-oracle-warning/10 flex items-center justify-center text-oracle-warning">
                    <Clock className="h-5 w-5" />
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Charts Row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"
        >
          <div className="lg:col-span-2">
            <Card title="Demand Trend" padded={false}>
              <div className="p-6">
                {datasets.length === 0 ? (
                  <EmptyState message="Upload a dataset to view demand trends." />
                ) : (
                  <DemandTrendChart data={[]} height={320} />
                )}
              </div>
            </Card>
          </div>
          <div className="lg:col-span-1">
            <Card title="Model Performance" padded={false}>
              <div className="p-6">
                {modelMetrics.length === 0 ? (
                  <EmptyState message="Generate forecasts to compare models." />
                ) : (
                  <ModelComparisonChart data={modelMetrics} height={320} />
                )}
              </div>
            </Card>
          </div>
        </motion.div>

        {/* Quality & Activity Row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"
        >
          <Card title="Dataset Quality" padded={false}>
            <div className="p-6">
              {!quality ? (
                <EmptyState message="Upload a dataset to view quality report." />
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="p-4 rounded-xl border border-oracle-border/30 bg-oracle-panel">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-oracle-muted uppercase">Total Rows</span>
                        <ShieldCheck className="h-3 w-3 text-oracle-success" />
                      </div>
                      <span className="text-xl font-bold text-oracle-text">{quality.row_count}</span>
                    </div>
                    <div className="p-4 rounded-xl border border-oracle-border/30 bg-oracle-panel">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-oracle-muted uppercase">Duplicates</span>
                        <AlertTriangle className="h-3 w-3 text-oracle-warning" />
                      </div>
                      <span className="text-xl font-bold text-oracle-text">{quality.duplicate_timestamps}</span>
                    </div>
                    <div className="p-4 rounded-xl border border-oracle-border/30 bg-oracle-panel">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-oracle-muted uppercase">Missing Values</span>
                        <Monitor className="h-3 w-3 text-oracle-muted" />
                      </div>
                      <span className="text-xl font-bold text-oracle-text">
                        {quality.missing_values.reduce((s, m) => s + m.count, 0)}
                      </span>
                    </div>
                  </div>
                  <DatasetQualityChart data={qualityData} height={200} />
                </>
              )}
            </div>
          </Card>
          <Card title="Recent Activity" padded={false}>
            <div className="p-6">
              {activityData.length === 0 ? (
                <EmptyState message="No forecast activity yet." />
              ) : (
                <ForecastActivityChart data={activityData} height={320} />
              )}
            </div>
          </Card>
        </motion.div>

        {/* Recent Datasets & Runs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          <Card title="Recent Datasets" padded={false}>
            <div className="p-6 overflow-x-auto">
              {datasets.length === 0 ? (
                <EmptyState message="No datasets uploaded yet." />
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-oracle-dim border-b border-oracle-border/50">
                      <th className="text-left pb-3 font-semibold">Name</th>
                      <th className="text-left pb-3 font-semibold">Uploaded</th>
                      <th className="text-left pb-3 font-semibold">Rows</th>
                      <th className="text-left pb-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datasets.slice(0, 5).map((ds) => (
                      <tr
                        key={ds.id}
                        className="border-b border-oracle-border/30 hover:bg-oracle-panel/30 transition-colors group"
                      >
                        <td className="py-3 text-oracle-text font-medium">{ds.name}</td>
                        <td className="py-3 text-oracle-muted">{formatShortDate(ds.created_at)}</td>
                        <td className="py-3 text-oracle-muted">
                          {ds.row_count != null ? new Intl.NumberFormat().format(ds.row_count) : "—"}
                        </td>
                        <td className="py-3">
                          <Badge variant="success">Ready</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Card>
          <Card title="Recent Forecast Runs" padded={false}>
            <div className="p-6">
              <RecentRunsCard runs={runs} />
            </div>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Card padded={false} className="p-6 rounded-2xl border border-oracle-border/30 bg-gradient-to-br from-oracle-surface to-oracle-panel/50 group hover:from-oracle-panel hover:to-oracle-panel/80 transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 rounded-xl bg-oracle-blue/10 flex items-center justify-center text-oracle-blue group-hover:bg-oracle-blue/20 transition-colors">
                <TrendingUp className="h-6 w-6" />
              </div>
              <Play className="h-4 w-4 text-oracle-muted opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-lg font-bold text-oracle-text mb-2">Run Forecast</h3>
            <p className="text-sm text-oracle-muted mb-6">
              Generate predictions using trained models on your datasets.
            </p>
            <Button asChild variant="primary" size="sm" className="w-full">
              <a href={routePaths.forecasts} className="flex items-center justify-center gap-2">
                <Play className="h-4 w-4" /> Start Forecast
              </a>
            </Button>
          </Card>
          <Card padded={false} className="p-6 rounded-2xl border border-oracle-border/30 bg-gradient-to-br from-oracle-surface to-oracle-panel/50 group hover:from-oracle-panel hover:to-oracle-panel/80 transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 rounded-xl bg-oracle-violet/10 flex items-center justify-center text-oracle-violet group-hover:bg-oracle-violet/20 transition-colors">
                <Settings className="h-6 w-6" />
              </div>
              <Play className="h-4 w-4 text-oracle-muted opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-lg font-bold text-oracle-text mb-2">Scenario Simulator</h3>
            <p className="text-sm text-oracle-muted mb-6">
              Model what-if scenarios and compare forecast outcomes side by side.
            </p>
            <Button asChild variant="outline" size="sm" className="w-full">
              <a href={routePaths.scenarios} className="flex items-center justify-center gap-2">
                <Settings className="h-4 w-4" /> Open Simulator
              </a>
            </Button>
          </Card>
          <Card padded={false} className="p-6 rounded-2xl border border-oracle-border/30 bg-gradient-to-br from-oracle-surface to-oracle-panel/50 group hover:from-oracle-panel hover:to-oracle-panel/80 transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 rounded-xl bg-oracle-cyan/10 flex items-center justify-center text-oracle-cyan group-hover:bg-oracle-cyan/20 transition-colors">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <Play className="h-4 w-4 text-oracle-muted opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-lg font-bold text-oracle-text mb-2">Model Comparison</h3>
            <p className="text-sm text-oracle-muted mb-6">
              Compare accuracy metrics across multiple forecasting models.
            </p>
            <Button asChild variant="outline" size="sm" className="w-full">
              <a href={routePaths.reports} className="flex items-center justify-center gap-2">
                <BarChart3 className="h-4 w-4" /> View Models
              </a>
            </Button>
          </Card>
        </motion.div>
      </div>
    </AppShell>
  );
}
