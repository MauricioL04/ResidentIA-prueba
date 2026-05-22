/** Tipos para el Módulo de Comunicación — HU-08, HU-09, HU-13 */

export type DestinatarioAnuncio = "todos" | "piso" | "bloque" | "junta";

export type TipoAnuncio = "informativo" | "urgente" | "mantenimiento" | "reunion";

/** Metadatos visuales para cada tipo de anuncio — mapea tipo → Tailwind classes. */
export const TIPO_ANUNCIO_CONFIG: Record<
  TipoAnuncio,
  { label: string; badgeClass: string; borderClass: string }
> = {
  informativo:   { label: "Informativo",   badgeClass: "bg-blue-100 text-blue-800",   borderClass: "border-l-blue-400" },
  urgente:       { label: "Urgente",       badgeClass: "bg-red-100 text-red-800",     borderClass: "border-l-red-500" },
  mantenimiento: { label: "Mantenimiento", badgeClass: "bg-amber-100 text-amber-800", borderClass: "border-l-amber-500" },
  reunion:       { label: "Reunión",       badgeClass: "bg-purple-100 text-purple-800", borderClass: "border-l-purple-400" },
};

export interface Anuncio {
  id: string;
  titulo: string;
  contenido: string;
  tipo: TipoAnuncio;
  destinatario: DestinatarioAnuncio;
  /** "Piso 3", "Bloque B" — solo cuando destinatario !== "todos" */
  destinatarioEspecifico?: string;
  autorId: string;
  autorNombre: string;
  publicadoEn: string;
  /** Conteo de residentes que leyeron el anuncio */
  leidos?: number;
  totalDestinatarios?: number;
}

export interface CrearAnuncioDto {
  titulo: string;
  contenido: string;
  tipo: TipoAnuncio;
  destinatario: DestinatarioAnuncio;
  destinatarioEspecifico?: string;
}

export type EstadoReunion = "programada" | "realizada" | "cancelada";

export interface Reunion {
  id: string;
  titulo: string;
  descripcion?: string;
  fecha: string;
  hora: string;
  lugar: string;
  convocadaPor: string;
  asistentesEsperados: number;
  asistentesConfirmados: string[];
  actaUrl?: string;
  estado: EstadoReunion;
  creadaEn: string;
}

export interface CrearReunionDto {
  titulo: string;
  descripcion?: string;
  fecha: string;
  hora: string;
  lugar: string;
  asistentesEsperados: number;
}
