import { ChartContainer } from "./ChartContainer";
import styles from "./charts.module.css";
import { formatNumber } from "../../lib/formatters";

export interface FeatureImportanceEntry {
  feature: string;
  importance: number;
}

interface FeatureImportanceChartProps {
  data: FeatureImportanceEntry[];
}

export function FeatureImportanceChart({ data }: FeatureImportanceChartProps) {
  if (data.length === 0) {
    return <p className={styles.empty}>No feature importance available for baselines.</p>;
  }
  const max = Math.max(...data.map((entry) => Math.abs(entry.importance)), 1);
  return (
    <ChartContainer title="Feature importance">
      {data.map((entry) => (
        <div key={entry.feature} className={styles.barRow}>
          <span>{entry.feature}</span>
          <div className={styles.barTrack}>
            <div
              className={styles.barFill}
              style={{ width: `${(Math.abs(entry.importance) / max) * 100}%` }}
            />
          </div>
          <span className={styles.barValue}>{formatNumber(entry.importance)}</span>
        </div>
      ))}
    </ChartContainer>
  );
}