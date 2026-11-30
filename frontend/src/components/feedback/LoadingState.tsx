export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{ display: "flex", alignItems: "center", gap: 8, padding: 12 }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 14,
          height: 14,
          border: "2px solid #cbd5e1",
          borderTopColor: "#2563eb",
          borderRadius: "50%",
          display: "inline-block",
        }}
      />
      <span>{label}</span>
    </div>
  );
}