"use client";

import { useState, useTransition } from "react";
import { CalendarDays, MapPin, Users, FileText, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils/cn";
import { confirmarAsistencia } from "@/lib/services/comunicacion.service";
import type { Reunion, EstadoReunion } from "@/lib/types/comunicacion.types";

interface ReunionesPanelProps {
  reunionesIniciales: Reunion[];
  userId: string;
}

const ESTADO_CONFIG: Record<EstadoReunion, { label: string; variant: "info" | "success" | "secondary" }> = {
  programada: { label: "Programada", variant: "info" },
  realizada:  { label: "Realizada",  variant: "success" },
  cancelada:  { label: "Cancelada",  variant: "secondary" },
};

function formatFecha(fecha: string): string {
  return new Date(fecha + "T12:00:00Z").toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * ReunionesPanel — Lista de reuniones dividida en próximas y pasadas.
 * Permite confirmar asistencia (HU-09).
 */
export function ReunionesPanel({ reunionesIniciales, userId }: ReunionesPanelProps) {
  const [reuniones, setReuniones] = useState<Reunion[]>(reunionesIniciales);
  const [isPending, startTransition] = useTransition();

  const proximas = reuniones.filter((r) => r.estado === "programada");
  const pasadas  = reuniones.filter((r) => r.estado !== "programada");

  function handleConfirmar(reunionId: string) {
    startTransition(async () => {
      await confirmarAsistencia(reunionId, userId);
      setReuniones((prev) =>
        prev.map((r) =>
          r.id === reunionId && !r.asistentesConfirmados.includes(userId)
            ? { ...r, asistentesConfirmados: [...r.asistentesConfirmados, userId] }
            : r
        )
      );
    });
  }

  return (
    <div className="space-y-6">
      {/* Próximas reuniones */}
      <section>
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          Próximas reuniones ({proximas.length})
        </h3>
        {proximas.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            No hay reuniones programadas por el momento
          </p>
        ) : (
          <div className="space-y-3">
            {proximas.map((reunion) => {
              const yaConfirmado = reunion.asistentesConfirmados.includes(userId);
              const estado = ESTADO_CONFIG[reunion.estado];
              return (
                <article key={reunion.id} className="rounded-xl border border-border bg-card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-semibold">{reunion.titulo}</h4>
                      {reunion.descripcion && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {reunion.descripcion}
                        </p>
                      )}
                    </div>
                    <Badge variant={estado.variant}>{estado.label}</Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                      {formatFecha(reunion.fecha)} — {reunion.hora}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {reunion.lugar}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 shrink-0" />
                      {reunion.asistentesConfirmados.length} de {reunion.asistentesEsperados} confirmados
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-muted-foreground">
                      Convocada por <span className="font-medium text-foreground">{reunion.convocadaPor}</span>
                    </span>
                    {yaConfirmado ? (
                      <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Asistencia confirmada
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        onClick={() => handleConfirmar(reunion.id)}
                        disabled={isPending}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirmar asistencia
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <Separator />

      {/* Reuniones pasadas */}
      <section>
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          Reuniones pasadas ({pasadas.length})
        </h3>
        {pasadas.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Sin historial de reuniones</p>
        ) : (
          <div className="space-y-2">
            {pasadas.map((reunion) => {
              const estado = ESTADO_CONFIG[reunion.estado];
              return (
                <div
                  key={reunion.id}
                  className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">{reunion.titulo}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFecha(reunion.fecha)} — {reunion.asistentesConfirmados.length} asistentes
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={estado.variant} className="text-[10px]">{estado.label}</Badge>
                    {reunion.actaUrl && (
                      <a
                        href={reunion.actaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "text-xs text-primary hover:underline flex items-center gap-1"
                        )}
                      >
                        <FileText className="h-3 w-3" />
                        Acta
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
