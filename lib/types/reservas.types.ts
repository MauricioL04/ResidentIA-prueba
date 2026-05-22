/** Tipos para el Módulo de Reservas — HU-05, HU-06, HU-07 */

export type EstadoReserva = "confirmada" | "pendiente" | "rechazada" | "cancelada";

export type TipoAreaComun =
  | "salon_eventos"
  | "piscina"
  | "gimnasio"
  | "bbq"
  | "cochera"
  | "terraza";

export interface AreaComun {
  id: string;
  nombre: string;
  tipo: TipoAreaComun;
  descripcion: string;
  capacidad: number;
  imageUrl: string;
  requiereAprobacion: boolean;
  horaApertura: string; /** "08:00" */
  horaCierre: string;   /** "22:00" */
  activa: boolean;
}

export interface SlotDisponible {
  fecha: string;         /** ISO date: "2026-05-21" */
  horaInicio: string;    /** "10:00" */
  horaFin: string;       /** "12:00" */
  disponible: boolean;
}

export interface Reserva {
  id: string;
  areaId: string;
  areaNombre: string;
  residenteId: string;
  residenteNombre: string;
  unidad: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: EstadoReserva;
  numeroPersonas: number;
  notas?: string;
  codigoReserva: string;
  creadaEn: string;
}

export interface CrearReservaDto {
  areaId: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  numeroPersonas: number;
  notas?: string;
}
