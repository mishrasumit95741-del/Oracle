import { Card } from "../ui/Card";
import { formatDateTime } from "../../lib/dates";
import type { ReportMetadata } from "../../types/report";

interface ProvenanceSectionProps {
  metadata: ReportMetadata;
}

export function ProvenanceSection({ metadata }: ProvenanceSectionProps) {
  return (
    <Card title="Provenance">
      <ul>
        <li>Run: {metadata.run_id.slice(0, 8)}</li>
        <li>Dataset version: {metadata.dataset_version_id.slice(0, 8)}</li>
        <li>Model: {metadata.model_id.slice(0, 8)}</li>
        <li>Horizon: {metadata.horizon}</li>
        <li>Generated: {formatDateTime(metadata.generated_at)}</li>
      </ul>
    </Card>
  );
}