import { Badge, statusTone } from "../ui/Badge";

interface JobStatusBadgeProps {
  status: string;
}

export function JobStatusBadge({ status }: JobStatusBadgeProps) {
  return <Badge tone={statusTone(status)}>{status}</Badge>;
}