interface ExplanationLimitationsNoteProps {
  message?: string;
}

export function ExplanationLimitationsNote({
  message = "Feature importance is not available for naive baselines; this panel is a placeholder for model explainability.",
}: ExplanationLimitationsNoteProps) {
  return (
    <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)" }}>
      {message}
    </p>
  );
}