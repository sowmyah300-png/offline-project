/**
 * useAuth.tsx — Authentication Context & Hook
 *
 * Provides authentication state throughout the app using React Context.
 *
 * HOW IT WORKS:
 * 1. AuthProvider wraps the entire app in App.tsx
 * 2. Any component can call useAuth() to get the current user
 * 3. Login/signup call the FastAPI backend, then store user in localStorage
 * 4. If the backend is unavailable, falls back to localStorage-only auth
 *
 * SECURITY NOTE:
 * This is a simplified auth flow for Phase 2.
 * In production, you'd use JWT tokens or session cookies.
 */

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { User, AuthState } from "@/types";
import * as api from "@/api/client";

// The shape of our auth context (what components can access)
interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType | null>(null);

// Storage key for persisting auth across page refreshes
const STORAGE_KEY = "aegis_user";

/**
 * AuthProvider — wraps the app and provides auth state.
 *
 * Usage in App.tsx:
 *   <AuthProvider>
 *     <Router>...</Router>
 *   </AuthProvider>
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, check localStorage for a previously logged-in user
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const result = await api.loginUser({ email, password });
      if (result) {
        const userData = result as User;
        setUser(userData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
        return { success: true };
      }
      return { success: false, error: "Invalid email or password" };
    } catch {
      return { success: false, error: "Login failed. Please try again." };
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    try {
      const result = await api.signupUser({ name, email, password });
      if (result) {
        const userData = result as User;
        setUser(userData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
        return { success: true };
      }
      return { success: false, error: "Signup failed. Email may already be in use." };
    } catch {
      return { success: false, error: "Signup failed. Please try again." };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth() — hook to access auth state in any component.
 *
 * Usage:
 *   const { user, isAuthenticated, login, logout } = useAuth();
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
