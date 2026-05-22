"use client";

import { useState } from "react";
import { Megaphone, CalendarDays } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AnuncioCard } from "./AnuncioCard";
import { NuevoAnuncioDialog } from "./NuevoAnuncioDialog";
import { ReunionesPanel } from "./ReunionesPanel";
import { ColaNotificaciones } from "./ColaNotificaciones";
import type { Anuncio, Reunion } from "@/lib/types/comunicacion.types";
import type { SessionPayload } from "@/lib/types/auth.types";

interface ComunicacionClientViewProps {
  anunciosIniciales: Anuncio[];
  reunionesIniciales: Reunion[];
  user: SessionPayload;
}

const PUEDE_PUBLICAR: Set<string> = new Set(["ADMIN", "JUNTA"]);

/**
 * ComunicacionClientView — Capa de interactividad del módulo de Comunicación.
 * Gestiona: tabs Anuncios|Reuniones, creación de anuncios (ADMIN/JUNTA), cola reactiva.
 * Separación SOLID: Server fetches data → Client handles interaction.
 */
export function ComunicacionClientView({
  anunciosIniciales,
  reunionesIniciales,
  user,
}: ComunicacionClientViewProps) {
  const [anuncios, setAnuncios] = useState<Anuncio[]>(anunciosIniciales);
  const puedePublicar = PUEDE_PUBLICAR.has(user.rol);

  function handleAnuncioCreado(nuevo: Anuncio) {
    setAnuncios((prev) => [nuevo, ...prev]);
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="anuncios">
        {/* Header de tabs + botón de acción */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <TabsList>
            <TabsTrigger value="anuncios" className="gap-2">
              <Megaphone className="h-4 w-4" />
              Anuncios ({anuncios.length})
            </TabsTrigger>
            <TabsTrigger value="reuniones" className="gap-2">
              <CalendarDays className="h-4 w-4" />
              Reuniones ({reunionesIniciales.length})
            </TabsTrigger>
          </TabsList>

          {puedePublicar && (
            <NuevoAnuncioDialog
              autorId={user.id}
              autorNombre={user.nombre}
              onAnuncioCreado={handleAnuncioCreado}
            />
          )}
        </div>

        {/* Contenido: Anuncios */}
        <TabsContent value="anuncios">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {anuncios.length === 0 ? (
              <div className="col-span-full py-16 text-center text-muted-foreground">
                <Megaphone className="h-10 w-10 mx-auto mb-3 opacity-20" />
                <p className="text-sm">No hay anuncios publicados aún</p>
              </div>
            ) : (
              anuncios.map((a) => <AnuncioCard key={a.id} anuncio={a} />)
            )}
          </div>
        </TabsContent>

        {/* Contenido: Reuniones */}
        <TabsContent value="reuniones">
          <ReunionesPanel reunionesIniciales={reunionesIniciales} userId={user.id} />
        </TabsContent>
      </Tabs>

      {/* Cola de notificaciones — visible solo para ADMIN/JUNTA */}
      {puedePublicar && <ColaNotificaciones />}
    </div>
  );
}
