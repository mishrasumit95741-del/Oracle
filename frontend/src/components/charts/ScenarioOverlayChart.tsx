import { ChartContainer } from "./ChartContainer";
import { ChartLegend } from "./ChartLegend";
import { CHART_COLORS } from "./chartTheme";
import styles from "./charts.module.css";
import type { ScenarioDifferencePoint } from "../../types/scenario";

interface ScenarioOverlayChartProps {
  points: ScenarioDifferencePoint[];
}

const WIDTH = 640;
const HEIGHT = 240;
const PADDING = 32;

export function ScenarioOverlayChart({ points }: ScenarioOverlayChartProps) {
  if (points.length === 0) {
    return <p className={styles.empty}>No scenario points to chart.</p>;
  }
  const values = points.flatMap((point) => [point.baseline, point.scenario]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (index: number) =>
    PADDING + (index / Math.max(points.length - 1, 1)) * (WIDTH - PADDING * 2);
  const y = (value: number) =>
    HEIGHT - PADDING - ((value - min) / span) * (HEIGHT - PADDING * 2);
  const baselinePath = points.map((p, i) => `${x(i)},${y(p.baseline)}`).join(" ");
  const scenarioPath = points.map((p, i) => `${x(i)},${y(p.scenario)}`).join(" ");

  return (
    <ChartContainer title="Baseline vs scenario">
      <ChartLegend
        items={[
          { label: "Baseline", color: CHART_COLORS.baseline },
          { label: "Scenario", color: CHART_COLORS.scenario },
        ]}
      />
      <svg
        className={styles.chart}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Baseline versus scenario"
      >
        <line x1={PADDING} y1={HEIGHT - PADDING} x2={WIDTH - PADDING} y2={HEIGHT - PADDING} stroke={CHART_COLORS.grid} />
        <polyline points={baselinePath} fill="none" stroke={CHART_COLORS.baseline} strokeWidth={2} />
        <polyline points={scenarioPath} fill="none" stroke={CHART_COLORS.scenario} strokeWidth={2} strokeDasharray="6 4" />
      </svg>
    </ChartContainer>
  );
}