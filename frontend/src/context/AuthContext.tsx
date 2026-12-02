import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authApi, type User } from "../api/authApi";
import { userApi } from "../api/userApi";
import { ApiError } from "../api/apiErrors";
import { clearToken, getToken, setToken } from "../lib/tokenStorage";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateName: (name: string) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const GUEST_EMAIL_KEY = "oracle.guest.email";
const GUEST_PASSWORD = "guest-password-123";

function getOrCreateGuestEmail(): string {
  try {
    const existing = window.localStorage.getItem(GUEST_EMAIL_KEY);
    if (existing) {
      return existing;
    }
    const email = `guest_${Date.now()}@oracle.local`;
    window.localStorage.setItem(GUEST_EMAIL_KEY, email);
    return email;
  } catch {
    return `guest_${Date.now()}@oracle.local`;
  }
}

let guestSessionInFlight: Promise<{ token: string; user: User }> | null = null;

async function establishGuestSession(): Promise<{ token: string; user: User }> {
  if (guestSessionInFlight) {
    return guestSessionInFlight;
  }
  guestSessionInFlight = (async () => {
    const email = getOrCreateGuestEmail();
    // Try to log in first so reloads never re-register (avoids duplicate-email 500s).
    try {
      const response = await authApi.login({ email, password: GUEST_PASSWORD });
      setToken(response.access_token);
      const user = await authApi.me();
      return { token: response.access_token, user };
    } catch {
      // No guest account yet (or login failed): create it, then log in.
    }
    try {
      await authApi.register({ name: "Guest", email, password: GUEST_PASSWORD });
    } catch {
      // Another tab/StrictMode may have registered concurrently; ignore and log in.
    }
    const response = await authApi.login({ email, password: GUEST_PASSWORD });
    setToken(response.access_token);
    const user = await authApi.me();
    return { token: response.access_token, user };
  })();
  try {
    return await guestSessionInFlight;
  } finally {
    guestSessionInFlight = null;
  }
}

function messageOf(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(() => getToken());
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadMe = useCallback(async (activeToken: string) => {
    const me = await authApi.me();
    setUser(me);
    setTokenState(activeToken);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const bootstrap = async () => {
      const existing = getToken();
      if (!existing) {
        try {
          const { token, user } = await establishGuestSession();
          if (!cancelled) {
            setTokenState(token);
            setUser(user);
          }
        } catch {
          // If a guest session cannot be established, leave the user logged out.
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
        return;
      }
      try {
        const me = await authApi.me();
        if (!cancelled) {
          setUser(me);
          setTokenState(existing);
        }
      } catch (err) {
        clearToken();
        if (!cancelled) {
          setTokenState(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      setError(null);
      setLoading(true);
      try {
        const response = await authApi.login({ email, password });
        setToken(response.access_token);
        setTokenState(response.access_token);
        await loadMe(response.access_token);
      } catch (err) {
        setError(messageOf(err));
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadMe]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      setError(null);
      setLoading(true);
      try {
        await authApi.register({ name, email, password });
        const response = await authApi.login({ email, password });
        setToken(response.access_token);
        setTokenState(response.access_token);
        await loadMe(response.access_token);
      } catch (err) {
        setError(messageOf(err));
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadMe]
  );

  const logout = useCallback(async () => {
    setError(null);
    try {
      await authApi.logout();
    } catch {
      // Ignore network/logout errors; local session is cleared regardless.
    } finally {
      clearToken();
      setTokenState(null);
      setUser(null);
    }
  }, []);

  const updateName = useCallback(async (name: string) => {
    setError(null);
    const updated = await userApi.updateName(name);
    setUser(updated);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      error,
      login,
      register,
      logout,
      updateName,
      clearError,
    }),
    [user, token, loading, error, login, register, logout, updateName, clearError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return context;
}