import type { Cuota, ResumenFinanciero } from "@/lib/types/financiero.types";

const CUOTAS_MOCK: Cuota[] = [
  { id: "c-1", residenteId: "u-1", residenteNombre: "Carlos Mendoza", unidad: "301", mes: "2026-05", monto: 280, estado: "pagada", fechaVencimiento: "2026-05-10", fechaPago: "2026-05-08", montoPagado: 280 },
  { id: "c-2", residenteId: "u-2", residenteNombre: "María Torres", unidad: "502", mes: "2026-05", monto: 280, estado: "vencida", fechaVencimiento: "2026-05-10" },
  { id: "c-3", residenteId: "u-3", residenteNombre: "Luis García", unidad: "101", mes: "2026-05", monto: 280, estado: "pendiente", fechaVencimiento: "2026-05-31" },
  { id: "c-4", residenteId: "u-4", residenteNombre: "Ana Quispe", unidad: "204", mes: "2026-05", monto: 280, estado: "pagada", fechaVencimiento: "2026-05-10", fechaPago: "2026-05-05", montoPagado: 280 },
  { id: "c-5", residenteId: "u-5", residenteNombre: "Jorge Ramos", unidad: "403", mes: "2026-05", monto: 280, estado: "vencida", fechaVencimiento: "2026-05-10" },
];

export async function getCuotas(): Promise<Cuota[]> {
  await new Promise((r) => setTimeout(r, 300));
  return CUOTAS_MOCK;
}

export async function getResumenFinanciero(): Promise<ResumenFinanciero> {
  await new Promise((r) => setTimeout(r, 200));
  const pagadas = CUOTAS_MOCK.filter((c) => c.estado === "pagada");
  const morosas = CUOTAS_MOCK.filter((c) => c.estado === "vencida");
  return {
    totalRecaudado: pagadas.reduce((s, c) => s + (c.montoPagado ?? 0), 0),
    totalPendiente: morosas.reduce((s, c) => s + c.monto, 0),
    tasaMorosidad: Math.round((morosas.length / CUOTAS_MOCK.length) * 100),
    cuotasVencidas: morosas.length,
    residentesMorosos: morosas.length,
  };
}
