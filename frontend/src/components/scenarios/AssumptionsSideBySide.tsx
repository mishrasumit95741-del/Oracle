import { Card } from "../ui/Card";
import { formatNumber, formatSigned } from "../../lib/formatters";
import type { ScenarioResultSummary } from "../../types/scenario";

interface AssumptionsSideBySideProps {
  assumptions: Record<string, unknown> | null;
  summary: ScenarioResultSummary | null;
}

export function AssumptionsSideBySide({ assumptions, summary }: AssumptionsSideBySideProps) {
  const entries = assumptions ? Object.entries(assumptions) : [];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <Card title="Assumptions">
        {entries.length > 0 ? (
          <ul>
            {entries.map(([key, value]) => (
              <li key={key}>
                <strong>{key}</strong>: {String(value)}
              </li>
            ))}
          </ul>
        ) : (
          <p>No assumptions recorded.</p>
        )}
      </Card>
      <Card title="Result summary">
        {summary ? (
          <ul>
            <li>Points: {summary.point_count}</li>
            <li>Baseline mean: {formatNumber(summary.baseline_mean)}</li>
            <li>Scenario mean: {formatNumber(summary.scenario_mean)}</li>
            <li>Mean delta: {formatSigned(summary.mean_delta)}</li>
          </ul>
        ) : (
          <p>No summary available.</p>
        )}
      </Card>
    </div>
  );
}