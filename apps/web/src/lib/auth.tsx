import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { UserPublic } from "@linuxdive/shared";
import {
  fetchUserSession,
  loginUser,
  logoutUser,
  registerUser,
} from "./auth-api";

type AuthContextValue = {
  user: UserPublic | null;
  loading: boolean;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<UserPublic>;
  register: (
    email: string,
    password: string,
    displayName?: string,
  ) => Promise<UserPublic>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserPublic | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const session = await fetchUserSession();
      setUser(session.authenticated ? (session.user ?? null) : null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchUserSession()
      .then((session) => {
        if (!active) return;
        setUser(session.authenticated ? (session.user ?? null) : null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      refresh,
      async login(email, password) {
        const next = await loginUser(email, password);
        setUser(next);
        return next;
      },
      async register(email, password, displayName) {
        const next = await registerUser(email, password, displayName);
        setUser(next);
        return next;
      },
      async logout() {
        await logoutUser();
        setUser(null);
      },
    }),
    [user, loading, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
