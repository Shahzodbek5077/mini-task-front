import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api, clearTokens, getAccessToken, setTokens } from "../lib/api";
import type { TokenResponse, User } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  reloadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const reloadUser = useCallback(async () => {
    const { data } = await api.get<User>("/users/me");
    setUser(data);
  }, []);

  useEffect(() => {
    let active = true;
    async function initialize() {
      if (!getAccessToken()) {
        if (active) setLoading(false);
        return;
      }
      try {
        const { data } = await api.get<User>("/users/me");
        if (active) setUser(data);
      } catch {
        clearTokens();
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void initialize();
    return () => { active = false; };
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await api.post<TokenResponse>("/auth/login", { email, password });
    setTokens(data);
    await reloadUser();
  };

  const register = async (fullName: string, email: string, password: string) => {
    await api.post("/auth/register", { full_name: fullName, email, password });
    await login(email, password);
  };

  const logout = async () => {
    const token = localStorage.getItem("minitask_refresh_token");
    try {
      if (token) await api.post("/auth/logout", { refresh_token: token });
    } finally {
      clearTokens();
      setUser(null);
    }
  };

  const value = useMemo(() => ({ user, loading, login, register, logout, reloadUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
