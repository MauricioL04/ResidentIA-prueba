"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** QA-03: Error boundary del módulo de Reservas.
 *  Captura errores de fetch del servidor sin romper toda la aplicación. */
export default function ReservasError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-center">
      <AlertTriangle className="h-12 w-12 text-destructive" />
      <div>
        <h2 className="text-lg font-semibold">Error al cargar las reservas</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {error.message ?? "Ocurrió un error inesperado. Por favor intenta de nuevo."}
        </p>
      </div>
      <Button variant="outline" onClick={reset}>
        <RefreshCw className="h-4 w-4" />
        Reintentar
      </Button>
    </div>
  );
}
