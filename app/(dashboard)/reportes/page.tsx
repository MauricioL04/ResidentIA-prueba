import type { Metadata } from "next";
import { FileBarChart } from "lucide-react";

export const metadata: Metadata = { title: "Reportes" };

export default function ReportesPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-3 text-center text-muted-foreground">
      <FileBarChart className="h-12 w-12 text-primary/30" />
      <p className="font-medium">Módulo de Reportes y Auditoría</p>
      <p className="text-sm">En desarrollo — Responsable: Raúl · HU-12</p>
    </div>
  );
}
