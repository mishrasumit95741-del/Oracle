import styles from "./UploadProgress.module.css";

export function UploadProgress({ label = "Uploading..." }: { label?: string }) {
  return (
    <div className={styles.progress} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}