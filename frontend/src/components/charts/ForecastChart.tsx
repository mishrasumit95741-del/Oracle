import type { ForecastPoint } from "../../types/forecast";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { motion } from "framer-motion";

interface ForecastChartProps {
  points: ForecastPoint[];
  height?: number;
}

export function ForecastChart({ points, height = 320 }: ForecastChartProps) {
  if (points.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-oracle-border bg-oracle-panel text-oracle-muted text-sm">
        No forecast data to display.
      </div>
    );
  }

  const hasActuals = points.some((p) => p.actual !== null);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-xl border border-oracle-border bg-oracle-card shadow-sm"
    >
      <div className="p-4">
        <ResponsiveContainer width="100%" height={height}>
          <LineChart
            data={points}
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
          >
            <defs>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity="0.8" />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22D3EE" stopOpacity="0.8" />
                <stop offset="95%" stopColor="#22D3EE" stopOpacity="0" />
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
            <Legend
              verticalAlign="top"
              align="right"
              height={36}
              formatter={(value: string) => {
                const map: Record<string, string> = {
                  actual: "Actual",
                  predicted: "Predicted",
                };
                return map[value] ?? value;
              }}
              wrapperStyle={{ outline: "none" }}
            />
            {hasActuals ? (
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "#3B82F6" }}
                name="actual"
              />
            ) : null}
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#22D3EE"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
              activeDot={{ r: 4, fill: "#22D3EE" }}
              name="predicted"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
