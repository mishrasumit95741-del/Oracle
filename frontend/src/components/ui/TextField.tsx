import type { InputHTMLAttributes } from "react";
import styles from "./ui.module.css";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string | null;
}

export function TextField({ label, error, id, ...rest }: TextFieldProps) {
  const inputId = id ?? rest.name;
  return (
    <label className={styles.field} htmlFor={inputId}>
      {label ? <span>{label}</span> : null}
      <input id={inputId} className={styles.input} {...rest} />
      {error ? <p className={styles.errorText}>{error}</p> : null}
    </label>
  );
}