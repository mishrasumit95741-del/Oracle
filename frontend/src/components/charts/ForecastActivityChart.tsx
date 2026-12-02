import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Dot,
} from "recharts";
import { motion } from "framer-motion";

interface ActivityPoint {
  timestamp: string;
  count: number;
  status: "completed" | "pending" | "failed";
}

interface ForecastActivityChartProps {
  data: ActivityPoint[];
  height?: number;
}

const statusColors: Record<string, string> = {
  completed: "#10B981",
  pending: "#F59E0B",
  failed: "#EF4444",
};

export function ForecastActivityChart({ data, height = 280 }: ForecastActivityChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-oracle-border bg-oracle-panel text-oracle-muted text-sm">
        No forecast activity recorded.
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-xl border border-oracle-border bg-oracle-card shadow-sm"
    >
      <div className="p-4">
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" vertical={false} />
            <XAxis
              dataKey="timestamp"
              tick={{ fontSize: 11, fill: "#64748B" }}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value: string) => value.slice(0, 16)}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748B" }}
              axisLine={false}
              tickMargin={8}
              width={50}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#17243A",
                border: "1px solid #1F2A44",
                color: "#F8FAFC",
                fontSize: 12,
                borderRadius: 8,
                boxShadow: "0 10px 30px -10px rgb(0 0 0 / 0.6)",
              }}
              itemStyle={{ color: "#F8FAFC", fontSize: 12, marginBottom: 4 }}
              labelStyle={{ color: "#94A3B8", fontSize: 11, fontWeight: 600 }}
              separator={": "}
            />
            <Legend
              verticalAlign="top"
              align="right"
              height={36}
              wrapperStyle={{ outline: "none" }}
            />
            {data.map((point) => (
              <Line
                key={point.timestamp}
                dataKey="count"
                stroke={statusColors[point.status]}
                strokeWidth={2}
                dot={false}
                name={point.status}
              />
            ))}
            <Dot fill="#3B82F6" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
