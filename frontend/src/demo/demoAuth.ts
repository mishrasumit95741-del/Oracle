import { ApiError } from "../api/apiErrors";
import type { TokenResponse, User } from "../api/authApi";
import { DEMO_TOKEN } from "./demoMode";
import {
  addUser,
  clearSession,
  findUserByEmail,
  getSessionUser,
  publicSessionUser,
  setSessionUser,
  toPublicUser,
  updateUser,
  type DemoUser,
} from "./demoStore";

export function demoLogin(email: string, password: string): TokenResponse {
  const user = findUserByEmail(email);
  if (!user || user.password !== password) {
    throw new ApiError(401, "authentication_error", "Invalid email or password");
  }
  setSessionUser(user);
  return { access_token: DEMO_TOKEN, token_type: "bearer", expires_in: 3600 };
}

export function demoRegister(name: string, email: string, password: string): User {
  if (findUserByEmail(email)) {
    throw new ApiError(409, "conflict", "Email already registered");
  }
  const user: DemoUser = {
    id: `demo-user-${Date.now()}`,
    name,
    email,
    role: "user",
    created_at: new Date().toISOString(),
    password,
  };
  addUser(user);
  setSessionUser(user);
  return toPublicUser(user);
}

export function demoLogout(): void {
  clearSession();
}

export function demoMe(): User {
  const user = publicSessionUser();
  if (!user) {
    throw new ApiError(401, "authentication_error", "Not authenticated");
  }
  return user;
}

export function demoUpdateName(name: string): User {
  const session = getSessionUser();
  if (!session) {
    throw new ApiError(401, "authentication_error", "Not authenticated");
  }
  const updated: DemoUser = { ...session, name };
  updateUser(updated);
  setSessionUser(updated);
  return toPublicUser(updated);
}