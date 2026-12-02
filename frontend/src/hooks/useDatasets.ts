import { useCallback, useEffect, useState } from "react";
import { datasetsApi, type DatasetListItem } from "../api/datasetsApi";

function messageOf(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong";
}

export function useDatasets() {
  const [datasets, setDatasets] = useState<DatasetListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await datasetsApi.list();
      setDatasets(items);
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const upload = useCallback(
    async (file: File) => {
      setError(null);
      try {
        const created = await datasetsApi.upload(file);
        await refresh();
        return created;
      } catch (err) {
        setError(messageOf(err));
        throw err;
      }
    },
    [refresh]
  );

  const remove = useCallback(
    async (id: string) => {
      setError(null);
      try {
        await datasetsApi.remove(id);
        await refresh();
      } catch (err) {
        setError(messageOf(err));
        throw err;
      }
    },
    [refresh]
  );

  return { datasets, loading, error, refresh, upload, remove };
}