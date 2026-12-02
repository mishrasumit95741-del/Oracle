import { ChartContainer } from "./ChartContainer";
import { CHART_COLORS } from "./chartTheme";
import styles from "./charts.module.css";
import { formatInteger } from "../../lib/formatters";

export interface MissingValueEntry {
  column: string;
  missing: number;
}

interface MissingValuesChartProps {
  data: MissingValueEntry[];
}

export function MissingValuesChart({ data }: MissingValuesChartProps) {
  if (data.length === 0) {
    return <p className={styles.empty}>No missing-value data.</p>;
  }
  const max = Math.max(...data.map((entry) => entry.missing), 1);
  return (
    <ChartContainer title="Missing values by column">
      {data.map((entry) => (
        <div key={entry.column} className={styles.barRow}>
          <span>{entry.column}</span>
          <div className={styles.barTrack}>
            <div
              className={styles.barFill}
              style={{
                width: `${(entry.missing / max) * 100}%`,
                background: CHART_COLORS.missing,
              }}
            />
          </div>
          <span className={styles.barValue}>{formatInteger(entry.missing)}</span>
        </div>
      ))}
    </ChartContainer>
  );
}