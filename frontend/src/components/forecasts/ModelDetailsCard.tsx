import type { ForecastRunDetail } from "../../types/forecast";
import type { ColumnMapping } from "../../types/dataset";
import styles from "./ModelDetailsCard.module.css";

interface ModelDetailsCardProps {
  run: ForecastRunDetail;
  datasetName?: string;
  mapping?: ColumnMapping | null;
}

export function ModelDetailsCard({ run, datasetName, mapping }: ModelDetailsCardProps) {
  return (
    <div className={styles.card}>
      <h2 className={styles.title}>Baseline model details</h2>
      <dl className={styles.list}>
        <dt>Model</dt>
        <dd>
          {run.model_name} ({run.algorithm})
        </dd>
        <dt>Dataset</dt>
        <dd>{datasetName ?? run.dataset_version_id}</dd>
        <dt>Dataset version</dt>
        <dd className={styles.mono}>{run.dataset_version_id}</dd>
        <dt>Mapping</dt>
        <dd>
          {mapping
            ? `${mapping.timestamp} → ${mapping.target}${
                mapping.features.length > 0
                  ? ` · features: ${mapping.features.join(", ")}`
                  : ""
              }`
            : "Not available"}
        </dd>
        <dt>Horizon</dt>
        <dd>{run.horizon}</dd>
        <dt>Status</dt>
        <dd>{run.status}</dd>
        <dt>Run timestamp</dt>
        <dd>{new Date(run.created_at).toLocaleString()}</dd>
      </dl>
    </div>
  );
}