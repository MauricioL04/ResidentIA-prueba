import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ComunicacionClientView } from "./_components/ComunicacionClientView";
import { getAnuncios, getReuniones } from "@/lib/services/comunicacion.service";
import { SESSION_COOKIE } from "@/lib/constants/auth.constants";
import type { SessionPayload } from "@/lib/types/auth.types";

export const metadata: Metadata = { title: "Comunicación" };

/** Comunicación — Server Component. Fetch paralelo en servidor → Client para interacción. */
export default async function ComunicacionPage() {
  const cookieStore = await cookies();
  const user = JSON.parse(cookieStore.get(SESSION_COOKIE)?.value ?? "{}") as SessionPayload;

  const [anuncios, reuniones] = await Promise.all([getAnuncios(), getReuniones()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Comunicación</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Anuncios del edificio, convocatorias y notificaciones · HU-08, HU-09, HU-13
        </p>
      </div>
      <ComunicacionClientView
        anunciosIniciales={anuncios}
        reunionesIniciales={reuniones}
        user={user}
      />
    </div>
  );
}
