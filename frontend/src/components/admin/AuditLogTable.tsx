import ui from "../ui/ui.module.css";
import { formatDateTime } from "../../lib/dates";
import type { AuditLogItem } from "../../types/admin";

interface AuditLogTableProps {
  logs: AuditLogItem[];
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  return (
    <table className={ui.table}>
      <thead>
        <tr>
          <th>Action</th>
          <th>Target</th>
          <th>User</th>
          <th>When</th>
        </tr>
      </thead>
      <tbody>
        {logs.map((log) => (
          <tr key={log.id}>
            <td>{log.action}</td>
            <td className={ui.muted}>
              {log.target_type ? `${log.target_type}:${log.target_id ?? ""}` : "—"}
            </td>
            <td className={ui.muted}>{log.user_id ? log.user_id.slice(0, 8) : "system"}</td>
            <td className={ui.muted}>{formatDateTime(log.created_at)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}