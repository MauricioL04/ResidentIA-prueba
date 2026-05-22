/**
 * Servicio de Reservas — capa de datos mockeada.
 * Swap strategy: reemplazar el cuerpo de cada función por fetch() al backend
 * sin cambiar los tipos de retorno. Los componentes no se enteran del cambio.
 */

import type { AreaComun, Reserva, SlotDisponible, CrearReservaDto } from "@/lib/types/reservas.types";

const AREAS_COMUNES: AreaComun[] = [
  {
    id: "area-1",
    nombre: "Salón de Eventos",
    tipo: "salon_eventos",
    descripcion: "Espacio para celebraciones y reuniones grandes. Aforo máximo 60 personas.",
    capacidad: 60,
    imageUrl: "/images/salon.jpg",
    requiereAprobacion: true,
    horaApertura: "09:00",
    horaCierre: "22:00",
    activa: true,
  },
  {
    id: "area-2",
    nombre: "Piscina",
    tipo: "piscina",
    descripcion: "Piscina temperada con área de descanso. Uso por turnos de 2 horas.",
    capacidad: 20,
    imageUrl: "/images/piscina.jpg",
    requiereAprobacion: false,
    horaApertura: "07:00",
    horaCierre: "20:00",
    activa: true,
  },
  {
    id: "area-3",
    nombre: "Gimnasio",
    tipo: "gimnasio",
    descripcion: "Equipado con cardio y pesas. Reserva de 1 hora por residente.",
    capacidad: 10,
    imageUrl: "/images/gimnasio.jpg",
    requiereAprobacion: false,
    horaApertura: "05:30",
    horaCierre: "22:00",
    activa: true,
  },
  {
    id: "area-4",
    nombre: "Área BBQ",
    tipo: "bbq",
    descripcion: "Zona de parrillas con mesas exteriores. Para grupos de hasta 15 personas.",
    capacidad: 15,
    imageUrl: "/images/bbq.jpg",
    requiereAprobacion: false,
    horaApertura: "10:00",
    horaCierre: "21:00",
    activa: true,
  },
];

const RESERVAS_MOCK: Reserva[] = [
  {
    id: "res-1",
    areaId: "area-1",
    areaNombre: "Salón de Eventos",
    residenteId: "user-1",
    residenteNombre: "Carlos Mendoza",
    unidad: "301",
    fecha: "2026-05-24",
    horaInicio: "18:00",
    horaFin: "22:00",
    estado: "confirmada",
    numeroPersonas: 40,
    notas: "Cumpleaños",
    codigoReserva: "RES-2405-001",
    creadaEn: "2026-05-20T10:00:00Z",
  },
  {
    id: "res-2",
    areaId: "area-2",
    areaNombre: "Piscina",
    residenteId: "user-2",
    residenteNombre: "María Torres",
    unidad: "502",
    fecha: "2026-05-21",
    horaInicio: "10:00",
    horaFin: "12:00",
    estado: "confirmada",
    numeroPersonas: 4,
    codigoReserva: "RES-2105-002",
    creadaEn: "2026-05-19T09:00:00Z",
  },
  {
    id: "res-3",
    areaId: "area-3",
    areaNombre: "Gimnasio",
    residenteId: "user-3",
    residenteNombre: "Luis García",
    unidad: "101",
    fecha: "2026-05-21",
    horaInicio: "07:00",
    horaFin: "08:00",
    estado: "pendiente",
    numeroPersonas: 1,
    codigoReserva: "RES-2105-003",
    creadaEn: "2026-05-20T18:00:00Z",
  },
];

export async function getAreasComunes(): Promise<AreaComun[]> {
  await simulateLatency(300);
  return AREAS_COMUNES.filter((a) => a.activa);
}

export async function getAreaComun(id: string): Promise<AreaComun | null> {
  await simulateLatency(200);
  return AREAS_COMUNES.find((a) => a.id === id) ?? null;
}

export async function getSlotsDisponibles(
  areaId: string,
  fecha: string
): Promise<SlotDisponible[]> {
  await simulateLatency(400);

  const area = AREAS_COMUNES.find((a) => a.id === areaId);
  if (!area) return [];

  const reservasDelDia = RESERVAS_MOCK.filter(
    (r) => r.areaId === areaId && r.fecha === fecha && r.estado !== "cancelada"
  );

  const slots: SlotDisponible[] = [];
  const startHour = parseInt(area.horaApertura.split(":")[0]);
  const endHour = parseInt(area.horaCierre.split(":")[0]);

  for (let h = startHour; h < endHour; h += 2) {
    const horaInicio = `${String(h).padStart(2, "0")}:00`;
    const horaFin = `${String(h + 2).padStart(2, "0")}:00`;

    const ocupado = reservasDelDia.some(
      (r) => r.horaInicio === horaInicio || r.horaFin === horaFin
    );

    slots.push({ fecha, horaInicio, horaFin, disponible: !ocupado });
  }

  return slots;
}

export async function getReservas(): Promise<Reserva[]> {
  await simulateLatency(300);
  return RESERVAS_MOCK;
}

export async function crearReserva(dto: CrearReservaDto): Promise<Reserva> {
  await simulateLatency(600);

  const area = AREAS_COMUNES.find((a) => a.id === dto.areaId);
  if (!area) throw new Error("Área no encontrada");

  const nuevaReserva: Reserva = {
    id: `res-${Date.now()}`,
    areaId: dto.areaId,
    areaNombre: area.nombre,
    residenteId: "current-user",
    residenteNombre: "Usuario Actual",
    unidad: "201",
    fecha: dto.fecha,
    horaInicio: dto.horaInicio,
    horaFin: dto.horaFin,
    estado: area.requiereAprobacion ? "pendiente" : "confirmada",
    numeroPersonas: dto.numeroPersonas,
    notas: dto.notas,
    codigoReserva: `RES-${dto.fecha.replace(/-/g, "").slice(4)}-${String(Date.now()).slice(-3)}`,
    creadaEn: new Date().toISOString(),
  };

  RESERVAS_MOCK.push(nuevaReserva);
  return nuevaReserva;
}

export async function gestionarReserva(
  reservaId: string,
  accion: "aprobar" | "rechazar",
  motivo?: string
): Promise<Reserva> {
  await simulateLatency(400);

  const idx = RESERVAS_MOCK.findIndex((r) => r.id === reservaId);
  if (idx === -1) throw new Error("Reserva no encontrada");

  const updated: Reserva = {
    ...RESERVAS_MOCK[idx],
    estado: accion === "aprobar" ? "confirmada" : "cancelada",
    notas: motivo ?? RESERVAS_MOCK[idx].notas,
  };
  RESERVAS_MOCK[idx] = updated;
  return updated;
}

/** Simula la latencia de red para desarrollo */
function simulateLatency(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
