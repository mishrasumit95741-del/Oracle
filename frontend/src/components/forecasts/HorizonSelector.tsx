import styles from "./HorizonSelector.module.css";

interface HorizonSelectorProps {
  value: number;
  max?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export function HorizonSelector({
  value,
  max = 48,
  disabled,
  onChange,
}: HorizonSelectorProps) {
  return (
    <label className={styles.field}>
      <span>Forecast horizon (hours)</span>
      <input
        type="number"
        className={styles.input}
        min={1}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}