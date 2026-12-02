import { ChartContainer } from "./ChartContainer";
import { CHART_COLORS } from "./chartTheme";
import styles from "./charts.module.css";

export interface SeriesPoint {
  timestamp: string;
  value: number;
}

interface HistoricalSeriesChartProps {
  data: SeriesPoint[];
  title?: string;
}

const WIDTH = 640;
const HEIGHT = 220;
const PADDING = 32;

export function HistoricalSeriesChart({ data, title }: HistoricalSeriesChartProps) {
  if (data.length === 0) {
    return <p className={styles.empty}>No historical data to chart.</p>;
  }
  const values = data.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (index: number) =>
    PADDING + (index / Math.max(data.length - 1, 1)) * (WIDTH - PADDING * 2);
  const y = (value: number) =>
    HEIGHT - PADDING - ((value - min) / span) * (HEIGHT - PADDING * 2);
  const path = data.map((point, index) => `${x(index)},${y(point.value)}`).join(" ");

  return (
    <ChartContainer title={title ?? "Historical series"}>
      <svg
        className={styles.chart}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Historical series"
      >
        <line x1={PADDING} y1={HEIGHT - PADDING} x2={WIDTH - PADDING} y2={HEIGHT - PADDING} stroke={CHART_COLORS.grid} />
        <polyline points={path} fill="none" stroke={CHART_COLORS.actual} strokeWidth={2} />
      </svg>
      <p className={styles.axis}>
        {data.length} points · range {min.toFixed(1)} – {max.toFixed(1)}
      </p>
    </ChartContainer>
  );
}