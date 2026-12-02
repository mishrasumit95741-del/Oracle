import {
  ResponsiveContainer,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
} from "recharts";
import { motion } from "framer-motion";

interface DemandPoint {
  timestamp: string;
  demand: number;
}

interface DemandTrendChartProps {
  data: DemandPoint[];
  height?: number;
}

export function DemandTrendChart({ data, height = 280 }: DemandTrendChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-oracle-border bg-oracle-panel text-oracle-muted text-sm">
        No demand data available.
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
            <defs>
              <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity="0.6" />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity="0" />
              </linearGradient>
            </defs>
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
            <Area
              type="monotone"
              dataKey="demand"
              stroke="#3B82F6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorDemand)"
              dot={false}
              activeDot={{ r: 4, fill: "#3B82F6" }}
              name="Demand"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
