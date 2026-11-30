interface FeatureSelectorProps {
  features: string[];
  selected: string[];
  disabled?: boolean;
  onChange: (selected: string[]) => void;
}

export function FeatureSelector({ features, selected, disabled, onChange }: FeatureSelectorProps) {
  const toggle = (feature: string) => {
    if (selected.includes(feature)) {
      onChange(selected.filter((item) => item !== feature));
    } else {
      onChange([...selected, feature]);
    }
  };

  if (features.length === 0) {
    return <p style={{ margin: 0, color: "var(--color-text-muted)" }}>No feature columns detected.</p>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {features.map((feature) => (
        <label key={feature} style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input
            type="checkbox"
            checked={selected.includes(feature)}
            disabled={disabled}
            onChange={() => toggle(feature)}
          />
          {feature}
        </label>
      ))}
    </div>
  );
}