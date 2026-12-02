import ui from "../ui/ui.module.css";
import { formatNumber, formatSigned, formatPercent } from "../../lib/formatters";
import type { ScenarioDifferencePoint } from "../../types/scenario";

interface ScenarioDifferenceTableProps {
  points: ScenarioDifferencePoint[];
  meanAbsolute?: number | null;
  meanPercentage?: number | null;
}

export function ScenarioDifferenceTable({
  points,
  meanAbsolute,
  meanPercentage,
}: ScenarioDifferenceTableProps) {
  return (
    <div>
      <table className={ui.table}>
        <thead>
          <tr>
            <th>#</th>
            <th>Baseline</th>
            <th>Scenario</th>
            <th>Absolute Δ</th>
            <th>Percent Δ</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point, index) => (
            <tr key={index}>
              <td>{index + 1}</td>
              <td>{formatNumber(point.baseline)}</td>
              <td>{formatNumber(point.scenario)}</td>
              <td>{formatSigned(point.absolute_diff)}</td>
              <td>
                {point.percentage_diff === null || point.percentage_diff === undefined
                  ? "—"
                  : formatPercent(point.percentage_diff)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={ui.muted}>
        Mean absolute difference: {formatSigned(meanAbsolute)} · Mean percent
        difference: {meanPercentage === null || meanPercentage === undefined
          ? "—"
          : formatPercent(meanPercentage)}
      </p>
    </div>
  );
}