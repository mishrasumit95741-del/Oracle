export const DEMO_MODE: boolean =
  import.meta.env.VITE_DEMO_MODE === "true";

export const DEMO_CREDENTIALS = {
  email: "demo@oracle.local",
  password: "Demo@12345",
} as const;

export const DEMO_TOKEN = "demo-local-token";