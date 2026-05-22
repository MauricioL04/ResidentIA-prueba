"use client";

import { useState, useTransition } from "react";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { crearAnuncio } from "@/lib/services/comunicacion.service";
import { encolarNotificacion } from "@/lib/services/notificaciones.service";
import type { Anuncio, TipoAnuncio, DestinatarioAnuncio } from "@/lib/types/comunicacion.types";

interface NuevoAnuncioDialogProps {
  autorId: string;
  autorNombre: string;
  onAnuncioCreado: (anuncio: Anuncio) => void;
}

const TIPO_OPTIONS: { value: TipoAnuncio; label: string }[] = [
  { value: "informativo",   label: "Informativo" },
  { value: "urgente",       label: "Urgente" },
  { value: "mantenimiento", label: "Mantenimiento" },
  { value: "reunion",       label: "Reunión" },
];

const DESTINATARIO_OPTIONS: { value: DestinatarioAnuncio; label: string }[] = [
  { value: "todos",  label: "Todos los residentes" },
  { value: "bloque", label: "Por bloque" },
  { value: "piso",   label: "Por piso" },
  { value: "junta",  label: "Solo junta" },
];

/**
 * NuevoAnuncioDialog — Formulario de creación de anuncio.
 * Al confirmar: crea el anuncio y encola la notificación asíncrona (HU-08).
 */
export function NuevoAnuncioDialog({ autorId, autorNombre, onAnuncioCreado }: NuevoAnuncioDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [titulo, setTitulo] = useState("");
  const [contenido, setContenido] = useState("");
  const [tipo, setTipo] = useState<TipoAnuncio>("informativo");
  const [destinatario, setDestinatario] = useState<DestinatarioAnuncio>("todos");
  const [destinatarioEspecifico, setDestinatarioEspecifico] = useState("");
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setTitulo("");
    setContenido("");
    setTipo("informativo");
    setDestinatario("todos");
    setDestinatarioEspecifico("");
    setError(null);
  }

  function handleOpenChange(value: boolean) {
    if (!value) resetForm();
    setOpen(value);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!titulo.trim() || !contenido.trim()) {
      setError("El título y el contenido son obligatorios.");
      return;
    }
    if ((destinatario === "bloque" || destinatario === "piso") && !destinatarioEspecifico.trim()) {
      setError("Especifica el bloque o piso de destino.");
      return;
    }

    startTransition(async () => {
      try {
        const anuncio = await crearAnuncio(
          {
            titulo: titulo.trim(),
            contenido: contenido.trim(),
            tipo,
            destinatario,
            destinatarioEspecifico: destinatarioEspecifico.trim() || undefined,
          },
          autorId,
          autorNombre
        );

        // Encola notificación asíncrona sin bloquear el cierre del dialog (HU-08)
        encolarNotificacion(anuncio.id, anuncio.titulo, anuncio.totalDestinatarios ?? 45);

        onAnuncioCreado(anuncio);
        handleOpenChange(false);
      } catch {
        setError("No se pudo publicar el anuncio. Intenta nuevamente.");
      }
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} className="gap-2">
        <Plus className="h-4 w-4" />
        Nuevo Anuncio
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Publicar nuevo anuncio</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            {/* Tipo */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="tipo">Tipo</Label>
                <Select value={tipo} onValueChange={(v) => setTipo(v as TipoAnuncio)}>
                  <SelectTrigger id="tipo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIPO_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="destinatario">Destinatario</Label>
                <Select value={destinatario} onValueChange={(v) => setDestinatario(v as DestinatarioAnuncio)}>
                  <SelectTrigger id="destinatario">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DESTINATARIO_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Destinatario específico */}
            {(destinatario === "bloque" || destinatario === "piso") && (
              <div className="space-y-1.5">
                <Label htmlFor="dest-esp">
                  {destinatario === "bloque" ? "Bloque" : "Piso"} específico
                </Label>
                <Input
                  id="dest-esp"
                  placeholder={destinatario === "bloque" ? "Ej: Bloque B" : "Ej: Piso 3"}
                  value={destinatarioEspecifico}
                  onChange={(e) => setDestinatarioEspecifico(e.target.value)}
                />
              </div>
            )}

            {/* Título */}
            <div className="space-y-1.5">
              <Label htmlFor="titulo">Título</Label>
              <Input
                id="titulo"
                placeholder="Título del anuncio"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                maxLength={100}
              />
            </div>

            {/* Contenido */}
            <div className="space-y-1.5">
              <Label htmlFor="contenido">Contenido</Label>
              <Textarea
                id="contenido"
                placeholder="Describe el anuncio con detalle..."
                value={contenido}
                onChange={(e) => setContenido(e.target.value)}
                rows={4}
                maxLength={1000}
              />
              <p className="text-xs text-muted-foreground text-right">{contenido.length}/1000</p>
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending} className="gap-2">
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Publicar anuncio
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
