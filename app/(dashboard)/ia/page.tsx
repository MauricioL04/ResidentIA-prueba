import type { Metadata } from "next";
import { Bot } from "lucide-react";

export const metadata: Metadata = { title: "Asistente IA" };

export default function IaPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-3 text-center text-muted-foreground">
      <Bot className="h-12 w-12 text-primary/30" />
      <p className="font-medium">Módulo IA — Chatbot RAG</p>
      <p className="text-sm">En desarrollo — Luis (Residente) · Thalia (Admin) · HU-10, HU-11</p>
    </div>
  );
}
