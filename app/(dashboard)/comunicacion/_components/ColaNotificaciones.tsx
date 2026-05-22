"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, Loader2, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils/cn";
import {
  subscribeToQueue,
  purgeStale,
  type NotificacionQueueItem,
  type EstadoNotificacion,
} from "@/lib/services/notificaciones.service";

const ESTADO_ICON: Record<EstadoNotificacion, React.ReactNode> = {
  pendiente:   <Clock      className="h-3.5 w-3.5 text-amber-500" />,
  procesando:  <Loader2    className="h-3.5 w-3.5 text-blue-500 animate-spin" />,
  enviado:     <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
  fallido:     <XCircle    className="h-3.5 w-3.5 text-red-500" />,
};

const ESTADO_LABEL: Record<EstadoNotificacion, string> = {
  pendiente:  "En cola",
  procesando: "Enviando…",
  enviado:    "Completado",
  fallido:    "Fallido",
};

/**
 * ColaNotificaciones — Panel reactivo de la cola de notificaciones asíncronas.
 * Implementa el patrón Async Message Queue (HU-08): suscribe al servicio con pub/sub
 * local (simulación de WebSocket/SSE). Sin polling — solo push de actualizaciones.
 */
export function ColaNotificaciones() {
  const [items, setItems] = useState<NotificacionQueueItem[]>([]);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    // Limpieza de ítems expirados al montar
    purgeStale();
    // Suscripción reactiva — retorna cleanup para useEffect
    const unsubscribe = subscribeToQueue(setItems);
    return unsubscribe;
  }, []);

  if (items.length === 0) return null;

  const activos = items.filter((i) => i.estado === "pendiente" || i.estado === "procesando").length;

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Cola de notificaciones</span>
          {activos > 0 && (
            <span className="rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5">
              {activos} activo{activos !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        {collapsed
          ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
          : <ChevronUp   className="h-4 w-4 text-muted-foreground" />
        }
      </button>

      {/* Items */}
      {!collapsed && (
        <div className="divide-y divide-border">
          {items.map((item) => {
            const progress =
              item.destinatarioCount > 0
                ? Math.round((item.enviados / item.destinatarioCount) * 100)
                : 0;

            return (
              <div key={item.id} className="px-4 py-3 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {ESTADO_ICON[item.estado]}
                    <p className="text-xs font-medium truncate">{item.titulo}</p>
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-semibold shrink-0",
                      item.estado === "enviado"    && "text-emerald-600",
                      item.estado === "fallido"    && "text-red-600",
                      item.estado === "procesando" && "text-blue-600",
                      item.estado === "pendiente"  && "text-amber-600",
                    )}
                  >
                    {ESTADO_LABEL[item.estado]}
                  </span>
                </div>

                {(item.estado === "procesando" || item.estado === "enviado") && (
                  <div className="space-y-1">
                    <Progress value={progress} className="h-1.5" />
                    <p className="text-[10px] text-muted-foreground">
                      {item.enviados} / {item.destinatarioCount} destinatarios
                    </p>
                  </div>
                )}

                {item.estado === "fallido" && item.error && (
                  <p className="text-[10px] text-red-600">{item.error}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
