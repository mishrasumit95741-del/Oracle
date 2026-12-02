import type { ForecastRunListItem } from "../../types/forecast";
import { EmptyState } from "../feedback/EmptyState";
import styles from "./RunHistoryTable.module.css";

interface RunHistoryTableProps {
  runs: ForecastRunListItem[];
  selectedId?: string | null;
  onSelect?: (run: ForecastRunListItem) => void;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function RunHistoryTable({ runs, selectedId, onSelect }: RunHistoryTableProps) {
  if (runs.length === 0) {
    return <EmptyState message="No forecast runs yet." />;
  }
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Created</th>
          <th>Model</th>
          <th>Horizon</th>
          <th>Status</th>
          <th>MAE</th>
          <th>RMSE</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {runs.map((run) => (
          <tr
            key={run.id}
            className={selectedId === run.id ? styles.selected : undefined}
          >
            <td>{formatDate(run.created_at)}</td>
            <td>{run.model_name}</td>
            <td>{run.horizon}</td>
            <td>{run.status}</td>
            <td>{run.metrics_json ? run.metrics_json.mae.toFixed(2) : "—"}</td>
            <td>{run.metrics_json ? run.metrics_json.rmse.toFixed(2) : "—"}</td>
            <td>
              {onSelect ? (
                <button
                  type="button"
                  className={styles.view}
                  onClick={() => onSelect(run)}
                >
                  View
                </button>
              ) : null}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}