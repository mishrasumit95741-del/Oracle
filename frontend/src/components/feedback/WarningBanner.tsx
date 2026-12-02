interface WarningBannerProps {
  message: string;
}

export function WarningBanner({ message }: WarningBannerProps) {
  return (
    <div
      role="alert"
      style={{
        border: "1px solid #fde68a",
        background: "#fffbeb",
        color: "#92400e",
        padding: 8,
        borderRadius: 6,
      }}
    >
      {message}
    </div>
  );
}