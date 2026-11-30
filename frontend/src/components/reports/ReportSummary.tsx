import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { formatNumber } from "../../lib/formatters";
import type { ReportSummary as ReportSummaryData } from "../../types/report";

interface ReportSummaryProps {
  report: ReportSummaryData;
}

export function ReportSummary({ report }: ReportSummaryProps) {
  const { metadata } = report;
  return (
    <Card title="Report summary">
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <Badge tone="success">{`${metadata.horizon}-step horizon`}</Badge>
        {metadata.metrics ? (
          <>
            <Badge>{`MAE ${formatNumber(metadata.metrics.mae)}`}</Badge>
            <Badge>{`RMSE ${formatNumber(metadata.metrics.rmse)}`}</Badge>
          </>
        ) : (
          <Badge tone="warning">No metrics</Badge>
        )}
      </div>
      <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: 13 }}>
        Sections: {report.sections.join(", ")}
      </p>
    </Card>
  );
}