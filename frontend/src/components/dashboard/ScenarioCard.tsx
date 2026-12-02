import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { ArrowRight, SlidersHorizontal, TrendingUp } from "lucide-react";
import { cn } from "../ui/cn";

interface ScenarioCardProps {
  id: string;
  name: string;
  baselineRunId: string;
  modelName: string;
  assumptions: Record<string, unknown>;
  status: "completed" | "pending" | "failed";
  createdAt: string;
  difference?: { absolute: number; relative: number };
  onView?: () => void;
}

export function ScenarioCard({
  name,
  baselineRunId,
  modelName,
  assumptions,
  status,
  difference,
  onView,
}: ScenarioCardProps) {
  const assumptionCount = Object.keys(assumptions).length;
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
            <SlidersHorizontal className="h-5 w-5 text-oracle-muted" />
            <Badge tone={status === "completed" ? "success" : status === "failed" ? "danger" : "warning"}>
              {status}
            </Badge>
          </div>
          {onView ? (
            <ArrowRight className="h-4 w-4 text-oracle-muted group-hover:text-oracle-primary transition-colors" />
          ) : null}
        </div>
        <h3 className="text-lg font-semibold text-oracle-text mb-2">{name}</h3>
        <div className="flex flex-col gap-1 mb-4">
          <span className="text-xs font-medium text-oracle-muted uppercase">Baseline run</span>
          <span className="text-sm text-oracle-muted truncate">{baselineRunId}</span>
          <span className="text-xs font-medium text-oracle-muted uppercase">Model</span>
          <span className="text-sm text-oracle-text">{modelName}</span>
          <span className="text-xs font-medium text-oracle-muted uppercase">Assumptions</span>
          <span className="text-sm text-oracle-text">{assumptionCount} modified</span>
        </div>
        {difference ? (
          <div className="p-3 rounded-xl border border-oracle-border bg-oracle-panel mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-oracle-muted uppercase">Absolute change</span>
              <span className={cn("text-sm font-semibold", difference.absolute >= 0 ? "text-oracle-success" : "text-oracle-danger")}>
                {difference.absolute >= 0 ? "+" : ""}{difference.absolute.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-oracle-muted uppercase">Relative change</span>
              <span className={cn("text-sm font-semibold", difference.relative >= 0 ? "text-oracle-success" : "text-oracle-danger")}>
                {difference.relative >= 0 ? "+" : ""}{difference.relative.toFixed(1)}%
              </span>
            </div>
          </div>
        ) : null}
        {onView && (
          <div className="flex items-center gap-2 text-xs font-medium text-oracle-primary">
            <TrendingUp className="h-4 w-4" /> Compare
          </div>
        )}
      </div>
    </Card>
  );
}
