import type { ModelListItem } from "../../types/model";
import styles from "./ModelSelector.module.css";

interface ModelSelectorProps {
  models: ModelListItem[];
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function ModelSelector({ models, value, disabled, onChange }: ModelSelectorProps) {
  return (
    <label className={styles.field}>
      <span>Baseline model</span>
      <select
        className={styles.select}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        {models.map((model) => (
          <option key={model.id} value={model.id}>
            {model.name} ({model.algorithm})
          </option>
        ))}
      </select>
    </label>
  );
}