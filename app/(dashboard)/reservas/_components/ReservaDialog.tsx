"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarioReservas } from "./CalendarioReservas";
import { crearReserva } from "@/lib/services/reservas.service";
import type { AreaComun, SlotDisponible, Reserva } from "@/lib/types/reservas.types";

interface ReservaDialogProps {
  area: AreaComun | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReservaCreada: (reserva: Reserva) => void;
}

type Step = "calendario" | "formulario" | "confirmacion";

/**
 * ReservaDialog — Flujo de 3 pasos para HU-05.
 * Criterios de aceptación:
 * - CA-1: Calendario muestra disponibilidad real (via service mock → Redis en prod).
 * - CA-2: Control de concurrencia delegado al backend (distributed lock Redis).
 * - CA-3: Confirmación visual con código de reserva.
 */
export function ReservaDialog({ area, open, onOpenChange, onReservaCreada }: ReservaDialogProps) {
  const [step, setStep] = useState<Step>("calendario");
  const [slotSeleccionado, setSlotSeleccionado] = useState<SlotDisponible | null>(null);
  const [numeroPersonas, setNumeroPersonas] = useState(1);
  const [notas, setNotas] = useState("");
  const [reservaCreada, setReservaCreada] = useState<Reserva | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClose(isOpen: boolean) {
    if (!isOpen) {
      setStep("calendario");
      setSlotSeleccionado(null);
      setNumeroPersonas(1);
      setNotas("");
      setReservaCreada(null);
    }
    onOpenChange(isOpen);
  }

  function handleConfirmar() {
    if (!slotSeleccionado || !area) return;
    startTransition(async () => {
      const reserva = await crearReserva({
        areaId: area.id,
        fecha: slotSeleccionado.fecha,
        horaInicio: slotSeleccionado.horaInicio,
        horaFin: slotSeleccionado.horaFin,
        numeroPersonas,
        notas: notas || undefined,
      });
      setReservaCreada(reserva);
      setStep("confirmacion");
      onReservaCreada(reserva);
    });
  }

  if (!area) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        {step === "calendario" && (
          <>
            <DialogHeader>
              <DialogTitle>Reservar — {area.nombre}</DialogTitle>
              <DialogDescription>
                Selecciona el día y horario de tu preferencia
              </DialogDescription>
            </DialogHeader>
            <CalendarioReservas
              area={area}
              onSlotSeleccionado={setSlotSeleccionado}
              slotSeleccionado={slotSeleccionado}
            />
            <DialogFooter>
              <Button
                disabled={!slotSeleccionado}
                onClick={() => setStep("formulario")}
                className="w-full"
              >
                Continuar
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "formulario" && slotSeleccionado && (
          <>
            <DialogHeader>
              <DialogTitle>Confirmar reserva</DialogTitle>
              <DialogDescription>
                {slotSeleccionado.fecha} · {slotSeleccionado.horaInicio} – {slotSeleccionado.horaFin}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="personas">Número de personas</Label>
                <Input
                  id="personas"
                  type="number"
                  min={1}
                  max={area.capacidad}
                  value={numeroPersonas}
                  onChange={(e) => setNumeroPersonas(Math.min(area.capacidad, Math.max(1, +e.target.value)))}
                />
                <p className="text-xs text-muted-foreground">Máximo {area.capacidad} personas</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notas">Notas adicionales (opcional)</Label>
                <Input
                  id="notas"
                  placeholder="Ej: Cumpleaños, reunión de trabajo…"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                />
              </div>
              {area.requiereAprobacion && (
                <p className="text-xs text-amber-600 bg-amber-50 rounded-md px-3 py-2">
                  Esta área requiere aprobación del administrador. Tu reserva quedará en estado <strong>pendiente</strong>.
                </p>
              )}
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setStep("calendario")}>
                Volver
              </Button>
              <Button onClick={handleConfirmar} disabled={isPending}>
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {isPending ? "Creando reserva…" : "Confirmar reserva"}
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "confirmacion" && reservaCreada && (
          <>
            <DialogHeader>
              <DialogTitle>¡Reserva creada!</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <CheckCircle2 className="h-16 w-16 text-primary" />
              <div>
                <p className="font-semibold text-lg">{area.nombre}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {reservaCreada.fecha} · {reservaCreada.horaInicio} – {reservaCreada.horaFin}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted px-6 py-3">
                <p className="text-xs text-muted-foreground">Código de reserva</p>
                <p className="font-mono font-bold text-lg text-primary">
                  {reservaCreada.codigoReserva}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Se enviará una confirmación a tu correo electrónico.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" className="w-full" onClick={() => handleClose(false)}>
                Cerrar
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
