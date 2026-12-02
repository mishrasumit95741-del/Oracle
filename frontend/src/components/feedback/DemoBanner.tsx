import { DEMO_CREDENTIALS } from "../../demo/demoMode";
import styles from "./DemoBanner.module.css";

export function DemoBanner() {
  return (
    <div className={styles.banner} role="note">
      <strong>Demo mode</strong>
      <span>Data stays only in this browser. No backend, database or external service is used.</span>
      <span className={styles.credentials}>
        Demo login: {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
      </span>
    </div>
  );
}