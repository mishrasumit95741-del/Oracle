import { useCallback, useEffect, useState } from "react";
import { scenariosApi } from "../api/scenariosApi";
import type {
  ScenarioComparison,
  ScenarioCreate,
  ScenarioDetail,
  ScenarioListItem,
} from "../types/scenario";

export function useScenarios() {
  const [items, setItems] = useState<ScenarioListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await scenariosApi.list();
      setItems(page.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load scenarios");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const create = useCallback(
    async (payload: ScenarioCreate): Promise<ScenarioDetail> => {
      const created = await scenariosApi.create(payload);
      await reload();
      return created;
    },
    [reload]
  );

  const remove = useCallback(
    async (id: string): Promise<void> => {
      await scenariosApi.remove(id);
      await reload();
    },
    [reload]
  );

  const compare = useCallback(
    (id: string): Promise<ScenarioComparison> => scenariosApi.compare(id),
    []
  );

  return { items, loading, error, reload, create, remove, compare };
}