"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ComunicacionError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ComunicacionError]", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-center">
      <AlertTriangle className="h-12 w-12 text-destructive/50" />
      <div>
        <p className="font-semibold text-foreground">No se pudo cargar el módulo de comunicación</p>
        <p className="text-sm text-muted-foreground mt-1">
          {error.message || "Error inesperado. Por favor intenta nuevamente."}
        </p>
      </div>
      <Button variant="outline" onClick={reset}>
        Reintentar
      </Button>
    </div>
  );
}
