interface OutOfRangeWarningProps {
  message: string;
}

export function OutOfRangeWarning({ message }: OutOfRangeWarningProps) {
  return (
    <p
      role="alert"
      style={{
        border: "1px solid #fde68a",
        background: "#fffbeb",
        color: "#92400e",
        padding: 8,
        borderRadius: 6,
        margin: 0,
      }}
    >
      {message}
    </p>
  );
}