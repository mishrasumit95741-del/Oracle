import { httpClient } from "./httpClient";
import { endpoints } from "./endpoints";
import type { Page } from "../types/common";
import type {
  AdminJobItem,
  AdminOverview,
  AdminUserItem,
  AuditLogDetail,
  AuditLogItem,
} from "../types/admin";
import { DEMO_MODE } from "../demo/demoMode";

const EMPTY_USERS: Page<AdminUserItem> = {
  items: [],
  total: 0,
  page: 1,
  page_size: 20,
};
const EMPTY_JOBS: Page<AdminJobItem> = {
  items: [],
  total: 0,
  page: 1,
  page_size: 20,
};
const EMPTY_LOGS: Page<AuditLogItem> = {
  items: [],
  total: 0,
  page: 1,
  page_size: 20,
};

export const adminApi = {
  overview: (): Promise<AdminOverview> =>
    DEMO_MODE
      ? Promise.resolve({ total_users: 0, total_jobs: 0, jobs_by_status: {} })
      : httpClient.get<AdminOverview>(endpoints.adminOverview),

  users: (): Promise<Page<AdminUserItem>> =>
    DEMO_MODE ? Promise.resolve(EMPTY_USERS) : httpClient.get(endpoints.adminUsers),

  jobs: (): Promise<Page<AdminJobItem>> =>
    DEMO_MODE ? Promise.resolve(EMPTY_JOBS) : httpClient.get(endpoints.adminJobs),

  auditLogs: (): Promise<Page<AuditLogItem>> =>
    DEMO_MODE ? Promise.resolve(EMPTY_LOGS) : httpClient.get(endpoints.adminAuditLogs),

  auditLog: (id: string): Promise<AuditLogDetail> =>
    DEMO_MODE
      ? Promise.reject(new Error("Audit logs need the backend"))
      : httpClient.get<AuditLogDetail>(endpoints.adminAuditLogById(id)),
};