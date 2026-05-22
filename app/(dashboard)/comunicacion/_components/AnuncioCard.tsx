"use client";

import { Eye, Users } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { TIPO_ANUNCIO_CONFIG } from "@/lib/types/comunicacion.types";
import type { Anuncio } from "@/lib/types/comunicacion.types";

interface AnuncioCardProps {
  anuncio: Anuncio;
}

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "Hace menos de 1 hora";
  if (h < 24) return `Hace ${h}h`;
  const d = Math.floor(h / 24);
  return `Hace ${d}d`;
}

/**
 * AnuncioCard — Tarjeta de anuncio con estilo visual según tipo.
 * Responsabilidad única: renderizar un anuncio. Sin estado ni callbacks.
 */
export function AnuncioCard({ anuncio }: AnuncioCardProps) {
  const config = TIPO_ANUNCIO_CONFIG[anuncio.tipo];
  const lecturaRatio =
    anuncio.totalDestinatarios && anuncio.leidos !== undefined
      ? Math.round((anuncio.leidos / anuncio.totalDestinatarios) * 100)
      : null;

  return (
    <article
      className={cn(
        "rounded-xl border border-border bg-card p-4 border-l-4 hover:shadow-sm transition-shadow",
        config.borderClass
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", config.badgeClass)}>
            {config.label}
          </span>
          {anuncio.destinatarioEspecifico && (
            <span className="rounded-full px-2 py-0.5 text-[11px] bg-slate-100 text-slate-600">
              {anuncio.destinatarioEspecifico}
            </span>
          )}
        </div>
        <time className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
          {formatRelative(anuncio.publicadoEn)}
        </time>
      </div>

      {/* Contenido */}
      <h3 className="text-sm font-semibold text-foreground mb-1">{anuncio.titulo}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
        {anuncio.contenido}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
        <span className="text-xs text-muted-foreground">
          Por <span className="font-medium text-foreground">{anuncio.autorNombre}</span>
        </span>
        {lecturaRatio !== null && (
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="h-3 w-3" />
              {anuncio.totalDestinatarios}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Eye className="h-3 w-3" />
              {anuncio.leidos} ({lecturaRatio}%)
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
