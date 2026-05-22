/**
 * ConcurrencyService — Simulación del patrón Redis Distributed Lock.
 *
 * ARQUITECTURA (Producción):
 *   Backend (Node.js/Python) ejecuta:
 *     SET slot:{areaId}:{fecha}:{hora} {userId} NX EX 180
 *   NX = solo si no existe (atómico), EX = TTL 180s
 *   Si retorna nil → otro proceso tiene el lock → rechazar reserva.
 *
 * SIMULACIÓN (Frontend / Mock):
 *   Map en memoria del módulo → persiste durante la sesión del navegador.
 *   Misma semántica: acquire es atómico, TTL expira automáticamente al consultar.
 *
 * Referencia QA-01 (caso de negocio): "El sistema confirma la reserva en <2s
 *   con 50 usuarios concurrentes" → implementado vía locks distribuidos + índices BD.
 */

const LOCK_TTL_MS = 3 * 60 * 1000; // 3 minutos (equivalente al EX del SETNX)

interface LockEntry {
  userId: string;
  acquiredAt: number;
  expiresAt: number;
}

/** Mapa de locks activos. Clave: `slot:{areaId}:{fecha}:{horaInicio}` */
const lockStore = new Map<string, LockEntry>();

function buildKey(areaId: string, fecha: string, horaInicio: string): string {
  return `slot:${areaId}:${fecha}:${horaInicio}`;
}

/** Limpia locks expirados (garbage collection local — Redis hace esto nativamente). */
function purgeExpired(): void {
  const now = Date.now();
  for (const [key, entry] of lockStore.entries()) {
    if (entry.expiresAt <= now) lockStore.delete(key);
  }
}

/**
 * Intenta adquirir el lock del slot.
 * @returns true si el lock fue adquirido, false si otro usuario lo posee.
 */
export function acquireLock(
  areaId: string,
  fecha: string,
  horaInicio: string,
  userId: string
): boolean {
  purgeExpired();
  const key = buildKey(areaId, fecha, horaInicio);
  const existing = lockStore.get(key);

  // Lock activo de otro usuario → rechazar (NX semántic)
  if (existing && existing.userId !== userId) return false;

  lockStore.set(key, {
    userId,
    acquiredAt: Date.now(),
    expiresAt: Date.now() + LOCK_TTL_MS,
  });
  return true;
}

/** Libera el lock si pertenece al userId que lo solicita (DEL con verificación). */
export function releaseLock(
  areaId: string,
  fecha: string,
  horaInicio: string,
  userId: string
): void {
  const key = buildKey(areaId, fecha, horaInicio);
  const entry = lockStore.get(key);
  if (entry?.userId === userId) lockStore.delete(key);
}

/**
 * Consulta el estado del lock para un slot dado.
 * @returns Objeto con `locked`, `expiresAt` (ms epoch) y si es del usuario actual.
 */
export function getLockStatus(
  areaId: string,
  fecha: string,
  horaInicio: string,
  currentUserId = "current-user"
): { locked: boolean; expiresAt?: number; isMyLock: boolean } {
  purgeExpired();
  const key = buildKey(areaId, fecha, horaInicio);
  const entry = lockStore.get(key);
  if (!entry) return { locked: false, isMyLock: false };
  return {
    locked: true,
    expiresAt: entry.expiresAt,
    isMyLock: entry.userId === currentUserId,
  };
}

/** Retorna todos los locks activos (útil para debugging y panel de administración). */
export function getAllActiveLocks(): Array<{
  key: string;
  userId: string;
  expiresAt: number;
}> {
  purgeExpired();
  return Array.from(lockStore.entries()).map(([key, entry]) => ({
    key,
    userId: entry.userId,
    expiresAt: entry.expiresAt,
  }));
}
