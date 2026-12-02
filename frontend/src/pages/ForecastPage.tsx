import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { ModelSelector } from "../components/forecasts/ModelSelector";
import { HorizonSelector } from "../components/forecasts/HorizonSelector";
import { MetricsTable } from "../components/forecasts/MetricsTable";
import { ModelDetailsCard } from "../components/forecasts/ModelDetailsCard";
import { ForecastChart } from "../components/charts/ForecastChart";
import { ErrorState } from "../components/feedback/ErrorState";
import { LoadingState } from "../components/feedback/LoadingState";
import { datasetsApi, type DatasetDetail } from "../api/datasetsApi";
import { modelsApi } from "../api/modelsApi";
import { forecastsApi } from "../api/forecastsApi";
import type { ModelListItem } from "../types/model";
import type { ColumnMapping } from "../types/dataset";
import type { ForecastRunDetail } from "../types/forecast";
import type { DatasetListItem } from "../api/datasetsApi";
import type { QualityReport } from "../types/qualityReport";
import { DEMO_MODE } from "../demo/demoMode";
import { routePaths } from "../app/routePaths";
import styles from "./ForecastPage.module.css";

export function ForecastPage() {
  const [datasets, setDatasets] = useState<DatasetListItem[]>([]);
  const [models, setModels] = useState<ModelListItem[]>([]);
  const [datasetId, setDatasetId] = useState("");
  const [modelId, setModelId] = useState("");
  const [horizon, setHorizon] = useState(6);
  const [detail, setDetail] = useState<DatasetDetail | null>(null);
  const [versionId, setVersionId] = useState<string | null>(null);
  const [quality, setQuality] = useState<QualityReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ForecastRunDetail | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [nextDatasets, nextModels] = await Promise.all([
          datasetsApi.list(),
          modelsApi.list(),
        ]);
        if (cancelled) {
          return;
        }
        setDatasets(nextDatasets);
        setModels(nextModels);
        setModelId(nextModels[0]?.id ?? "");
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load forecast options");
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

  useEffect(() => {
    let cancelled = false;
    const loadDataset = async () => {
      if (!datasetId) {
        setDetail(null);
        setVersionId(null);
        setQuality(null);
        return;
      }
      setError(null);
      setResult(null);
      try {
        const [nextDetail, versions, nextQuality] = await Promise.all([
          datasetsApi.get(datasetId),
          datasetsApi.listVersions(datasetId),
          datasetsApi.getQuality(datasetId),
        ]);
        if (cancelled) {
          return;
        }
        setDetail(nextDetail);
        setVersionId(versions[0]?.id ?? null);
        setQuality(nextQuality);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dataset");
        }
      }
    };
    void loadDataset();
    return () => {
      cancelled = true;
    };
  }, [datasetId]);

  const mapping = useMemo<ColumnMapping | null>(() => {
    const raw = detail?.schema_json?.mapping;
    return (raw as ColumnMapping | undefined) ?? null;
  }, [detail]);

  const canRun =
    Boolean(datasetId) &&
    Boolean(modelId) &&
    Boolean(versionId) &&
    Boolean(mapping) &&
    quality?.is_valid === true &&
    horizon > 0;

  const onStart = async () => {
    if (!versionId || !modelId) {
      return;
    }
    setSubmitting(true);
    setError(null);
    setResult(null);
    try {
      const run = await forecastsApi.create({
        dataset_version_id: versionId,
        model_id: modelId,
        horizon,
      });
      setResult(run);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Forecast failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Baseline forecast</h1>
          <Link to={routePaths.forecastHistory} className={styles.link}>
            Forecast history →
          </Link>
        </div>
        {DEMO_MODE ? (
          <p className={styles.demo}>Local demo forecast — computed in this browser.</p>
        ) : null}

        {loading ? <LoadingState label="Loading forecast options..." /> : null}
        {error ? <ErrorState message={error} /> : null}

        <section className={styles.config}>
          <label className={styles.field}>
            <span>Dataset</span>
            <select
              className={styles.select}
              value={datasetId}
              onChange={(event) => setDatasetId(event.target.value)}
            >
              <option value="">Select a dataset</option>
              {datasets.map((dataset) => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name}
                </option>
              ))}
            </select>
          </label>

          <ModelSelector
            models={models}
            value={modelId}
            disabled={submitting}
            onChange={setModelId}
          />
          <HorizonSelector value={horizon} disabled={submitting} onChange={setHorizon} />

          {datasetId && quality && !quality.is_valid ? (
            <p className={styles.needsWork}>
              This dataset needs correction before forecasting.
            </p>
          ) : null}
          {datasetId && !mapping ? (
            <p className={styles.needsWork}>Save a column mapping before forecasting.</p>
          ) : null}

          <button
            type="button"
            className={styles.start}
            disabled={!canRun || submitting}
            onClick={onStart}
          >
            {submitting ? "Running..." : "Start baseline forecast"}
          </button>
        </section>

        {submitting ? <LoadingState label="Running baseline forecast..." /> : null}

        {result ? (
          <section className={styles.results}>
            <h2 className={styles.resultTitle}>
              {DEMO_MODE ? "Local demo forecast" : "Forecast"} results
            </h2>
            <MetricsTable metrics={result.metrics_json} />
            <ForecastChart points={result.points} />
            <ModelDetailsCard
              run={result}
              datasetName={detail?.name}
              mapping={mapping}
            />
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}