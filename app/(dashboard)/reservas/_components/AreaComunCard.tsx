"use client";

import { Users, Clock } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AreaComun } from "@/lib/types/reservas.types";

interface AreaComunCardProps {
  area: AreaComun;
  onReservar: (area: AreaComun) => void;
}

const TIPO_EMOJI: Record<string, string> = {
  salon_eventos: "🎉",
  piscina:       "🏊",
  gimnasio:      "💪",
  bbq:           "🔥",
  cochera:       "🚗",
  terraza:       "🌿",
};

/**
 * Tarjeta de área común — display unit del módulo de Reservas.
 * Principio SRP: solo muestra datos y emite evento de reservar.
 * La lógica de reserva vive en ReservaDialog.
 */
export function AreaComunCard({ area, onReservar }: AreaComunCardProps) {
  return (
    <Card className="flex flex-col hover:shadow-md transition-shadow">
      {/* Header visual con emoji y estado */}
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl" role="img" aria-label={area.tipo}>
              {TIPO_EMOJI[area.tipo] ?? "🏢"}
            </span>
            <div>
              <CardTitle className="text-base">{area.nombre}</CardTitle>
              <div className="flex items-center gap-1.5 mt-1">
                <Users className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  Hasta {area.capacidad} personas
                </span>
              </div>
            </div>
          </div>
          {area.requiereAprobacion && (
            <Badge variant="warning" className="text-[10px]">
              Aprobación requerida
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 pb-3">
        <p className="text-sm text-muted-foreground line-clamp-2">{area.descripcion}</p>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>
            {area.horaApertura} – {area.horaCierre}
          </span>
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <Button
          className="w-full"
          onClick={() => onReservar(area)}
          aria-label={`Reservar ${area.nombre}`}
        >
          Ver disponibilidad
        </Button>
      </CardFooter>
    </Card>
  );
}
