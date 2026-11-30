import type { ReactNode } from "react";
import { TopNav } from "./TopNav";
import { DemoBanner } from "../feedback/DemoBanner";
import { DEMO_MODE } from "../../demo/demoMode";
import styles from "./AppShell.module.css";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <TopNav />
      {DEMO_MODE ? <DemoBanner /> : null}
      <main className={styles.main}>{children}</main>
    </div>
  );
}