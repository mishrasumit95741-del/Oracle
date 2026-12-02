import type { ReactNode } from "react";
import styles from "./charts.module.css";

interface ChartContainerProps {
  title?: string;
  children: ReactNode;
}

export function ChartContainer({ title, children }: ChartContainerProps) {
  return (
    <div className={styles.wrapper}>
      {title ? <h4 className={styles.title}>{title}</h4> : null}
      {children}
    </div>
  );
}