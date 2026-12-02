import { FeatureImportanceChart, type FeatureImportanceEntry } from "../charts/FeatureImportanceChart";

interface FeatureImportancePanelProps {
  data: FeatureImportanceEntry[];
}

export function FeatureImportancePanel({ data }: FeatureImportancePanelProps) {
  return <FeatureImportanceChart data={data} />;
}