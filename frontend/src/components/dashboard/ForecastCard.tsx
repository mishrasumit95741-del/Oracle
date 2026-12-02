import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { ArrowRight, Activity, BarChart3 } from "lucide-react";
import { cn } from "../ui/cn";
import { formatShortDate } from "../../lib/dates";

interface ForecastCardProps {
  id: string;
  modelName: string;
  algorithm: string;
  horizon: number;
  status: "completed" | "pending" | "failed" | "running";
  mae?: number | null;
  rmse?: number | null;
  createdAt: string;
  onView?: () => void;
}

export function ForecastCard({
  modelName,
  algorithm,
  horizon,
  status,
  mae,
  rmse,
  createdAt,
  onView,
}: ForecastCardProps) {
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
            <Activity className="h-5 w-5 text-oracle-muted" />
            <Badge tone={status === "completed" ? "success" : status === "failed" ? "danger" : "warning"}>
              {status}
            </Badge>
          </div>
          {onView ? (
            <ArrowRight className="h-4 w-4 text-oracle-muted group-hover:text-oracle-primary transition-colors" />
          ) : null}
        </div>
        <div className="flex flex-col gap-1 mb-4">
          <span className="text-lg font-semibold text-oracle-text">{modelName}</span>
          <span className="text-xs text-oracle-muted">{algorithm}</span>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-3 rounded-xl border border-oracle-border bg-oracle-panel">
            <span className="text-xs font-medium text-oracle-muted uppercase">Horizon</span>
            <span className="text-sm font-semibold text-oracle-text">{horizon} steps</span>
          </div>
          <div className="p-3 rounded-xl border border-oracle-border bg-oracle-panel">
            <span className="text-xs font-medium text-oracle-muted uppercase">Created</span>
            <span className="text-sm font-semibold text-oracle-text">{formatShortDate(createdAt)}</span>
          </div>
        </div>
        {mae != null || rmse != null ? (
          <div className="grid grid-cols-2 gap-4 mb-4">
            {mae != null && (
              <div className="p-3 rounded-xl border border-oracle-border bg-oracle-panel">
                <span className="text-xs font-medium text-oracle-muted uppercase">MAE</span>
                <span className="text-sm font-semibold text-oracle-cyan">{mae.toFixed(2)}</span>
              </div>
            )}
            {rmse != null && (
              <div className="p-3 rounded-xl border border-oracle-border bg-oracle-panel">
                <span className="text-xs font-medium text-oracle-muted uppercase">RMSE</span>
                <span className="text-sm font-semibold text-oracle-cyan">{rmse.toFixed(2)}</span>
              </div>
            )}
          </div>
        ) : null}
        {onView && (
          <div className="flex items-center gap-2 text-xs font-medium text-oracle-primary">
            <BarChart3 className="h-4 w-4" /> View results
          </div>
        )}
      </div>
    </Card>
  );
}
