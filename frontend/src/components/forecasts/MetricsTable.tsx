import type { ForecastMetrics } from "../../types/forecast";
import styles from "./MetricsTable.module.css";

interface MetricsTableProps {
  metrics: ForecastMetrics | null;
}

export function MetricsTable({ metrics }: MetricsTableProps) {
  if (!metrics) {
    return null;
  }
  return (
    <dl className={styles.metrics}>
      <div>
        <dt>MAE</dt>
        <dd>{metrics.mae.toFixed(2)}</dd>
      </div>
      <div>
        <dt>RMSE</dt>
        <dd>{metrics.rmse.toFixed(2)}</dd>
      </div>
      <div>
        <dt>Test points</dt>
        <dd>{metrics.count ?? metrics.test_size ?? "—"}</dd>
      </div>
      {metrics.season ? (
        <div>
          <dt>Season</dt>
          <dd>{metrics.season}</dd>
        </div>
      ) : null}
    </dl>
  );
}