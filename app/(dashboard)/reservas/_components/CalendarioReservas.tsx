"use client";

import { useState, useEffect, useTransition } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";
import { getSlotsDisponibles } from "@/lib/services/reservas.service";
import type { SlotDisponible, AreaComun } from "@/lib/types/reservas.types";

interface CalendarioReservasProps {
  area: AreaComun;
  onSlotSeleccionado: (slot: SlotDisponible) => void;
  slotSeleccionado: SlotDisponible | null;
}

function getFechaISO(date: Date): string {
  return date.toISOString().split("T")[0];
}

function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

/**
 * CalendarioReservas — Muestra disponibilidad semanal de un área.
 * QA-01: El sistema debe confirmar reservas en <2s.
 *        - Los slots se cargan de forma asíncrona con useTransition (no bloquea UI).
 *        - Skeleton se muestra mientras carga (QA-07: UX responsivo).
 */
export function CalendarioReservas({
  area,
  onSlotSeleccionado,
  slotSeleccionado,
}: CalendarioReservasProps) {
  const [fechaBase, setFechaBase] = useState(() => new Date());
  const [slots, setSlots] = useState<SlotDisponible[]>([]);
  const [isPending, startTransition] = useTransition();

  const fechaSeleccionadaISO = getFechaISO(fechaBase);

  useEffect(() => {
    startTransition(async () => {
      const data = await getSlotsDisponibles(area.id, fechaSeleccionadaISO);
      setSlots(data);
    });
  }, [area.id, fechaSeleccionadaISO]);

  const diasSemana = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(
      new Date(
        fechaBase.getFullYear(),
        fechaBase.getMonth(),
        fechaBase.getDate() - fechaBase.getDay() + 1 + i
      ),
      0
    );
    return d;
  });

  return (
    <div className="space-y-4">
      {/* Selector de semana */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setFechaBase((d) => addDays(d, -7))}
          aria-label="Semana anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium">
          {fechaBase.toLocaleDateString("es-PE", { month: "long", year: "numeric" })}
        </span>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setFechaBase((d) => addDays(d, 7))}
          aria-label="Semana siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Días de la semana */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {["L", "M", "X", "J", "V", "S", "D"].map((dia) => (
          <div key={dia} className="text-xs font-medium text-muted-foreground py-1">
            {dia}
          </div>
        ))}
        {diasSemana.map((dia) => {
          const esHoy = getFechaISO(dia) === getFechaISO(new Date());
          const esDiaSeleccionado = getFechaISO(dia) === fechaSeleccionadaISO;
          return (
            <button
              key={getFechaISO(dia)}
              onClick={() => setFechaBase(dia)}
              className={cn(
                "rounded-lg py-2 text-sm font-medium transition-colors",
                esDiaSeleccionado
                  ? "bg-primary text-primary-foreground"
                  : esHoy
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-muted text-foreground"
              )}
            >
              {dia.getDate()}
            </button>
          );
        })}
      </div>

      {/* Slots del día seleccionado */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold">
            Disponibilidad —{" "}
            {fechaBase.toLocaleDateString("es-PE", {
              weekday: "long",
              day: "numeric",
              month: "short",
            })}
          </h4>
          {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
        </div>

        {isPending ? (
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 rounded-lg" />
            ))}
          </div>
        ) : slots.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No hay slots disponibles para esta fecha
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {slots.map((slot) => {
              const isSelected =
                slotSeleccionado?.horaInicio === slot.horaInicio &&
                slotSeleccionado.fecha === slot.fecha;
              return (
                <button
                  key={`${slot.fecha}-${slot.horaInicio}`}
                  disabled={!slot.disponible}
                  onClick={() => slot.disponible && onSlotSeleccionado(slot)}
                  className={cn(
                    "rounded-lg border px-3 py-2.5 text-sm font-medium transition-all",
                    slot.disponible
                      ? isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-primary hover:bg-primary/5 hover:text-primary"
                      : "border-border bg-muted text-muted-foreground line-through cursor-not-allowed"
                  )}
                >
                  {slot.horaInicio} – {slot.horaFin}
                  {!slot.disponible && (
                    <span className="block text-[10px] font-normal">Ocupado</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
