import { useCallback, useEffect, useRef, useState } from "react";

interface PollOptions {
  intervalMs?: number;
  shouldPoll?: () => boolean;
}

export function useJobPolling<T>(
  fetcher: () => Promise<T>,
  options: PollOptions = {}
) {
  const { intervalMs = 2000, shouldPoll } = options;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const savedFetcher = useRef(fetcher);
  savedFetcher.current = fetcher;

  const poll = useCallback(async () => {
    setLoading(true);
    try {
      const next = await savedFetcher.current();
      setData(next);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Polling failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void poll();
    const timer = window.setInterval(() => {
      if (!shouldPoll || shouldPoll()) {
        void poll();
      }
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [poll, intervalMs, shouldPoll]);

  return { data, error, loading, refresh: poll };
}