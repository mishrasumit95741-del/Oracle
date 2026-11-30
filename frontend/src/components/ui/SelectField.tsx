import type { SelectHTMLAttributes } from "react";
import styles from "./ui.module.css";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function SelectField({ label, options, id, ...rest }: SelectFieldProps) {
  const selectId = id ?? rest.name;
  return (
    <label className={styles.field} htmlFor={selectId}>
      {label ? <span>{label}</span> : null}
      <select id={selectId} className={styles.input} {...rest}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}