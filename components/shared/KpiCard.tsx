import * as React from "react";
import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

/**
 * Tarjeta de métrica reutilizable (Open/Closed Principle).
 * Acepta cualquier métrica sin modificar el componente base.
 * Usada en el Dashboard para mostrar KPIs del edificio.
 */
interface KpiCardProps {
  titulo: string;
  valor: string | number;
  descripcion?: string;
  icon: LucideIcon;
  tendencia?: "positiva" | "negativa" | "neutral";
  tendenciaValor?: string;
  className?: string;
}

export function KpiCard({
  titulo,
  valor,
  descripcion,
  icon: Icon,
  tendencia,
  tendenciaValor,
  className,
}: KpiCardProps) {
  const tendenciaColor =
    tendencia === "positiva"
      ? "text-emerald-600"
      : tendencia === "negativa"
      ? "text-red-500"
      : "text-muted-foreground";

  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{titulo}</p>
            <p className="text-3xl font-bold tracking-tight">{valor}</p>
            {descripcion && (
              <p className="text-xs text-muted-foreground">{descripcion}</p>
            )}
          </div>
          <div className="rounded-lg bg-primary/10 p-2.5">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
        {tendenciaValor && (
          <p className={cn("mt-3 text-xs font-medium", tendenciaColor)}>
            {tendenciaValor}
          </p>
        )}
      </CardContent>
      {/* Accent bar decorativa */}
      <div className="absolute left-0 top-0 h-full w-1 bg-primary" />
    </Card>
  );
}
