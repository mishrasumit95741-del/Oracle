import type { DatasetDetail } from "../../api/datasetsApi";
import styles from "./DatasetProvenanceCard.module.css";

export function DatasetProvenanceCard({ dataset }: { dataset: DatasetDetail }) {
  return (
    <div className={styles.card}>
      <h2 className={styles.title}>Provenance</h2>
      <dl className={styles.list}>
        <dt>Original filename</dt>
        <dd>{dataset.name}</dd>
        <dt>Source</dt>
        <dd>{dataset.source}</dd>
        <dt>Stored file</dt>
        <dd className={styles.mono}>{dataset.file_path}</dd>
        <dt>SHA-256</dt>
        <dd className={styles.mono}>{dataset.file_hash}</dd>
        <dt>Created</dt>
        <dd>{new Date(dataset.created_at).toLocaleString()}</dd>
        <dt>Updated</dt>
        <dd>{new Date(dataset.updated_at).toLocaleString()}</dd>
      </dl>
    </div>
  );
}