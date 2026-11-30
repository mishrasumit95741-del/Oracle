import { Button } from "../ui/Button";
import { SelectField } from "../ui/SelectField";
import { TextField } from "../ui/TextField";
import ui from "../ui/ui.module.css";
import type { DatasetListItem } from "../../api/datasetsApi";
import type { ModelListItem } from "../../types/model";

interface ForecastConfigFormProps {
  datasets: DatasetListItem[];
  models: ModelListItem[];
  datasetId: string;
  modelId: string;
  horizon: number;
  disabled?: boolean;
  canRun: boolean;
  onDatasetChange: (value: string) => void;
  onModelChange: (value: string) => void;
  onHorizonChange: (value: number) => void;
  onStart: () => void;
}

export function ForecastConfigForm({
  datasets,
  models,
  datasetId,
  modelId,
  horizon,
  disabled,
  canRun,
  onDatasetChange,
  onModelChange,
  onHorizonChange,
  onStart,
}: ForecastConfigFormProps) {
  return (
    <div className={ui.card}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <SelectField
          label="Dataset"
          name="forecast-dataset"
          value={datasetId}
          disabled={disabled}
          onChange={(event) => onDatasetChange(event.target.value)}
          options={
            datasets.length > 0
              ? [
                  { value: "", label: "Select a dataset" },
                  ...datasets.map((dataset) => ({ value: dataset.id, label: dataset.name })),
                ]
              : [{ value: "", label: "No datasets" }]
          }
        />
        <SelectField
          label="Baseline model"
          name="forecast-model"
          value={modelId}
          disabled={disabled}
          onChange={(event) => onModelChange(event.target.value)}
          options={
            models.length > 0
              ? models.map((model) => ({ value: model.id, label: `${model.name} (${model.algorithm})` }))
              : [{ value: "", label: "No models" }]
          }
        />
        <TextField
          label="Horizon"
          name="forecast-horizon"
          type="number"
          min={1}
          value={String(horizon)}
          disabled={disabled}
          onChange={(event) => onHorizonChange(Number(event.target.value) || 0)}
        />
      </div>
      <div style={{ marginTop: 12 }}>
        <Button onClick={onStart} disabled={disabled || !canRun}>
          Start baseline forecast
        </Button>
      </div>
    </div>
  );
}