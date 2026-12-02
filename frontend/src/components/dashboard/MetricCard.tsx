import { Card } from "../ui/Card";
import { StatBadge } from "../ui/Badge";
import { cn } from "../ui/cn";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  icon: React.ElementType;
  color?: "blue" | "cyan" | "violet" | "success" | "warning";
}

const colorClasses: Record<string, string> = {
  blue: "bg-oracle-blue/10 text-oracle-blue border-oracle-blue/20",
  cyan: "bg-oracle-cyan/10 text-oracle-cyan border-oracle-cyan/20",
  violet: "bg-oracle-violet/10 text-oracle-violet border-oracle-violet/20",
  success: "bg-oracle-success/10 text-oracle-success border-oracle-success/20",
  warning: "bg-oracle-warning/10 text-oracle-warning border-oracle-warning/20",
};

export function MetricCard({
  title,
  value,
  subtitle,
  trend,
  trendLabel,
  icon: Icon,
  color = "blue",
}: MetricCardProps) {
  return (
    <Card
      className="group hover:border-oracle-primary/40 transition-all duration-300"
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div
            className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center",
              colorClasses[color]
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          {trend && trendLabel ? (
            <StatBadge
              value={trend === "up" ? "▲" : trend === "down" ? "▼" : "—"}
              label={trendLabel}
              trend={trend}
              className="text-xs"
            />
          ) : null}
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-2xl font-bold text-oracle-text">{value}</span>
          <span className="text-sm font-medium text-oracle-text tracking-tight">{title}</span>
          {subtitle ? (
            <span className="text-xs text-oracle-muted">{subtitle}</span>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
