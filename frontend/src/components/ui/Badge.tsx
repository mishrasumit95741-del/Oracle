import styles from "./ui.module.css";

type BadgeTone = "default" | "success" | "warning" | "danger";

interface BadgeProps {
  children: string;
  tone?: BadgeTone;
}

const TONE_CLASS: Record<BadgeTone, string> = {
  default: "",
  success: styles.badgeSuccess,
  warning: styles.badgeWarning,
  danger: styles.badgeDanger,
};

export function Badge({ children, tone = "default" }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${TONE_CLASS[tone]}`}>{children}</span>
  );
}

export function statusTone(status: string): BadgeTone {
  const normalized = status.toLowerCase();
  if (["completed", "ready", "active", "success"].includes(normalized)) {
    return "success";
  }
  if (["failed", "error", "invalid"].includes(normalized)) {
    return "danger";
  }
  if (["pending", "running", "queued"].includes(normalized)) {
    return "warning";
  }
  return "default";
}