interface UncertaintyNoteProps {
  message?: string;
}

export function UncertaintyNote({
  message = "Baseline forecasts do not produce prediction intervals; treat point forecasts as indicative only.",
}: UncertaintyNoteProps) {
  return (
    <p
      style={{
        border: "1px solid var(--color-border)",
        background: "var(--color-surface)",
        padding: 8,
        borderRadius: 6,
        margin: 0,
        fontSize: 13,
        color: "var(--color-text-muted)",
      }}
    >
      {message}
    </p>
  );
}