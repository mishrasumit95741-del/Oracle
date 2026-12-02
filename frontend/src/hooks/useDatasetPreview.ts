import { useCallback, useEffect, useState } from "react";
import { datasetsApi } from "../api/datasetsApi";
import type { DatasetPreview } from "../types/dataset";

export function useDatasetPreview(datasetId: string | null, limit = 20) {
  const [preview, setPreview] = useState<DatasetPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!datasetId) {
      setPreview(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setPreview(await datasetsApi.getPreview(datasetId, limit));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load preview");
    } finally {
      setLoading(false);
    }
  }, [datasetId, limit]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { preview, loading, error, reload };
}