import type { Role } from "../lib/constants";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface UpdateProfilePayload {
  name?: string;
}