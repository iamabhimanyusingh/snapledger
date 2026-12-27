"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { AUTH_CONFIG } from "@/lib/constants/auth";
import type {
  LoginInput,
  RegisterResponse,
  TokenResponse,
  UserRead,
  VerifyOtpInput,
} from "@/lib/schemas/auth";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  verifyOtpCode,
} from "@/lib/services/auth";

interface AuthContextValue {
  user: UserRead | null;
  token: string | null;
  loading: boolean;
  login: (payload: LoginInput) => Promise<RegisterResponse>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
  }) => Promise<RegisterResponse>;
  verifyOtp: (payload: VerifyOtpInput) => Promise<void>;
  logout: () => void;
  updateUser: (patch: Partial<UserRead>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function saveToken(token: string) {
  try {
    window.localStorage.setItem(AUTH_CONFIG.tokenStorageKey, token);
  } catch {
    // Ignore storage errors.
  }
}

function clearToken() {
  try {
    window.localStorage.removeItem(AUTH_CONFIG.tokenStorageKey);
  } catch {
    // Ignore storage errors.
  }
}

function readToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(AUTH_CONFIG.tokenStorageKey);
  } catch {
    return null;
  }
}

export interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserRead | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const stored = readToken();

    if (!stored) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    getCurrentUser()
      .then((currentUser) => {
        if (!cancelled) {
          setToken(stored);
          setUser(currentUser);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearToken();
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const applySession = useCallback(
    (session: TokenResponse) => {
      saveToken(session.access_token);
      setToken(session.access_token);
      setUser(session.user);
      router.push(AUTH_CONFIG.homeRoute);
    },
    [router],
  );

  const login = useCallback(async (payload: LoginInput) => {
    return loginUser(payload);
  }, []);

  const register = useCallback(
    async (payload: { name: string; email: string; password: string }) => {
      return registerUser(payload);
    },
    [],
  );

  const verifyOtp = useCallback(
    async (payload: VerifyOtpInput) => {
      const session = await verifyOtpCode(payload);
      applySession(session);
    },
    [applySession],
  );

  const logout = useCallback(() => {
    clearToken();
    setToken(null);
    setUser(null);
    router.push(AUTH_CONFIG.loginRoute);
  }, [router]);

  const updateUser = useCallback((patch: Partial<UserRead>) => {
    setUser((previousValue) =>
      previousValue ? { ...previousValue, ...patch } : previousValue,
    );
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      verifyOtp,
      logout,
      updateUser,
    }),
    [user, token, loading, login, register, verifyOtp, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
