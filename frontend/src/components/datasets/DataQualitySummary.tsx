import type { QualityReport } from "../../types/qualityReport";
import { MissingValuesSummary } from "./MissingValuesSummary";
import styles from "./DataQualitySummary.module.css";

interface DataQualitySummaryProps {
  report: QualityReport;
}

export function DataQualitySummary({ report }: DataQualitySummaryProps) {
  const statusLabel = report.is_valid ? "Ready for forecasting" : "Needs correction";
  return (
    <section className={styles.wrapper}>
      <h2 className={styles.title}>Data quality</h2>
      <p
        className={report.is_valid ? styles.ready : styles.needsWork}
        role="status"
      >
        {statusLabel}
      </p>

      <dl className={styles.metrics}>
        <div>
          <dt>Duplicate timestamps</dt>
          <dd>{report.duplicate_timestamps}</dd>
        </div>
        <div>
          <dt>Irregular intervals</dt>
          <dd>{report.irregular_intervals}</dd>
        </div>
        <div>
          <dt>Non-numeric target columns</dt>
          <dd>{report.non_numeric_features.length}</dd>
        </div>
      </dl>

      {report.warnings.length > 0 ? (
        <ul className={styles.warnings}>
          {report.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      ) : (
        <p className={styles.ok}>No quality warnings.</p>
      )}

      <MissingValuesSummary items={report.missing_values} />
    </section>
  );
}