import { Badge, statusTone } from "../ui/Badge";
import ui from "../ui/ui.module.css";
import { formatDateTime } from "../../lib/dates";
import type { AdminJobItem } from "../../types/admin";

interface JobMonitorTableProps {
  jobs: AdminJobItem[];
}

export function JobMonitorTable({ jobs }: JobMonitorTableProps) {
  return (
    <table className={ui.table}>
      <thead>
        <tr>
          <th>Type</th>
          <th>Status</th>
          <th>Created</th>
        </tr>
      </thead>
      <tbody>
        {jobs.map((job) => (
          <tr key={job.id}>
            <td>{job.type}</td>
            <td>
              <Badge tone={statusTone(job.status)}>{job.status}</Badge>
            </td>
            <td className={ui.muted}>{formatDateTime(job.created_at)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}