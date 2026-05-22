/** Tipos para el Módulo Financiero — HU-03, HU-04 */

export type EstadoCuota = "pagada" | "pendiente" | "vencida" | "parcial";

export interface Cuota {
  id: string;
  residenteId: string;
  residenteNombre: string;
  unidad: string;
  mes: string;      /** "2026-05" */
  monto: number;    /** en PEN */
  estado: EstadoCuota;
  fechaVencimiento: string;
  fechaPago?: string;
  montoPagado?: number;
}

export interface ResumenFinanciero {
  totalRecaudado: number;
  totalPendiente: number;
  tasaMorosidad: number;     /** porcentaje 0-100 */
  cuotasVencidas: number;
  residentesMorosos: number;
}
