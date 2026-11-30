export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      style={{
        border: "1px solid #fecaca",
        background: "#fef2f2",
        color: "#991b1b",
        padding: 12,
        borderRadius: 6,
      }}
    >
      <p style={{ margin: 0 }}>{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} style={{ marginTop: 8 }}>
          Retry
        </button>
      ) : null}
    </div>
  );
}