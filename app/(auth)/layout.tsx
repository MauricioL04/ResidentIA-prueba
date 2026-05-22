import { Building2 } from "lucide-react";

/** Layout para rutas de autenticación: centrado, sin sidebar. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-emerald-50 px-4">
      <div className="mb-8 flex flex-col items-center gap-2">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary shadow-md">
          <Building2 className="h-6 w-6 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">ResidentIA</h1>
        <p className="text-sm text-muted-foreground">Administración inteligente de edificios</p>
      </div>
      {children}
    </div>
  );
}
