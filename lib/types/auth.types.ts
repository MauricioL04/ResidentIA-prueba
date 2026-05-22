/** Roles del sistema — RBAC (HU-02). Uppercase para distinguirlos de strings genéricos. */
export type UserRole = "ADMIN" | "JUNTA" | "RESIDENTE";

/** Etiquetas legibles por rol, usadas en UI. */
export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN:     "Administrador",
  JUNTA:     "Junta Directiva",
  RESIDENTE: "Residente",
};

/** Colores de badge por rol — usados en AppHeader y Sidebar. */
export const ROLE_COLORS: Record<UserRole, string> = {
  ADMIN:     "bg-emerald-100 text-emerald-800",
  JUNTA:     "bg-blue-100 text-blue-800",
  RESIDENTE: "bg-slate-100 text-slate-700",
};

export interface User {
  id: string;
  nombre: string;
  email: string;
  rol: UserRole;
  /** Número de unidad/departamento — solo presente en residentes. */
  unidad?: string;
  avatarUrl?: string;
}

/** Shape de la cookie rs_session — no incluye contraseña. */
export interface SessionPayload {
  id: string;
  nombre: string;
  email: string;
  rol: UserRole;
  unidad?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
