import { httpClient } from "./httpClient";
import { endpoints } from "./endpoints";
import type { Role } from "../lib/constants";
import type {
  PasswordResetConfirm,
  PasswordResetRequest,
  PasswordResetResponse,
} from "../types/auth";
import { DEMO_MODE } from "../demo/demoMode";
import { demoLogin, demoLogout, demoMe, demoRegister } from "../demo/demoAuth";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export const authApi = {
  register: (payload: RegisterPayload): Promise<User> =>
    DEMO_MODE
      ? Promise.resolve(demoRegister(payload.name, payload.email, payload.password))
      : httpClient.post<User>(endpoints.register, payload),
  login: (payload: LoginPayload): Promise<TokenResponse> =>
    DEMO_MODE
      ? Promise.resolve(demoLogin(payload.email, payload.password))
      : httpClient.post<TokenResponse>(endpoints.login, payload),
  logout: (): Promise<void> =>
    DEMO_MODE ? Promise.resolve(demoLogout()) : httpClient.post<void>(endpoints.logout),
  me: (): Promise<User> =>
    DEMO_MODE ? Promise.resolve(demoMe()) : httpClient.get<User>(endpoints.authMe),
  requestPasswordReset: (payload: PasswordResetRequest): Promise<PasswordResetResponse> =>
    DEMO_MODE
      ? Promise.resolve({ message: "Password reset needs the backend in demo mode." })
      : httpClient.post<PasswordResetResponse>(
          endpoints.passwordResetRequest,
          payload
        ),
  confirmPasswordReset: (payload: PasswordResetConfirm): Promise<void> =>
    DEMO_MODE
      ? Promise.reject(new Error("Password reset needs the backend in demo mode."))
      : httpClient.post<void>(endpoints.passwordResetConfirm, payload),
};