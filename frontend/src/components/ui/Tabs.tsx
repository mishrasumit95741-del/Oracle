import type { ReactNode } from "react";
import styles from "./ui.module.css";

export interface TabItem {
  key: string;
  label: string;
  content: ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
}

export function Tabs({ tabs, activeKey, onChange }: TabsProps) {
  const active = tabs.find((tab) => tab.key === activeKey) ?? tabs[0];
  return (
    <div>
      <div className={styles.tabs} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={tab.key === active?.key}
            className={`${styles.tab} ${tab.key === active?.key ? styles.tabActive : ""}`}
            onClick={() => onChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div style={{ paddingTop: 12 }} role="tabpanel">
        {active?.content}
      </div>
    </div>
  );
}