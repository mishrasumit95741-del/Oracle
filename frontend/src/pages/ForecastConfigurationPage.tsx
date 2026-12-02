import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { PageHeader } from "../components/layout/PageHeader";
import { ForecastConfigForm } from "../components/forecasts/ForecastConfigForm";
import { FeatureSelector } from "../components/forecasts/FeatureSelector";
import { Card } from "../components/ui/Card";
import { UncertaintyNote } from "../components/forecasts/UncertaintyNote";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { datasetsApi, type DatasetDetail, type DatasetListItem } from "../api/datasetsApi";
import { modelsApi } from "../api/modelsApi";
import { forecastsApi } from "../api/forecastsApi";
import { routePaths } from "../app/routePaths";
import type { ModelListItem } from "../types/model";
import type { ColumnMapping } from "../types/dataset";
import type { QualityReport } from "../types/qualityReport";
import styles from "./pages.module.css";

export function ForecastConfigurationPage() {
  const navigate = useNavigate();
  const [datasets, setDatasets] = useState<DatasetListItem[]>([]);
  const [models, setModels] = useState<ModelListItem[]>([]);
  const [datasetId, setDatasetId] = useState("");
  const [modelId, setModelId] = useState("");
  const [horizon, setHorizon] = useState(6);
  const [detail, setDetail] = useState<DatasetDetail | null>(null);
  const [versionId, setVersionId] = useState<string | null>(null);
  const [quality, setQuality] = useState<QualityReport | null>(null);
  const [features, setFeatures] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
          setError(err instanceof Error ? err.message : "Failed to load options");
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
        setFeatures([]);
        setSelectedFeatures([]);
        return;
      }
      setError(null);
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
        const mapping = nextDetail.schema_json?.mapping as ColumnMapping | undefined;
        const detected = mapping?.features ?? [];
        setFeatures(detected);
        setSelectedFeatures(detected);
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
    try {
      const run = await forecastsApi.create({
        dataset_version_id: versionId,
        model_id: modelId,
        horizon,
      });
      navigate(routePaths.forecastResult(run.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Forecast failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className={styles.container}>
        <PageHeader
          title="Configure forecast"
          subtitle="Pick a dataset, baseline model and horizon"
          actions={
            <Link className={styles.link} to={routePaths.forecastHistory}>
              History →
            </Link>
          }
        />
        {loading ? <LoadingState label="Loading options..." /> : null}
        {error ? <ErrorState message={error} /> : null}

        <ForecastConfigForm
          datasets={datasets}
          models={models}
          datasetId={datasetId}
          modelId={modelId}
          horizon={horizon}
          disabled={submitting}
          canRun={canRun}
          onDatasetChange={setDatasetId}
          onModelChange={setModelId}
          onHorizonChange={setHorizon}
          onStart={onStart}
        />

        {datasetId && quality && !quality.is_valid ? (
          <ErrorState message="This dataset needs correction before forecasting." />
        ) : null}
        {datasetId && !mapping ? (
          <ErrorState message="Save a column mapping before forecasting." />
        ) : null}

        {features.length > 0 ? (
          <Card title="Feature columns (context only for baselines)">
            <FeatureSelector
              features={features}
              selected={selectedFeatures}
              disabled={submitting}
              onChange={setSelectedFeatures}
            />
          </Card>
        ) : null}

        <UncertaintyNote />
      </div>
    </AppShell>
  );
}