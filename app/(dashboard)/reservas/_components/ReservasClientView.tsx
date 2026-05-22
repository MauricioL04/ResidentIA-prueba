"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { AreaComunCard } from "./AreaComunCard";
import { ReservaDialog } from "./ReservaDialog";
import { AdminReservasPanel } from "./AdminReservasPanel";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { AreaComun, Reserva } from "@/lib/types/reservas.types";
import type { UserRole } from "@/lib/types/auth.types";

interface ReservasClientViewProps {
  areasIniciales: AreaComun[];
  reservasIniciales: Reserva[];
  userRole: UserRole;
}

const PUEDE_GESTIONAR: Set<UserRole> = new Set(["ADMIN", "JUNTA"]);

/**
 * ReservasClientView — Capa de interactividad del módulo de Reservas.
 * Recibe datos del servidor y gestiona el estado local de UI (dialogs, selecciones).
 * Separación clara: Server fetches data → Client handles interaction.
 */
export function ReservasClientView({ areasIniciales, reservasIniciales, userRole }: ReservasClientViewProps) {
  const [areaSeleccionada, setAreaSeleccionada] = useState<AreaComun | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reservas, setReservas] = useState<Reserva[]>(reservasIniciales);

  const puedeGestionar = PUEDE_GESTIONAR.has(userRole);
  const reservasPendientes = reservas.filter((r) => r.estado === "pendiente");

  function handleReservar(area: AreaComun) {
    setAreaSeleccionada(area);
    setDialogOpen(true);
  }

  function handleReservaCreada(nuevaReserva: Reserva) {
    setReservas((prev) => [...prev, nuevaReserva]);
  }

  function handleReservaGestionada(updated: Reserva) {
    setReservas((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  }

  return (
    <>
      {/* Panel de aprobación — solo ADMIN/JUNTA con pendientes */}
      {puedeGestionar && reservasPendientes.length > 0 && (
        <AdminReservasPanel
          reservasPendientes={reservasPendientes}
          onReservaGestionada={handleReservaGestionada}
        />
      )}

      {/* Grid de áreas comunes */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {areasIniciales.map((area) => (
          <AreaComunCard key={area.id} area={area} onReservar={handleReservar} />
        ))}
      </div>

      {/* Mis reservas recientes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            {puedeGestionar ? "Todas las reservas" : "Mis reservas recientes"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-0">
          {reservas.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No hay reservas registradas aún
            </p>
          ) : (
            reservas.map((reserva, i) => (
              <div key={reserva.id}>
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium">{reserva.areaNombre}</p>
                    <p className="text-xs text-muted-foreground">
                      {reserva.fecha} · {reserva.horaInicio} – {reserva.horaFin} · Unidad {reserva.unidad}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground font-mono">
                      {reserva.codigoReserva}
                    </span>
                    <StatusBadge estado={reserva.estado} />
                  </div>
                </div>
                {i < reservas.length - 1 && <Separator />}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Dialog de reserva */}
      <ReservaDialog
        area={areaSeleccionada}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onReservaCreada={handleReservaCreada}
      />
    </>
  );
}
