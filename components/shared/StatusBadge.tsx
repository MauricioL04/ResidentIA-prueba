import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import type { EstadoReserva } from "@/lib/types/reservas.types";
import type { EstadoCuota } from "@/lib/types/financiero.types";

type Estado = EstadoReserva | EstadoCuota;

const estadoConfig: Record<Estado, { label: string; variant: "success" | "warning" | "destructive" | "secondary" | "outline" }> = {
  confirmada: { label: "Confirmada",  variant: "success" },
  pendiente:  { label: "Pendiente",   variant: "warning" },
  rechazada:  { label: "Rechazada",   variant: "destructive" },
  cancelada:  { label: "Cancelada",   variant: "secondary" },
  pagada:     { label: "Pagada",      variant: "success" },
  vencida:    { label: "Vencida",     variant: "destructive" },
  parcial:    { label: "Parcial",     variant: "warning" },
};

interface StatusBadgeProps {
  estado: Estado;
  className?: string;
}

/** Badge semántico que mapea estados del dominio a colores consistentes. */
export function StatusBadge({ estado, className }: StatusBadgeProps) {
  const config = estadoConfig[estado];
  if (!config) return null;
  return (
    <Badge variant={config.variant} className={cn(className)}>
      {config.label}
    </Badge>
  );
}
