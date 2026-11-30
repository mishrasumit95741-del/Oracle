import { useState } from "react";
import { AppShell } from "../components/layout/AppShell";
import { DatasetUploadForm } from "../components/datasets/DatasetUploadForm";
import { DatasetList } from "../components/datasets/DatasetList";
import { DeleteDatasetDialog } from "../components/datasets/DeleteDatasetDialog";
import { useDatasets } from "../hooks/useDatasets";
import type { DatasetListItem } from "../api/datasetsApi";
import styles from "./DatasetWorkspacePage.module.css";

export function DatasetWorkspacePage() {
  const { datasets, loading, error, upload, remove } = useDatasets();
  const [pendingDelete, setPendingDelete] = useState<DatasetListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!pendingDelete) {
      return;
    }
    setDeleting(true);
    try {
      await remove(pendingDelete.id);
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell>
      <div className={styles.container}>
        <h1 className={styles.title}>Datasets</h1>
        <DatasetUploadForm onUpload={upload} />
        <DatasetList
          datasets={datasets}
          loading={loading}
          error={error}
          onRequestDelete={setPendingDelete}
        />
        <DeleteDatasetDialog
          open={pendingDelete !== null}
          datasetName={pendingDelete?.name ?? ""}
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      </div>
    </AppShell>
  );
}