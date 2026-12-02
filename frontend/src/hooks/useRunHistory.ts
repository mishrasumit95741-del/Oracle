import { useCallback, useEffect, useState } from "react";
import { forecastsApi } from "../api/forecastsApi";
import type { ForecastRunDetail, ForecastRunListItem } from "../types/forecast";

export function useRunHistory() {
  const [runs, setRuns] = useState<ForecastRunListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await forecastsApi.list();
      setRuns(list.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const loadDetail = useCallback(async (id: string): Promise<ForecastRunDetail> => {
    return forecastsApi.get(id);
  }, []);

  return { runs, loading, error, reload, loadDetail };
}