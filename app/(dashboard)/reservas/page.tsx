import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { ReservasClientView } from "./_components/ReservasClientView";
import { getAreasComunes, getReservas } from "@/lib/services/reservas.service";
import { Skeleton } from "@/components/ui/skeleton";
import { SESSION_COOKIE } from "@/lib/constants/auth.constants";
import type { SessionPayload } from "@/lib/types/auth.types";

export const metadata: Metadata = { title: "Reservas" };

/** Página de Reservas — Server Component.
 *  Hace el fetch inicial en el servidor (fast TTFB).
 *  El estado interactivo (dialog, slots) vive en ReservasClientView. */
export default async function ReservasPage() {
  const cookieStore = await cookies();
  const session = JSON.parse(cookieStore.get(SESSION_COOKIE)?.value ?? "{}") as SessionPayload;
  const [areas, reservas] = await Promise.all([getAreasComunes(), getReservas()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reservas de Áreas Comunes</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Consulta la disponibilidad y reserva los espacios del edificio · HU-05
        </p>
      </div>
      <Suspense fallback={<ReservasPageSkeleton />}>
        <ReservasClientView
          areasIniciales={areas}
          reservasIniciales={reservas}
          userRole={session.rol ?? "RESIDENTE"}
        />
      </Suspense>
    </div>
  );
}

function ReservasPageSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-52 rounded-xl" />
      ))}
    </div>
  );
}
