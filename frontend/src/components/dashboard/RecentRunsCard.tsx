import { Card } from "../ui/Card";
import { Badge, statusTone } from "../ui/Badge";
import { formatShortDate } from "../../lib/dates";
import type { ForecastRunListItem } from "../../types/forecast";

interface RecentRunsCardProps {
  runs: ForecastRunListItem[];
}

export function RecentRunsCard({ runs }: RecentRunsCardProps) {
  return (
    <Card title="Recent runs">
      {runs.length === 0 ? (
        <p style={{ color: "var(--color-text-muted)", margin: 0 }}>No forecast runs yet.</p>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {runs.slice(0, 5).map((run) => (
            <li
              key={run.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px 0",
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <span>{run.model_name}</span>
              <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Badge tone={statusTone(run.status)}>{run.status}</Badge>
                <span style={{ color: "var(--color-text-muted)", fontSize: 12 }}>
                  {formatShortDate(run.created_at)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}