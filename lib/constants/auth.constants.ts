import type { UserRole } from "@/lib/types/auth.types";

/**
 * Usuarios mock para desarrollo y demos.
 * Andrea reemplazará esta lista con llamadas reales al backend.
 * Las contraseñas NUNCA llegan al cliente — solo se comparan en el Server Action.
 */
export const MOCK_USERS = [
  {
    id:       "user-admin-001",
    nombre:   "Andrea González",
    email:    "admin@residentia.pe",
    password: "admin123",
    rol:      "ADMIN" as const,
  },
  {
    id:       "user-junta-001",
    nombre:   "Thalia Morales",
    email:    "junta@residentia.pe",
    password: "junta123",
    rol:      "JUNTA" as const,
  },
  {
    id:       "user-res-001",
    nombre:   "Carlos Mendoza",
    email:    "residente@residentia.pe",
    password: "res123",
    rol:      "RESIDENTE" as const,
    unidad:   "301",
  },
] as const;

/**
 * Permisos por ruta — source of truth para middleware Y sidebar.
 * Agregar un módulo nuevo: añadir aquí y automáticamente el middleware y la nav lo respetan.
 */
export const ROUTE_PERMISSIONS: Record<string, UserRole[]> = {
  "/financiero":   ["ADMIN", "JUNTA"],
  "/reportes":     ["ADMIN", "JUNTA"],
  "/comunicacion": ["ADMIN", "JUNTA", "RESIDENTE"],
  "/reservas":     ["ADMIN", "JUNTA", "RESIDENTE"],
  "/ia":           ["ADMIN", "JUNTA", "RESIDENTE"],
};

/**
 * Ruta de aterrizaje tras login exitoso, diferenciada por rol.
 * RESIDENTE → /reservas (su módulo principal, HU-05).
 * ADMIN/JUNTA → / (dashboard con KPIs completos).
 */
export const DEFAULT_ROUTE: Record<UserRole, string> = {
  ADMIN:     "/",
  JUNTA:     "/",
  RESIDENTE: "/reservas",
};

/** Nombre de la cookie de sesión. httpOnly → inaccesible desde JS del cliente. */
export const SESSION_COOKIE = "rs_session";

/** Duración de sesión en segundos — QA-04: JWT con expiración corta. */
export const SESSION_MAX_AGE = 60 * 60; // 1 hora
