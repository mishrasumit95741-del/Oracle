import { Card } from "../ui/Card";

interface DatasetCountCardProps {
  count: number;
}

export function DatasetCountCard({ count }: DatasetCountCardProps) {
  return (
    <Card>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontSize: 28, fontWeight: 600 }}>{count}</span>
        <span style={{ color: "var(--color-text-muted)", fontSize: 13 }}>Datasets</span>
      </div>
    </Card>
  );
}