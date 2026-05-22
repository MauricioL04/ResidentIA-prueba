import type { Metadata } from "next";
import { AlertTriangle, CalendarCheck, DollarSign, Users } from "lucide-react";
import { KpiCard } from "@/components/shared/KpiCard";
import { getResumenFinanciero } from "@/lib/services/financiero.service";
import { getReservas } from "@/lib/services/reservas.service";

export const metadata: Metadata = { title: "Dashboard" };

/** Dashboard overview — Server Component que hace fetch paralelo de datos.
 *  QA-07: datos cargados una sola vez aquí, pasados como props → sin waterfalls. */
export default async function DashboardPage() {
  const [resumen, reservas] = await Promise.all([
    getResumenFinanciero(),
    getReservas(),
  ]);

  const reservasActivas = reservas.filter(
    (r) => r.estado === "confirmada" || r.estado === "pendiente"
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Panel de control</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Resumen operativo del edificio · Mayo 2026
        </p>
      </div>

      {/* KPIs — QA-01: grid responsivo para tablets y monitores */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          titulo="Tasa de Morosidad"
          valor={`${resumen.tasaMorosidad}%`}
          descripcion={`${resumen.residentesMorosos} residente(s) con cuotas vencidas`}
          icon={AlertTriangle}
          tendencia={resumen.tasaMorosidad > 20 ? "negativa" : "positiva"}
          tendenciaValor={resumen.tasaMorosidad > 20 ? "Por encima del umbral recomendado" : "Dentro del rango saludable"}
        />
        <KpiCard
          titulo="Reservas Activas"
          valor={reservasActivas}
          descripcion="Confirmadas o pendientes de aprobación"
          icon={CalendarCheck}
          tendencia="neutral"
        />
        <KpiCard
          titulo="Recaudado (Mayo)"
          valor={`S/ ${resumen.totalRecaudado.toLocaleString("es-PE")}`}
          descripcion={`S/ ${resumen.totalPendiente.toLocaleString("es-PE")} pendiente`}
          icon={DollarSign}
          tendencia="positiva"
          tendenciaValor="Pagos actualizados"
        />
        <KpiCard
          titulo="Cuotas Vencidas"
          valor={resumen.cuotasVencidas}
          descripcion="Requieren notificación inmediata"
          icon={Users}
          tendencia={resumen.cuotasVencidas > 0 ? "negativa" : "positiva"}
        />
      </div>

      {/* Placeholder para gráficos — iteración siguiente */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-semibold text-foreground mb-1">Actividad reciente</h2>
        <p className="text-sm text-muted-foreground">
          Los gráficos de tendencia financiera y ocupación de áreas comunes
          se integrarán en la siguiente iteración.
        </p>
      </div>
    </div>
  );
}
