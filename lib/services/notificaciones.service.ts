/**
 * NotificacionesService — Simulación del patrón Async Message Queue.
 *
 * ARQUITECTURA (Producción):
 *   Backend utiliza Redis + Bull (Node) / Celery (Python):
 *     await notificationQueue.add({ anuncioId, titulo, recipients });
 *   Workers procesan en background → actualizan estado en BD → WebSocket al cliente.
 *
 * SIMULACIÓN (Frontend / Mock):
 *   - Array en memoria del módulo actúa como la cola.
 *   - Pub/Sub local mediante Set<QueueListener> → notifica a subscribers en cambios.
 *   - Procesamiento asíncrono con setTimeout encadenados (simula workers).
 *
 * Referencia QA-08 (caso de negocio): "Notificaciones asíncronas sin degradación
 *   de rendimiento al escalar de 1 a 50 edificios" → workers escalables horizontalmente.
 */

export type EstadoNotificacion = "pendiente" | "procesando" | "enviado" | "fallido";

export interface NotificacionQueueItem {
  id: string;
  anuncioId: string;
  titulo: string;
  destinatarioCount: number;
  enviados: number;
  estado: EstadoNotificacion;
  creadaEn: string;
  completadaEn?: string;
  error?: string;
}

type QueueListener = (items: NotificacionQueueItem[]) => void;

// ── Estado singleton de la cola ────────────────────────────────────────────────
let queue: NotificacionQueueItem[] = [];
const listeners = new Set<QueueListener>();

/** Notifica a todos los suscriptores con el estado actual de la cola. */
function broadcast(): void {
  const snapshot = [...queue];
  listeners.forEach((fn) => fn(snapshot));
}

/** Actualiza un ítem en la cola y notifica a suscriptores. */
function updateItem(id: string, updates: Partial<NotificacionQueueItem>): void {
  queue = queue.map((item) => (item.id === id ? { ...item, ...updates } : item));
  broadcast();
}

// ── API pública ────────────────────────────────────────────────────────────────

/**
 * Suscribe a cambios en la cola. Retorna función de cleanup para useEffect.
 * En producción: reemplazar por conexión WebSocket/SSE al backend.
 */
export function subscribeToQueue(fn: QueueListener): () => void {
  listeners.add(fn);
  fn([...queue]); // snapshot inmediato al suscribirse
  return () => listeners.delete(fn);
}

/** Retorna snapshot actual de la cola (sin reactividad). */
export function getQueue(): NotificacionQueueItem[] {
  return [...queue];
}

/**
 * Encola una nueva notificación y dispara el procesamiento asíncrono.
 * En producción: POST /api/notifications con el payload → Bull job creado en backend.
 */
export async function encolarNotificacion(
  anuncioId: string,
  titulo: string,
  destinatarioCount: number
): Promise<NotificacionQueueItem> {
  const item: NotificacionQueueItem = {
    id:                `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    anuncioId,
    titulo,
    destinatarioCount,
    enviados:          0,
    estado:            "pendiente",
    creadaEn:          new Date().toISOString(),
  };

  queue.push(item);
  broadcast();

  // Dispara el procesamiento sin bloquear
  processItemAsync(item.id, destinatarioCount);

  return item;
}

/** Limpia ítems completados o fallidos mayores a 5 minutos (TTL de la cola). */
export function purgeStale(): void {
  const cutoff = Date.now() - 5 * 60 * 1000;
  const before = queue.length;
  queue = queue.filter((item) => {
    if (item.estado === "pendiente" || item.estado === "procesando") return true;
    return new Date(item.completadaEn ?? item.creadaEn).getTime() > cutoff;
  });
  if (queue.length !== before) broadcast();
}

// ── Procesamiento asíncrono (simula workers de Bull) ──────────────────────────

async function processItemAsync(id: string, total: number): Promise<void> {
  await delay(600 + Math.random() * 400);
  updateItem(id, { estado: "procesando" });

  // Envío por lotes de 10 (simula bulk email/push)
  const batchSize = 10;
  let sent = 0;
  while (sent < total) {
    await delay(250 + Math.random() * 350);
    sent = Math.min(sent + batchSize, total);
    updateItem(id, { enviados: sent });
  }

  // Tasa de éxito simulada del 95 %
  if (Math.random() > 0.05) {
    updateItem(id, {
      estado:        "enviado",
      enviados:       total,
      completadaEn:  new Date().toISOString(),
    });
  } else {
    updateItem(id, {
      estado: "fallido",
      error:  "Error de conexión con el servidor SMTP. Reintentar manualmente.",
    });
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
