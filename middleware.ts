import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { UserRole, SessionPayload } from "@/lib/types/auth.types";
import {
  ROUTE_PERMISSIONS,
  DEFAULT_ROUTE,
  SESSION_COOKIE,
} from "@/lib/constants/auth.constants";

/**
 * Middleware de autenticación y autorización — corre en Edge Runtime.
 *
 * Responsabilidades:
 *  1. Si no hay sesión válida → redirige a /login (preserva la URL de origen en ?from=).
 *  2. Si la sesión existe pero el rol no tiene permiso para la ruta → redirige al
 *     dashboard correspondiente al rol (DEFAULT_ROUTE).
 *  3. Si todo es válido → deja pasar el request (NextResponse.next()).
 *
 * QA-05: Cada request sensible es validado aquí antes de llegar a cualquier página.
 *         Un residente que manipula la URL manualmente es interceptado en este punto,
 *         y el intento se puede loguear en un sistema de auditoría (iteración futura).
 */
export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get(SESSION_COOKIE);

  // ── 1. Verificar existencia de sesión ─────────────────────────────────────
  if (!sessionCookie?.value) {
    const loginUrl = new URL("/login", request.url);
    // Preserva la URL de destino para redirigir tras login exitoso
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── 2. Parsear el payload de sesión ───────────────────────────────────────
  let session: SessionPayload | null = null;
  try {
    session = JSON.parse(sessionCookie.value) as SessionPayload;
  } catch {
    // Cookie malformada (posible manipulación) → limpiar y redirigir
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  if (!session?.rol) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  const userRole: UserRole = session.rol;

  // ── 3. Verificar permisos por ruta ────────────────────────────────────────
  const restrictedRoute = Object.keys(ROUTE_PERMISSIONS).find((route) =>
    pathname.startsWith(route)
  );

  if (restrictedRoute) {
    const allowedRoles = ROUTE_PERMISSIONS[restrictedRoute];
    if (!allowedRoles.includes(userRole)) {
      // El rol no tiene acceso → redirige a su dashboard correspondiente
      const fallback = DEFAULT_ROUTE[userRole];
      return NextResponse.redirect(new URL(fallback, request.url));
    }
  }

  // ── 4. Request autorizado ─────────────────────────────────────────────────
  return NextResponse.next();
}

/**
 * matcher: excluye rutas que no necesitan protección.
 * - /login y /api: libres de autenticación.
 * - _next/*: assets estáticos de Next.js.
 * - favicon.ico: archivo público.
 */
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.ico|login).*)",
  ],
};
