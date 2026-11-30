import { ChartContainer } from "./ChartContainer";
import { CHART_COLORS } from "./chartTheme";
import styles from "./charts.module.css";
import type { ScenarioDifferencePoint } from "../../types/scenario";
import { formatSigned } from "../../lib/formatters";

interface DifferenceChartProps {
  points: ScenarioDifferencePoint[];
}

export function DifferenceChart({ points }: DifferenceChartProps) {
  if (points.length === 0) {
    return <p className={styles.empty}>No differences to chart.</p>;
  }
  const maxAbs = Math.max(...points.map((p) => Math.abs(p.absolute_diff)), 1);
  return (
    <ChartContainer title="Absolute difference by point">
      {points.map((point, index) => {
        const width = (Math.abs(point.absolute_diff) / maxAbs) * 100;
        return (
          <div key={index} className={styles.barRow}>
            <span>#{index + 1}</span>
            <div className={styles.barTrack}>
              <div
                className={styles.barFill}
                style={{
                  width: `${width}%`,
                  background:
                    point.absolute_diff >= 0 ? CHART_COLORS.positive : CHART_COLORS.negative,
                }}
              />
            </div>
            <span className={styles.barValue}>{formatSigned(point.absolute_diff)}</span>
          </div>
        );
      })}
    </ChartContainer>
  );
}