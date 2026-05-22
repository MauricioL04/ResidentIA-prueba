/**
 * ComunicacionService — Capa de datos mockeada para HU-08, HU-09, HU-13.
 * Swap strategy: reemplazar el cuerpo de cada función por fetch() al backend
 * sin tocar los tipos ni los componentes que los consumen.
 */

import type {
  Anuncio,
  CrearAnuncioDto,
  Reunion,
  CrearReunionDto,
} from "@/lib/types/comunicacion.types";

// ── Mock data ──────────────────────────────────────────────────────────────────

let ANUNCIOS_MOCK: Anuncio[] = [
  {
    id: "anuncio-1",
    titulo: "Corte de agua programado — Sábado 24 de mayo",
    contenido:
      "Se informa a todos los residentes que el sábado 24 de mayo, de 08:00 a 14:00 horas, se realizará mantenimiento en la red principal de agua. Se recomienda almacenar agua con anticipación.",
    tipo: "mantenimiento",
    destinatario: "todos",
    autorId: "junta-1",
    autorNombre: "Junta Directiva",
    publicadoEn: "2026-05-20T08:00:00Z",
    leidos: 38,
    totalDestinatarios: 45,
  },
  {
    id: "anuncio-2",
    titulo: "Fuga de gas detectada — Bloque B",
    contenido:
      "URGENTE: Se ha detectado una fuga de gas menor en el ducto del Bloque B. El área está siendo atendida por el equipo de mantenimiento. Por favor evite encender llamas abiertas en los pisos 1 al 3 del Bloque B hasta nuevo aviso.",
    tipo: "urgente",
    destinatario: "bloque",
    destinatarioEspecifico: "Bloque B",
    autorId: "admin-1",
    autorNombre: "Administrador Principal",
    publicadoEn: "2026-05-21T07:30:00Z",
    leidos: 12,
    totalDestinatarios: 18,
  },
  {
    id: "anuncio-3",
    titulo: "Reunión de junta ordinaria — Junio 2026",
    contenido:
      "Se convoca a todos los residentes a la reunión ordinaria de junta del mes de junio. Temas: estado de cuenta mayo, proyecto pintura fachada, y elección de vocal de piso 5.",
    tipo: "reunion",
    destinatario: "todos",
    autorId: "junta-1",
    autorNombre: "Junta Directiva",
    publicadoEn: "2026-05-19T12:00:00Z",
    leidos: 29,
    totalDestinatarios: 45,
  },
  {
    id: "anuncio-4",
    titulo: "Nuevas normas de uso del gimnasio",
    contenido:
      "A partir del 1 de junio, el gimnasio contará con sistema de reservas por turnos de 1 hora. Se solicita respetar los horarios asignados y limpiar los equipos tras su uso.",
    tipo: "informativo",
    destinatario: "todos",
    autorId: "admin-1",
    autorNombre: "Administrador Principal",
    publicadoEn: "2026-05-18T10:00:00Z",
    leidos: 40,
    totalDestinatarios: 45,
  },
];

let REUNIONES_MOCK: Reunion[] = [
  {
    id: "reunion-1",
    titulo: "Reunión Ordinaria de Junta — Mayo 2026",
    descripcion:
      "Revisión del estado financiero de abril, aprobación de presupuesto para pintura de fachada y puntos varios.",
    fecha: "2026-05-28",
    hora: "19:00",
    lugar: "Salón de Eventos — Piso 1",
    convocadaPor: "Junta Directiva",
    asistentesEsperados: 45,
    asistentesConfirmados: ["user-res-1", "user-res-2", "user-res-3", "user-res-4"],
    estado: "programada",
    creadaEn: "2026-05-15T09:00:00Z",
  },
  {
    id: "reunion-2",
    titulo: "Asamblea Extraordinaria — Reglamento Interno",
    descripcion:
      "Discusión y votación de modificaciones al reglamento interno del edificio. Quórum mínimo requerido: 60% de propietarios.",
    fecha: "2026-06-10",
    hora: "18:30",
    lugar: "Salón de Eventos — Piso 1",
    convocadaPor: "Junta Directiva",
    asistentesEsperados: 45,
    asistentesConfirmados: ["user-res-1"],
    estado: "programada",
    creadaEn: "2026-05-20T11:00:00Z",
  },
  {
    id: "reunion-3",
    titulo: "Reunión Ordinaria de Junta — Abril 2026",
    descripcion: "Estado de cuenta marzo, informe de mantenimiento y puntos varios.",
    fecha: "2026-04-23",
    hora: "19:00",
    lugar: "Salón de Eventos — Piso 1",
    convocadaPor: "Junta Directiva",
    asistentesEsperados: 45,
    asistentesConfirmados: ["user-res-1", "user-res-2", "user-res-5", "user-res-6", "user-res-7"],
    actaUrl: "/actas/abril-2026.pdf",
    estado: "realizada",
    creadaEn: "2026-04-10T09:00:00Z",
  },
];

// ── Anuncios ───────────────────────────────────────────────────────────────────

export async function getAnuncios(): Promise<Anuncio[]> {
  await simulateLatency(300);
  return [...ANUNCIOS_MOCK].sort(
    (a, b) => new Date(b.publicadoEn).getTime() - new Date(a.publicadoEn).getTime()
  );
}

export async function crearAnuncio(dto: CrearAnuncioDto, autorId: string, autorNombre: string): Promise<Anuncio> {
  await simulateLatency(500);

  const nuevo: Anuncio = {
    id: `anuncio-${Date.now()}`,
    ...dto,
    autorId,
    autorNombre,
    publicadoEn: new Date().toISOString(),
    leidos: 0,
    totalDestinatarios: calcularDestinatarios(dto.destinatario),
  };

  ANUNCIOS_MOCK = [nuevo, ...ANUNCIOS_MOCK];
  return nuevo;
}

/** Cuenta aproximada de destinatarios según alcance (mockup). */
function calcularDestinatarios(destinatario: string): number {
  const map: Record<string, number> = {
    todos: 45,
    bloque: 18,
    piso: 6,
    junta: 5,
  };
  return map[destinatario] ?? 45;
}

// ── Reuniones ──────────────────────────────────────────────────────────────────

export async function getReuniones(): Promise<Reunion[]> {
  await simulateLatency(300);
  return [...REUNIONES_MOCK].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );
}

export async function crearReunion(dto: CrearReunionDto, convocadaPor: string): Promise<Reunion> {
  await simulateLatency(500);

  const nueva: Reunion = {
    id: `reunion-${Date.now()}`,
    ...dto,
    convocadaPor,
    asistentesConfirmados: [],
    estado: "programada",
    creadaEn: new Date().toISOString(),
  };

  REUNIONES_MOCK = [nueva, ...REUNIONES_MOCK];
  return nueva;
}

export async function confirmarAsistencia(reunionId: string, userId: string): Promise<void> {
  await simulateLatency(200);
  REUNIONES_MOCK = REUNIONES_MOCK.map((r) =>
    r.id === reunionId && !r.asistentesConfirmados.includes(userId)
      ? { ...r, asistentesConfirmados: [...r.asistentesConfirmados, userId] }
      : r
  );
}

// ── Utilidades ────────────────────────────────────────────────────────────────

function simulateLatency(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
