import { ConfirmDialog } from "../feedback/ConfirmDialog";

interface DeleteDatasetDialogProps {
  open: boolean;
  datasetName: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteDatasetDialog({
  open,
  datasetName,
  loading = false,
  onConfirm,
  onCancel,
}: DeleteDatasetDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      title="Delete dataset"
      message={`Delete "${datasetName}" and its stored file? This cannot be undone.`}
      confirmLabel="Delete"
      loading={loading}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}