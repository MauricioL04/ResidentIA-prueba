"use client";

import { useActionState, useRef } from "react";
import { Loader2, AlertCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/cn";
import { loginAction, type LoginState } from "../actions";

/** Credenciales de demo visibles en la UI — solo en desarrollo. */
const DEMO_USERS = [
  {
    rol:      "ADMIN",
    nombre:   "Administrador",
    email:    "admin@residentia.pe",
    password: "admin123",
    color:    "border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800",
  },
  {
    rol:      "JUNTA",
    nombre:   "Junta Directiva",
    email:    "junta@residentia.pe",
    password: "junta123",
    color:    "border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800",
  },
  {
    rol:      "RESIDENTE",
    nombre:   "Residente",
    email:    "residente@residentia.pe",
    password: "res123",
    color:    "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700",
  },
] as const;

/**
 * LoginForm — Componente cliente que maneja el estado del formulario.
 * useActionState (React 19) gestiona errores y el estado de carga
 * sin useState manual. El Server Action corre en el servidor → contraseña
 * nunca expuesta en el bundle del cliente.
 */
export function LoginForm() {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(
    loginAction,
    null
  );

  const emailRef    = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function autoFill(email: string, password: string) {
    if (emailRef.current)    emailRef.current.value    = email;
    if (passwordRef.current) passwordRef.current.value = password;
  }

  return (
    <div className="space-y-6">
      {/* Formulario principal */}
      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            placeholder="usuario@residentia.pe"
            autoComplete="email"
            required
            disabled={isPending}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Contraseña</Label>
            <a
              href="#"
              className="text-xs text-primary hover:underline"
              tabIndex={-1}
            >
              ¿Olvidaste tu contraseña?
            </a>
          </div>
          <Input
            ref={passwordRef}
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={isPending}
          />
        </div>

        {/* Error de autenticación */}
        {state?.error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Verificando credenciales…
            </>
          ) : (
            "Iniciar sesión"
          )}
        </Button>
      </form>

      {/* Separador */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-card px-2 text-muted-foreground">
            Acceso rápido para demos
          </span>
        </div>
      </div>

      {/* Atajos de rol — solo en desarrollo */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Selecciona un rol para auto-completar las credenciales</span>
        </div>
        {DEMO_USERS.map((u) => (
          <button
            key={u.rol}
            type="button"
            onClick={() => autoFill(u.email, u.password)}
            disabled={isPending}
            className={cn(
              "w-full rounded-lg border px-4 py-2.5 text-left transition-colors disabled:opacity-50",
              u.color
            )}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">{u.nombre}</span>
              <span className="text-xs font-mono opacity-70">{u.rol}</span>
            </div>
            <p className="text-xs opacity-70 mt-0.5">{u.email}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
