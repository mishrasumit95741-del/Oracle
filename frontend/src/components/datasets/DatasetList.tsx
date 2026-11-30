import { Link } from "react-router-dom";
import type { DatasetListItem } from "../../api/datasetsApi";
import { LoadingState } from "../feedback/LoadingState";
import { ErrorState } from "../feedback/ErrorState";
import { EmptyState } from "../feedback/EmptyState";
import { routePaths } from "../../app/routePaths";
import styles from "./DatasetList.module.css";

interface DatasetListProps {
  datasets: DatasetListItem[];
  loading: boolean;
  error: string | null;
  onRequestDelete: (dataset: DatasetListItem) => void;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function formatSize(size?: number | null): string {
  if (size === undefined || size === null) {
    return "—";
  }
  if (size < 1024) {
    return `${size} B`;
  }
  return `${(size / 1024).toFixed(1)} KB`;
}

export function DatasetList({ datasets, loading, error, onRequestDelete }: DatasetListProps) {
  if (loading) {
    return <LoadingState label="Loading datasets..." />;
  }
  if (error) {
    return <ErrorState message={error} />;
  }
  if (datasets.length === 0) {
    return <EmptyState message="No datasets uploaded yet." />;
  }

  return (
    <div className={styles.tableWrapper}>
      <h2 className={styles.title}>Datasets</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Created</th>
            <th>Size</th>
            <th>File hash</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {datasets.map((dataset) => (
            <tr key={dataset.id}>
              <td>{dataset.name}</td>
              <td>{formatDate(dataset.created_at)}</td>
              <td>{formatSize(dataset.size)}</td>
              <td className={styles.hash}>{dataset.file_hash.slice(0, 12)}…</td>
              <td className={styles.actions}>
                <Link to={routePaths.datasetDetail(dataset.id)}>View</Link>
                <button type="button" onClick={() => onRequestDelete(dataset)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}