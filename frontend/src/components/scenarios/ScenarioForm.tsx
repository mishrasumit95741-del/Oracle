import { useState } from "react";
import { Button } from "../ui/Button";
import { TextField } from "../ui/TextField";
import { SelectField } from "../ui/SelectField";
import ui from "../ui/ui.module.css";
import type { ModelListItem } from "../../types/model";
import type { ForecastRunListItem } from "../../types/forecast";
import type { ScenarioCreate } from "../../types/scenario";

interface ScenarioFormProps {
  runs: ForecastRunListItem[];
  models: ModelListItem[];
  submitting: boolean;
  onSubmit: (payload: ScenarioCreate) => void;
}

export function ScenarioForm({ runs, models, submitting, onSubmit }: ScenarioFormProps) {
  const [name, setName] = useState("");
  const [runId, setRunId] = useState(runs[0]?.id ?? "");
  const [modelId, setModelId] = useState(models[0]?.id ?? "");
  const [scale, setScale] = useState("1.1");
  const [delta, setDelta] = useState("0");

  const canSubmit = name.trim() !== "" && runId !== "" && modelId !== "" && !submitting;

  const handleSubmit = () => {
    if (!canSubmit) {
      return;
    }
    const assumptions: Record<string, unknown> = {};
    const scaleValue = Number(scale);
    const deltaValue = Number(delta);
    if (!Number.isNaN(scaleValue) && scaleValue !== 1) {
      assumptions.scale = scaleValue;
    }
    if (!Number.isNaN(deltaValue) && deltaValue !== 0) {
      assumptions.delta = deltaValue;
    }
    if (Object.keys(assumptions).length === 0) {
      assumptions.scale = 1.1;
    }
    onSubmit({ name: name.trim(), run_id: runId, model_id: modelId, assumptions_json: assumptions });
    setName("");
  };

  return (
    <div className={ui.card}>
      <div className={ui.field}>
        <TextField
          label="Scenario name"
          name="scenario-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. High demand"
        />
      </div>
      <div className={ui.field}>
        <SelectField
          label="Baseline run"
          name="scenario-run"
          value={runId}
          onChange={(event) => setRunId(event.target.value)}
          options={
            runs.length > 0
              ? runs.map((run) => ({
                  value: run.id,
                  label: `${run.model_name} · h${run.horizon}`,
                }))
              : [{ value: "", label: "No runs available" }]
          }
        />
      </div>
      <div className={ui.field}>
        <SelectField
          label="Model"
          name="scenario-model"
          value={modelId}
          onChange={(event) => setModelId(event.target.value)}
          options={
            models.length > 0
              ? models.map((model) => ({ value: model.id, label: model.name }))
              : [{ value: "", label: "No models" }]
          }
        />
      </div>
      <div className={ui.field}>
        <TextField
          label="Scale (multiplier)"
          name="scenario-scale"
          type="number"
          step="0.1"
          value={scale}
          onChange={(event) => setScale(event.target.value)}
        />
      </div>
      <div className={ui.field}>
        <TextField
          label="Delta (additive)"
          name="scenario-delta"
          type="number"
          value={delta}
          onChange={(event) => setDelta(event.target.value)}
        />
      </div>
      <Button onClick={handleSubmit} disabled={!canSubmit}>
        {submitting ? "Creating..." : "Create scenario"}
      </Button>
    </div>
  );
}