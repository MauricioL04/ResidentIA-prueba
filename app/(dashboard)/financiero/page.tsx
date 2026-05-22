import type { Metadata } from "next";
import { DollarSign } from "lucide-react";

export const metadata: Metadata = { title: "Financiero" };

export default function FinancieroPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-3 text-center text-muted-foreground">
      <DollarSign className="h-12 w-12 text-primary/30" />
      <p className="font-medium">Módulo Financiero</p>
      <p className="text-sm">En desarrollo — Responsable: Alejandro · HU-03, HU-04</p>
    </div>
  );
}
