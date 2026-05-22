"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  MOCK_USERS,
  DEFAULT_ROUTE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/constants/auth.constants";
import type { SessionPayload } from "@/lib/types/auth.types";

export type LoginState = { error: string } | null;

/**
 * loginAction — Server Action invocado por el formulario de login.
 *
 * Flujo (mock → producción):
 *   Mock:       busca en MOCK_USERS en memoria.
 *   Producción: fetch POST /api/auth/login → valida JWT → guarda en Redis.
 *   La firma de esta función NO cambia al hacer el swap.
 *
 * QA-04: cookie httpOnly, sameSite lax, maxAge 1h → impide acceso desde JS cliente.
 */
export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email    = (formData.get("email")    as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Correo y contraseña son requeridos." };
  }

  // Simula latencia de red para que el estado isPending sea visible en demos
  await new Promise((r) => setTimeout(r, 600));

  const match = MOCK_USERS.find(
    (u) => u.email === email && u.password === password
  );

  if (!match) {
    return { error: "Credenciales incorrectas. Verifica tu correo y contraseña." };
  }

  // Construye el payload de sesión sin la contraseña
  const session: SessionPayload = {
    id:     match.id,
    nombre: match.nombre,
    email:  match.email,
    rol:    match.rol,
    ...("unidad" in match ? { unidad: match.unidad } : {}),
  };

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, JSON.stringify(session), {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge:   SESSION_MAX_AGE,
    path:     "/",
  });

  // redirect() lanza internamente — debe estar fuera de try/catch
  redirect(DEFAULT_ROUTE[match.rol]);
}

/**
 * logoutAction — limpia la cookie y redirige a /login.
 * Se invoca desde el Header con <form action={logoutAction}>.
 */
export async function logoutAction(): Promise<never> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
