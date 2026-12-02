import { Badge, statusTone } from "../ui/Badge";
import ui from "../ui/ui.module.css";
import { formatDateTime } from "../../lib/dates";
import type { AdminUserItem } from "../../types/admin";

interface UserTableProps {
  users: AdminUserItem[];
}

export function UserTable({ users }: UserTableProps) {
  return (
    <table className={ui.table}>
      <thead>
        <tr>
          <th>Email</th>
          <th>Role</th>
          <th>Created</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id}>
            <td>{user.email}</td>
            <td>
              <Badge tone={statusTone(user.role)}>{user.role}</Badge>
            </td>
            <td className={ui.muted}>{formatDateTime(user.created_at)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}