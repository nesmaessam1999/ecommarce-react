"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthStatus, AuthUser } from "@/lib/auth-types";

type AuthContextValue = {
  clearError: () => void;
  error: string | null;
  logout: () => Promise<boolean>;
  refresh: () => Promise<boolean>;
  status: AuthStatus;
  user: AuthUser | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function responseMessage(payload: unknown, fallback: string) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }

  return fallback;
}

function readUser(value: unknown): AuthUser | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const record = value as Record<string, unknown>;
  const user: AuthUser = {};
  if (typeof record.name === "string") {
    user.name = record.name;
  }
  if (typeof record.email === "string") {
    user.email = record.email;
  }
  if (typeof record.role === "string") {
    user.role = record.role;
  }

  return Object.keys(user).length > 0 ? user : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const response = await fetch("/api/auth/session", {
        cache: "no-store",
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          responseMessage(payload, "Could not verify your session."),
        );
      }

      const authenticated =
        typeof payload === "object" &&
        payload !== null &&
        "authenticated" in payload &&
        payload.authenticated === true;
      if (!authenticated) {
        setUser(null);
        setStatus("unauthenticated");
        return false;
      }

      const payloadUser =
        typeof payload === "object" && payload !== null && "user" in payload
          ? readUser(payload.user)
          : null;
      setUser(payloadUser);
      setStatus("authenticated");
      return true;
    } catch (caughtError) {
      setUser(null);
      setStatus("error");
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not verify your session.",
      );
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    setError(null);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(responseMessage(payload, "Could not sign out."));
      }

      setUser(null);
      setStatus("unauthenticated");
      return true;
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not sign out.",
      );
      return false;
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void refresh();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [refresh]);

  const contextValue = useMemo(
    () => ({
      clearError: () => setError(null),
      error,
      logout,
      refresh,
      status,
      user,
    }),
    [error, logout, refresh, status, user],
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
      {error ? (
        <div
          className="fixed bottom-4 left-4 z-[80] flex max-w-[min(28rem,calc(100vw-2rem))] items-start gap-3 rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700 shadow-xl"
          role="alert"
        >
          <p className="flex-1 leading-6">{error}</p>
          <button
            className="shrink-0 font-semibold text-brand-700 underline underline-offset-2"
            onClick={() => void refresh()}
            type="button"
          >
            Retry
          </button>
          <button
            aria-label="Dismiss notification"
            className="shrink-0 text-lg leading-5 text-slate-400 hover:text-slate-700"
            onClick={() => setError(null)}
            type="button"
          >
            ×
          </button>
        </div>
      ) : null}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
