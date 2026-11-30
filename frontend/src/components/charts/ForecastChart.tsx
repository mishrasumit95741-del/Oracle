import type { ForecastPoint } from "../../types/forecast";
import styles from "./ForecastChart.module.css";

interface ForecastChartProps {
  points: ForecastPoint[];
}

const WIDTH = 640;
const HEIGHT = 240;
const PADDING = 32;

export function ForecastChart({ points }: ForecastChartProps) {
  if (points.length === 0) {
    return <p className={styles.empty}>No forecast points to chart.</p>;
  }

  const values: number[] = [];
  points.forEach((point) => {
    if (point.actual !== null) {
      values.push(point.actual);
    }
    values.push(point.predicted);
  });
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const x = (index: number) =>
    PADDING +
    (index / Math.max(points.length - 1, 1)) * (WIDTH - PADDING * 2);
  const y = (value: number) =>
    HEIGHT - PADDING - ((value - min) / span) * (HEIGHT - PADDING * 2);

  const actualPath = points
    .map((point, index) =>
      point.actual === null ? null : `${x(index)},${y(point.actual)}`
    )
    .filter((value): value is string => value !== null)
    .join(" ");
  const predictedPath = points
    .map((point, index) => `${x(index)},${y(point.predicted)}`)
    .join(" ");

  return (
    <div className={styles.wrapper}>
      <div className={styles.legend}>
        <span className={styles.actual}>Actual</span>
        <span className={styles.predicted}>Predicted</span>
      </div>
      <svg
        className={styles.chart}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Actual versus predicted forecast"
      >
        <line
          x1={PADDING}
          y1={HEIGHT - PADDING}
          x2={WIDTH - PADDING}
          y2={HEIGHT - PADDING}
          stroke="#e5e7eb"
        />
        <line
          x1={PADDING}
          y1={PADDING}
          x2={PADDING}
          y2={HEIGHT - PADDING}
          stroke="#e5e7eb"
        />
        {actualPath ? (
          <polyline points={actualPath} fill="none" stroke="#2563eb" strokeWidth={2} />
        ) : null}
        <polyline
          points={predictedPath}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
      </svg>
      <p className={styles.axis}>
        y-axis: {min.toFixed(1)} – {max.toFixed(1)} · x-axis: {points.length} test points
      </p>
    </div>
  );
}