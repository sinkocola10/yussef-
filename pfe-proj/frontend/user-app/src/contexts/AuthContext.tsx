"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const AUTH_STORAGE_KEY = "tij_user_auth";

export interface AuthUser {
  id: number;
  authenticator: string;
  role: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  profilePicture?: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (authenticator: string, password: string) => Promise<void>;
  logout: () => void;
  setAuth: (token: string, user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredAuth(): { token: string; user: AuthUser } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { token: string; user: AuthUser };
    return data.token && data.user ? data : null;
  } catch {
    return null;
  }
}

function storeAuth(token: string, user: AuthUser) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token, user }));
}

function clearStoredAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    const stored = getStoredAuth();
    if (!stored) {
      setState((s) => ({ ...s, isLoading: false }));
      return;
    }
    const baseUrl = process.env.NEXT_PUBLIC_AUTH_API_URL || "http://localhost:8080";
    fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${stored.token}` },
    })
      .then((res) => {
        if (res.ok) return res.json() as Promise<AuthUser>;
        clearStoredAuth();
        throw new Error("Session invalid");
      })
      .then((user) => {
        setState({
          token: stored.token,
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      })
      .catch(() => {
        setState({
          token: null,
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      });
  }, []);

  const login = useCallback(async (authenticator: string, password: string) => {
    const baseUrl = process.env.NEXT_PUBLIC_AUTH_API_URL || "http://localhost:8080";
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authenticator, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Login failed");
    }
    const data = await res.json();
    const { token, user } = data;
    if (!token || !user) throw new Error("Invalid response");
    storeAuth(token, user);
    setState({
      token,
      user,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    setState({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const setAuth = useCallback((token: string, user: AuthUser) => {
    storeAuth(token, user);
    setState({
      token,
      user,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  const value: AuthContextValue = {
    ...state,
    login,
    logout,
    setAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
