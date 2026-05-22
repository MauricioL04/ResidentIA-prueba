import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthProvider } from "@/lib/contexts/auth.context";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppHeader } from "@/components/layout/AppHeader";
import { SESSION_COOKIE } from "@/lib/constants/auth.constants";
import type { SessionPayload } from "@/lib/types/auth.types";

/**
 * DashboardLayout — Server Component.
 *
 * Responsabilidades:
 *  1. Leer la cookie rs_session (el middleware garantiza que existe).
 *  2. Parsear el payload y proveerlo vía AuthContext a todos los Client Components hijos.
 *  3. Renderizar el shell maestro: Sidebar + Header + área de contenido.
 *
 * El parsing aquí es un fallback defensivo; el middleware ya validó la sesión.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;

  // Fallback defensivo: si el cookie falla después del middleware, redirigir a login
  if (!raw) redirect("/login");

  let user: SessionPayload;
  try {
    user = JSON.parse(raw) as SessionPayload;
  } catch {
    redirect("/login");
  }

  return (
    <AuthProvider user={user}>
      <div className="flex h-full">
        <AppSidebar userRole={user.rol} />
        <div className="flex flex-1 flex-col overflow-hidden">
          <AppHeader />
          <main className="flex-1 overflow-y-auto bg-background p-6">
            {children}
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}
