import { httpClient } from "./httpClient";
import { endpoints } from "./endpoints";
import type { User } from "./authApi";
import { DEMO_MODE } from "../demo/demoMode";
import { demoMe, demoUpdateName } from "../demo/demoAuth";

export const userApi = {
  getMe: (): Promise<User> =>
    DEMO_MODE ? Promise.resolve(demoMe()) : httpClient.get<User>(endpoints.usersMe),
  updateName: (name: string): Promise<User> =>
    DEMO_MODE
      ? Promise.resolve(demoUpdateName(name))
      : httpClient.patch<User>(endpoints.usersMe, { name }),
};