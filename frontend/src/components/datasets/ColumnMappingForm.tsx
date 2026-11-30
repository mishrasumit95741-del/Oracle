import { useMemo, useState, type FormEvent } from "react";
import type { ColumnInfo, ColumnMapping } from "../../types/dataset";
import styles from "./ColumnMappingForm.module.css";

interface ColumnMappingFormProps {
  columns: ColumnInfo[];
  initialMapping?: ColumnMapping | null;
  saving?: boolean;
  onSave: (mapping: ColumnMapping) => Promise<void> | void;
}

function inferInitialMapping(columns: ColumnInfo[]): ColumnMapping {
  const timestamp =
    columns.find((column) => column.inferred_type === "timestamp")?.name ??
    columns[0]?.name ??
    "";
  const target =
    columns.find(
      (column) => column.inferred_type === "numeric" && column.name !== timestamp
    )?.name ??
    columns.find((column) => column.name !== timestamp)?.name ??
    "";
  const features = columns
    .map((column) => column.name)
    .filter((name) => name !== timestamp && name !== target);
  return { timestamp, target, features };
}

export function ColumnMappingForm({
  columns,
  initialMapping,
  saving = false,
  onSave,
}: ColumnMappingFormProps) {
  const [mapping, setMapping] = useState<ColumnMapping>(
    () => initialMapping ?? inferInitialMapping(columns)
  );
  const [submitted, setSubmitted] = useState(false);

  const errors = useMemo(() => {
    const list: string[] = [];
    if (!mapping.timestamp) {
      list.push("Select a timestamp column");
    }
    if (!mapping.target) {
      list.push("Select a target column");
    }
    if (mapping.timestamp && mapping.timestamp === mapping.target) {
      list.push("Timestamp and target columns must differ");
    }
    if (new Set(mapping.features).size !== mapping.features.length) {
      list.push("Feature columns must be unique");
    }
    for (const feature of mapping.features) {
      if (feature === mapping.timestamp || feature === mapping.target) {
        list.push(`Column "${feature}" cannot be both a feature and timestamp/target`);
      }
    }
    return list;
  }, [mapping]);

  const toggleFeature = (name: string) => {
    setMapping((current) => ({
      ...current,
      features: current.features.includes(name)
        ? current.features.filter((feature) => feature !== name)
        : [...current.features, name],
    }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (errors.length > 0) {
      return;
    }
    await onSave(mapping);
  };

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <h2 className={styles.title}>Column mapping</h2>
      <div className={styles.grid}>
        <label className={styles.field}>
          <span>Timestamp column</span>
          <select
            className={styles.select}
            value={mapping.timestamp}
            onChange={(event) =>
              setMapping((current) => ({ ...current, timestamp: event.target.value }))
            }
          >
            {columns.map((column) => (
              <option key={column.name} value={column.name}>
                {column.name} ({column.inferred_type})
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>Target column</span>
          <select
            className={styles.select}
            value={mapping.target}
            onChange={(event) =>
              setMapping((current) => ({ ...current, target: event.target.value }))
            }
          >
            {columns.map((column) => (
              <option key={column.name} value={column.name}>
                {column.name} ({column.inferred_type})
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className={styles.features}>
        <legend>Optional feature columns</legend>
        {columns.map((column) => (
          <label key={column.name} className={styles.feature}>
            <input
              type="checkbox"
              checked={mapping.features.includes(column.name)}
              onChange={() => toggleFeature(column.name)}
            />
            <span>{column.name}</span>
          </label>
        ))}
      </fieldset>

      {submitted && errors.length > 0 ? (
        <ul className={styles.errors} role="alert">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : null}

      <button type="submit" className={styles.save} disabled={saving}>
        {saving ? "Saving..." : "Save mapping"}
      </button>
    </form>
  );
}