import { TextField } from "../ui/TextField";

interface AssumptionEditorProps {
  scale: string;
  delta: string;
  onScaleChange: (value: string) => void;
  onDeltaChange: (value: string) => void;
}

export function AssumptionEditor({
  scale,
  delta,
  onScaleChange,
  onDeltaChange,
}: AssumptionEditorProps) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <TextField
        label="Scale (multiplier)"
        name="assumption-scale"
        type="number"
        step="0.1"
        value={scale}
        onChange={(event) => onScaleChange(event.target.value)}
      />
      <TextField
        label="Delta (additive)"
        name="assumption-delta"
        type="number"
        value={delta}
        onChange={(event) => onDeltaChange(event.target.value)}
      />
    </div>
  );
}