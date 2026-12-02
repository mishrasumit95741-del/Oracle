import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { DemoBanner } from "../feedback/DemoBanner";
import { DEMO_MODE } from "../../demo/demoMode";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-oracle-bg text-oracle-text">
      <TopNav />
      <div className="flex flex-1 relative">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden relative z-0">
          {DEMO_MODE ? <DemoBanner /> : null}
          <div className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
