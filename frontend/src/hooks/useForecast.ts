import { useCallback, useState } from "react";
import { forecastsApi } from "../api/forecastsApi";
import type { ForecastCreate, ForecastRunDetail } from "../types/forecast";

export function useForecast() {
  const [result, setResult] = useState<ForecastRunDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (payload: ForecastCreate): Promise<ForecastRunDetail> => {
    setLoading(true);
    setError(null);
    try {
      const detail = await forecastsApi.create(payload);
      setResult(detail);
      return detail;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Forecast failed";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, run, setResult };
}