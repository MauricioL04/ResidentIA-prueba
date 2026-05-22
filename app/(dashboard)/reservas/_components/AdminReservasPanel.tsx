"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, XCircle, Loader2, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { gestionarReserva } from "@/lib/services/reservas.service";
import type { Reserva } from "@/lib/types/reservas.types";

interface AdminReservasPanelProps {
  reservasPendientes: Reserva[];
  onReservaGestionada: (updated: Reserva) => void;
}

/**
 * AdminReservasPanel — Panel de aprobación/rechazo de reservas pendientes.
 * Responsabilidad única: gestión administrativa. Solo visible para ADMIN/JUNTA.
 * QA-06: El administrador puede aprobar/rechazar sin salir del dashboard.
 */
export function AdminReservasPanel({ reservasPendientes, onReservaGestionada }: AdminReservasPanelProps) {
  const [isPending, startTransition] = useTransition();
  const [procesando, setProcesando] = useState<string | null>(null);

  if (reservasPendientes.length === 0) return null;

  function handleAccion(reservaId: string, accion: "aprobar" | "rechazar") {
    setProcesando(reservaId);
    startTransition(async () => {
      try {
        const updated = await gestionarReserva(reservaId, accion);
        onReservaGestionada(updated);
      } finally {
        setProcesando(null);
      }
    });
  }

  return (
    <Card className="border-amber-200 bg-amber-50/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2 text-amber-800">
          <ClipboardList className="h-4 w-4" />
          Reservas pendientes de aprobación ({reservasPendientes.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-0">
        {reservasPendientes.map((reserva, i) => (
          <div key={reserva.id}>
            <div className="flex items-center justify-between py-3 gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium">{reserva.areaNombre}</p>
                  <StatusBadge estado={reserva.estado} />
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {reserva.residenteNombre} · Unidad {reserva.unidad} · {reserva.fecha}{" "}
                  {reserva.horaInicio}–{reserva.horaFin}
                </p>
                {reserva.notas && (
                  <p className="text-xs text-muted-foreground italic mt-0.5">"{reserva.notas}"</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {procesando === reserva.id ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs gap-1 border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => handleAccion(reserva.id, "rechazar")}
                      disabled={isPending}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Rechazar
                    </Button>
                    <Button
                      size="sm"
                      className="h-7 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => handleAccion(reserva.id, "aprobar")}
                      disabled={isPending}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Aprobar
                    </Button>
                  </>
                )}
              </div>
            </div>
            {i < reservasPendientes.length - 1 && <Separator />}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
