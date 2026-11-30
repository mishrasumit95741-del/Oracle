import type { MissingValuesSummary as MissingValuesSummaryType } from "../../types/qualityReport";
import styles from "./MissingValuesSummary.module.css";

interface MissingValuesSummaryProps {
  items: MissingValuesSummaryType[];
}

export function MissingValuesSummary({ items }: MissingValuesSummaryProps) {
  if (items.length === 0) {
    return <p className={styles.empty}>No missing values detected.</p>;
  }
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Column</th>
          <th>Missing</th>
          <th>Percent</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.column}>
            <td>{item.column}</td>
            <td>{item.count}</td>
            <td>{item.percentage}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}