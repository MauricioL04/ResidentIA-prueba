"use client";

import { usePathname } from "next/navigation";
import { Bell, ChevronRight, LogOut, Settings, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/contexts/auth.context";
import { logoutAction } from "@/app/(auth)/login/actions";
import { ROLE_LABELS, ROLE_COLORS } from "@/lib/types/auth.types";

const ROUTE_LABELS: Record<string, string> = {
  "":           "Dashboard",
  reservas:     "Reservas",
  financiero:   "Financiero",
  comunicacion: "Comunicación",
  ia:           "Asistente IA",
  reportes:     "Reportes",
};

function useBreadcrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  return [
    { label: "Dashboard", href: "/" },
    ...segments.map((seg, i) => ({
      label: ROUTE_LABELS[seg] ?? seg,
      href:  "/" + segments.slice(0, i + 1).join("/"),
    })),
  ];
}

/** Genera las iniciales del nombre para el AvatarFallback. */
function getInitials(nombre: string): string {
  return nombre
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

/**
 * AppHeader — lee el usuario autenticado desde AuthContext (inyectado por DashboardLayout).
 * El logout usa un <form> con Server Action → el servidor limpia la cookie de forma segura.
 */
export function AppHeader() {
  const pathname    = usePathname();
  const breadcrumbs = useBreadcrumbs(pathname);
  const user        = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6 gap-4">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
        {breadcrumbs.map((crumb, i) => (
          <span key={crumb.href} className="flex items-center gap-1.5 min-w-0">
            {i > 0 && (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
            {i === breadcrumbs.length - 1 ? (
              <span className="font-semibold text-foreground truncate">
                {crumb.label}
              </span>
            ) : (
              <a
                href={crumb.href}
                className="text-muted-foreground hover:text-foreground transition-colors truncate"
              >
                {crumb.label}
              </a>
            )}
          </span>
        ))}
      </nav>

      {/* Right actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Fecha actual */}
        <span className="hidden text-xs text-muted-foreground md:block">
          {new Date().toLocaleDateString("es-PE", {
            weekday: "long",
            day:     "numeric",
            month:   "long",
            year:    "numeric",
          })}
        </span>

        {/* Notificaciones */}
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notificaciones"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
              <Avatar className="h-9 w-9">
                <AvatarFallback
                  className="bg-primary text-primary-foreground text-xs font-bold"
                >
                  {getInitials(user.nombre)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-60" align="end" forceMount>
            {/* Info del usuario */}
            <DropdownMenuLabel className="font-normal py-3">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold leading-none">{user.nombre}</p>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      ROLE_COLORS[user.rol]
                    )}
                  >
                    {ROLE_LABELS[user.rol]}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{user.email}</p>
                {user.unidad && (
                  <p className="text-xs text-muted-foreground">
                    Unidad {user.unidad}
                  </p>
                )}
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem>
                <User />
                Mi Perfil
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings />
                Configuración
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            {/* Logout via Server Action — la cookie se elimina en el servidor */}
            <form action={logoutAction}>
              <DropdownMenuItem asChild>
                <button
                  type="submit"
                  className="w-full cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut />
                  Cerrar sesión
                </button>
              </DropdownMenuItem>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
