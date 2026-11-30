import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../api/adminApi";
import type { Page } from "../types/common";
import type { AdminUserItem } from "../types/admin";

export function useAdminUsers() {
  const [data, setData] = useState<Page<AdminUserItem>>({
    items: [],
    total: 0,
    page: 1,
    page_size: 20,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await adminApi.users());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}