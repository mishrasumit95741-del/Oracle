import type { DatasetPreview } from "../../types/dataset";
import { DateRangeSummary } from "./DateRangeSummary";
import styles from "./DatasetPreviewTable.module.css";

interface DatasetPreviewTableProps {
  preview: DatasetPreview;
}

export function DatasetPreviewTable({ preview }: DatasetPreviewTableProps) {
  const shown = preview.rows.length;
  return (
    <section className={styles.wrapper}>
      <h2 className={styles.title}>Data preview</h2>
      <DateRangeSummary
        rowCount={preview.row_count}
        columnCount={preview.columns.length}
        dateStart={preview.date_start}
        dateEnd={preview.date_end}
      />
      <p className={styles.note}>
        Showing {shown} of {preview.row_count} rows (bounded preview).
      </p>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              {preview.columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.rows.map((row, index) => (
              <tr key={index}>
                {preview.columns.map((column) => (
                  <td key={column}>{row[column] ?? ""}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}