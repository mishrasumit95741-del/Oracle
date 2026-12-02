import type { ReactNode } from "react";
import styles from "./ui.module.css";

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Card({ title, children, className }: CardProps) {
  return (
    <section className={`${styles.card} ${className ?? ""}`}>
      {title ? <h3 className={styles.cardTitle}>{title}</h3> : null}
      {children}
    </section>
  );
}