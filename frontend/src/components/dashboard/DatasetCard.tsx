import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { formatShortDate } from "../../lib/dates";
import { ArrowRight, FileText } from "lucide-react";
import { cn } from "../ui/cn";

interface DatasetCardProps {
  id: string;
  name: string;
  createdAt: string;
  rowCount?: number | null;
  status?: "validated" | "pending" | "error";
  onView?: () => void;
}

export function DatasetCard({
  id,
  name,
  createdAt,
  rowCount,
  status = "validated",
  onView,
}: DatasetCardProps) {
  return (
    <Card
      className={cn(
        "group hover:border-oracle-primary/40 transition-all duration-300",
        onView && "cursor-pointer"
      )}
      onClick={onView}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-oracle-muted" />
            <Badge tone={status === "validated" ? "success" : status === "pending" ? "warning" : "danger"}>
              {status}
            </Badge>
          </div>
          {onView ? (
            <ArrowRight className="h-4 w-4 text-oracle-muted group-hover:text-oracle-primary transition-colors" />
          ) : null}
        </div>
        <h3 className="text-lg font-semibold text-oracle-text mb-2">{name}</h3>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="flex flex-col gap-1">
            <span className="text-oracle-muted">Uploaded</span>
            <span className="text-oracle-text">{formatShortDate(createdAt)}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-oracle-muted">Rows</span>
            <span className="text-oracle-text">
              {rowCount != null ? new Intl.NumberFormat().format(rowCount) : "—"}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-oracle-muted">ID</span>
            <span className="text-oracle-muted text-xs truncate">{id}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
