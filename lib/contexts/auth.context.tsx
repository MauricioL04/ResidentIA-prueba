"use client";

import { createContext, useContext } from "react";
import type { SessionPayload } from "@/lib/types/auth.types";

/**
 * AuthContext — disponible en todos los Client Components dentro del dashboard.
 * El valor lo inyecta el DashboardLayout (Server Component) leyendo la cookie
 * en el servidor → los client components nunca hacen fetch adicional para obtener el user.
 */
const AuthContext = createContext<SessionPayload | null>(null);

interface AuthProviderProps {
  user: SessionPayload;
  children: React.ReactNode;
}

export function AuthProvider({ user, children }: AuthProviderProps) {
  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
}

/**
 * useAuth — hook para acceder al usuario autenticado desde cualquier Client Component.
 * Lanza error si se usa fuera del DashboardLayout (guard de desarrollo).
 */
export function useAuth(): SessionPayload {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de un componente dentro del DashboardLayout.");
  }
  return ctx;
}
