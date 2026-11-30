import styles from "./DateRangeSummary.module.css";

interface DateRangeSummaryProps {
  rowCount: number;
  columnCount: number;
  dateStart: string | null;
  dateEnd: string | null;
}

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function DateRangeSummary({
  rowCount,
  columnCount,
  dateStart,
  dateEnd,
}: DateRangeSummaryProps) {
  return (
    <dl className={styles.summary}>
      <div>
        <dt>Rows</dt>
        <dd>{rowCount}</dd>
      </div>
      <div>
        <dt>Columns</dt>
        <dd>{columnCount}</dd>
      </div>
      <div>
        <dt>Date range</dt>
        <dd>
          {formatDate(dateStart)} → {formatDate(dateEnd)}
        </dd>
      </div>
    </dl>
  );
}