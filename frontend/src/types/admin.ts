import type { Role } from "../lib/constants";

export interface AdminOverview {
  total_users: number;
  total_jobs: number;
  jobs_by_status: Record<string, number>;
}

export interface AdminUserItem {
  id: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface AdminJobItem {
  id: string;
  type: string;
  status: string;
  created_at: string;
}

export interface AuditLogItem {
  id: string;
  user_id?: string | null;
  action: string;
  target_type?: string | null;
  target_id?: string | null;
  created_at: string;
}

export interface AuditLogDetail extends AuditLogItem {
  request_id?: string | null;
  meta?: Record<string, unknown> | null;
}