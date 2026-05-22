"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  DollarSign,
  MessageSquare,
  Bot,
  FileBarChart,
  Building2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useState } from "react";
import { ROLE_LABELS, ROLE_COLORS, type UserRole } from "@/lib/types/auth.types";
import { ROUTE_PERMISSIONS } from "@/lib/constants/auth.constants";

/**
 * Definición de todos los nav items del sistema.
 * "allowedRoles" se valida contra ROUTE_PERMISSIONS para evitar duplicar la lógica.
 * Si una ruta no está en ROUTE_PERMISSIONS se asume acceso universal.
 */
const ALL_NAV_ITEMS = [
  { href: "/",             label: "Dashboard",    icon: LayoutDashboard },
  { href: "/reservas",     label: "Reservas",     icon: CalendarDays },
  { href: "/financiero",   label: "Financiero",   icon: DollarSign },
  { href: "/comunicacion", label: "Comunicación", icon: MessageSquare },
  { href: "/ia",           label: "Asistente IA", icon: Bot },
  { href: "/reportes",     label: "Reportes",     icon: FileBarChart },
] as const;

interface AppSidebarProps {
  userRole: UserRole;
}

/**
 * AppSidebar — filtra los nav items según el rol del usuario autenticado.
 * Principio de mínimo privilegio: RESIDENTE no ve ítems de Financiero/Reportes.
 */
export function AppSidebar({ userRole }: AppSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  // Filtra los nav items que el rol actual puede ver
  const navItems = ALL_NAV_ITEMS.filter(({ href }) => {
    const permissions = ROUTE_PERMISSIONS[href];
    // Si no hay restricción de permisos para la ruta, la muestra siempre
    if (!permissions) return true;
    return permissions.includes(userRole);
  });

  return (
    <aside
      className={cn(
        "relative flex h-screen flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-sidebar-border px-4 gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
          <Building2 className="h-4 w-4 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="font-bold text-sidebar-foreground leading-none">ResidentIA</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Gestión de Edificios</p>
          </div>
        )}
      </div>

      {/* Navigation — solo rutas permitidas para este rol */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1" aria-label="Navegación principal">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
              title={collapsed ? label : undefined}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              />
              {!collapsed && <span>{label}</span>}
              {isActive && !collapsed && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="absolute -right-3 top-20 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background shadow-sm hover:bg-muted transition-colors"
        aria-label={collapsed ? "Expandir menú" : "Colapsar menú"}
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3 text-muted-foreground" />
        ) : (
          <ChevronLeft className="h-3 w-3 text-muted-foreground" />
        )}
      </button>

      {/* Footer: rol del usuario actual */}
      <div className="border-t border-sidebar-border px-3 py-3">
        {collapsed ? (
          <div
            className={cn(
              "mx-auto h-6 w-6 rounded-full flex items-center justify-center text-[9px] font-bold",
              ROLE_COLORS[userRole]
            )}
            title={ROLE_LABELS[userRole]}
          >
            {userRole[0]}
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground">v0.1.0 · MVP Piloto</p>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                ROLE_COLORS[userRole]
              )}
            >
              {ROLE_LABELS[userRole]}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
