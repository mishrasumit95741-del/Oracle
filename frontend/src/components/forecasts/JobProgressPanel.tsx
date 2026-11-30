import { Card } from "../ui/Card";
import { JobStatusBadge } from "./JobStatusBadge";

interface JobProgressPanelProps {
  status: string;
  progress?: number | null;
}

export function JobProgressPanel({ status, progress }: JobProgressPanelProps) {
  const clamped =
    progress === null || progress === undefined
      ? null
      : Math.max(0, Math.min(100, progress));
  return (
    <Card title="Job progress">
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <JobStatusBadge status={status} />
        {clamped !== null ? <span>{clamped}%</span> : null}
      </div>
      <div
        style={{
          marginTop: 8,
          height: 10,
          background: "#f3f4f6",
          borderRadius: 6,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${clamped ?? 0}%`,
            height: "100%",
            background: "var(--color-primary)",
          }}
        />
      </div>
    </Card>
  );
}