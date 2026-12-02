import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { motion } from "framer-motion";

interface ModelMetric {
  model: string;
  mae: number;
  rmse: number;
}

interface ModelComparisonChartProps {
  data: ModelMetric[];
  height?: number;
}

export function ModelComparisonChart({ data, height = 280 }: ModelComparisonChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-oracle-border bg-oracle-panel text-oracle-muted text-sm">
        No model performance data available.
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
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" vertical={false} />
            <XAxis
              dataKey="model"
              tick={{ fontSize: 11, fill: "#64748B" }}
              axisLine={false}
              tickMargin={8}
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
            <Bar dataKey="mae" fill="#3B82F6" radius={[4, 4, 0, 0]} name="MAE" />
            <Bar dataKey="rmse" fill="#22D3EE" radius={[4, 4, 0, 0]} name="RMSE" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
