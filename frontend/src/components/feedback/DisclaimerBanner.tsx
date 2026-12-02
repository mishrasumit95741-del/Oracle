interface DisclaimerBannerProps {
  message?: string;
}

export function DisclaimerBanner({
  message = "Forecasts are decision support only and do not guarantee future outcomes.",
}: DisclaimerBannerProps) {
  return (
    <div
      role="note"
      style={{
        border: "1px solid var(--color-border)",
        background: "var(--color-surface)",
        padding: 8,
        borderRadius: 6,
        fontSize: 13,
        color: "var(--color-text-muted)",
      }}
    >
      {message}
    </div>
  );
}