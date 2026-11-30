import { useCallback, useEffect, useState } from "react";
import { datasetsApi } from "../../api/datasetsApi";
import type { ColumnInspection, ColumnMapping, DatasetPreview } from "../../types/dataset";
import type { QualityReport } from "../../types/qualityReport";
import { ColumnMappingForm } from "./ColumnMappingForm";
import { DatasetPreviewTable } from "./DatasetPreviewTable";
import { DataQualitySummary } from "./DataQualitySummary";
import { ErrorState } from "../feedback/ErrorState";
import { LoadingState } from "../feedback/LoadingState";
import { DEMO_MODE } from "../../demo/demoMode";
import styles from "./DatasetAnalysisSection.module.css";

interface DatasetAnalysisSectionProps {
  datasetId: string;
}

type ApiWithOptionalMethods = Partial<typeof datasetsApi>;

function readStoredMapping(detail: unknown): ColumnMapping | null {
  const schema = (detail as { schema_json?: { mapping?: ColumnMapping } | null } | null)
    ?.schema_json;
  return schema?.mapping ?? null;
}

export function DatasetAnalysisSection({ datasetId }: DatasetAnalysisSectionProps) {
  const api = datasetsApi as ApiWithOptionalMethods;
  const available =
    typeof api.getColumns === "function" &&
    typeof api.getPreview === "function" &&
    typeof api.getQuality === "function" &&
    typeof api.saveMapping === "function";

  const [columns, setColumns] = useState<ColumnInspection | null>(null);
  const [preview, setPreview] = useState<DatasetPreview | null>(null);
  const [quality, setQuality] = useState<QualityReport | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [loading, setLoading] = useState(available);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!available || !api.getColumns || !api.getPreview || !api.getQuality) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [nextColumns, nextPreview, nextQuality, detail] = await Promise.all([
        api.getColumns(datasetId),
        api.getPreview(datasetId, 10),
        api.getQuality(datasetId),
        api.get ? api.get(datasetId) : Promise.resolve(null),
      ]);
      setColumns(nextColumns);
      setPreview(nextPreview);
      setQuality(nextQuality);
      setMapping(readStoredMapping(detail));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dataset analysis");
    } finally {
      setLoading(false);
    }
  }, [available, api, datasetId]);

  useEffect(() => {
    void load();
  }, [load]);

  const onSave = async (next: ColumnMapping) => {
    if (!api.saveMapping || !api.getPreview || !api.getQuality) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.saveMapping(datasetId, next);
      setMapping(next);
      const [nextPreview, nextQuality] = await Promise.all([
        api.getPreview(datasetId, 10),
        api.getQuality(datasetId),
      ]);
      setPreview(nextPreview);
      setQuality(nextQuality);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save mapping");
    } finally {
      setSaving(false);
    }
  };

  if (!available) {
    return null;
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Preparation &amp; quality</h2>
      {DEMO_MODE ? (
        <p className={styles.demo}>Demo mode: mapping changes stay in this browser only.</p>
      ) : null}
      {loading ? <LoadingState label="Analyzing dataset..." /> : null}
      {error ? <ErrorState message={error} /> : null}
      {columns ? (
        <ColumnMappingForm
          columns={columns.columns}
          initialMapping={mapping}
          saving={saving}
          onSave={onSave}
        />
      ) : null}
      {preview ? <DatasetPreviewTable preview={preview} /> : null}
      {quality ? <DataQualitySummary report={quality} /> : null}
    </section>
  );
}