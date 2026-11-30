import ui from "../ui/ui.module.css";
import { formatNumber } from "../../lib/formatters";

interface BaselineComparisonTableProps {
  baselineMae: number;
  modelMae: number;
}

export function BaselineComparisonTable({ baselineMae, modelMae }: BaselineComparisonTableProps) {
  const improvement =
    baselineMae === 0 ? null : ((baselineMae - modelMae) / baselineMae) * 100;
  return (
    <table className={ui.table}>
      <thead>
        <tr>
          <th>Model</th>
          <th>MAE</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Baseline (naive)</td>
          <td>{formatNumber(baselineMae)}</td>
        </tr>
        <tr>
          <td>Selected model</td>
          <td>{formatNumber(modelMae)}</td>
        </tr>
        <tr>
          <td>Improvement</td>
          <td>{improvement === null ? "—" : `${improvement.toFixed(1)}%`}</td>
        </tr>
      </tbody>
    </table>
  );
}