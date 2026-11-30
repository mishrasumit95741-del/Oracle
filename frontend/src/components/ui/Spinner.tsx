import styles from "./ui.module.css";

interface SpinnerProps {
  label?: string;
}

export function Spinner({ label }: SpinnerProps) {
  return (
    <div
      style={{ display: "flex", alignItems: "center", gap: 12 }}
      role="status"
      aria-live="polite"
    >
      <span className={styles.spinner} aria-hidden="true" />
      {label ? <span>{label}</span> : null}
    </div>
  );
}