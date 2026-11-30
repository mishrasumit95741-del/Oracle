import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { DatasetProvenanceCard } from "../components/datasets/DatasetProvenanceCard";
import { DatasetAnalysisSection } from "../components/datasets/DatasetAnalysisSection";
import { DeleteDatasetDialog } from "../components/datasets/DeleteDatasetDialog";
import { LoadingState } from "../components/feedback/LoadingState";
import { ErrorState } from "../components/feedback/ErrorState";
import { datasetsApi, type DatasetDetail } from "../api/datasetsApi";
import { routePaths } from "../app/routePaths";
import styles from "./DatasetDetailPage.module.css";

export function DatasetDetailPage() {
  const { datasetId } = useParams<{ datasetId: string }>();
  const navigate = useNavigate();
  const [dataset, setDataset] = useState<DatasetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    if (!datasetId) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const detail = await datasetsApi.get(datasetId);
      setDataset(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dataset");
    } finally {
      setLoading(false);
    }
  }, [datasetId]);

  useEffect(() => {
    void load();
  }, [load]);

  const onDelete = async () => {
    if (!dataset) {
      return;
    }
    setDeleting(true);
    try {
      await datasetsApi.remove(dataset.id);
      navigate(routePaths.datasets);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <AppShell>
      <div className={styles.container}>
        <Link to={routePaths.datasets} className={styles.back}>
          ← Back to datasets
        </Link>
        {loading ? <LoadingState label="Loading dataset..." /> : null}
        {error ? <ErrorState message={error} /> : null}
        {dataset ? (
          <>
            <h1 className={styles.title}>{dataset.name}</h1>
            <DatasetProvenanceCard dataset={dataset} />
            <DatasetAnalysisSection datasetId={dataset.id} />
            <button type="button" className={styles.delete} onClick={() => setConfirming(true)}>
              Delete dataset
            </button>
            <DeleteDatasetDialog
              open={confirming}
              datasetName={dataset.name}
              loading={deleting}
              onConfirm={onDelete}
              onCancel={() => setConfirming(false)}
            />
          </>
        ) : null}
      </div>
    </AppShell>
  );
}