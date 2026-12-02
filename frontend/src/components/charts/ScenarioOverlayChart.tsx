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
import type { ScenarioDifferencePoint } from "../../types/scenario";

interface ScenarioOverlayChartProps {
  points: ScenarioDifferencePoint[];
  height?: number;
}

export function ScenarioOverlayChart({ points, height = 320 }: ScenarioOverlayChartProps) {
  if (points.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-oracle-border bg-oracle-panel text-oracle-muted text-sm">
        No scenario data to display.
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
          <LineChart data={points} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <defs>
              <linearGradient id="colorBaseline" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity="0.8" />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="colorScenario" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity="0.8" />
                <stop offset="95%" stopColor="#F59E0B" stopOpacity="0" />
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
                  baseline: "Baseline",
                  scenario: "Scenario",
                };
                return map[value] ?? value;
              }}
              wrapperStyle={{ outline: "none" }}
            />
            <Line
              type="monotone"
              dataKey="baseline"
              stroke="#3B82F6"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#3B82F6" }}
              name="baseline"
            />
            <Line
              type="monotone"
              dataKey="scenario"
              stroke="#F59E0B"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
              activeDot={{ r: 4, fill: "#F59E0B" }}
              name="scenario"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
