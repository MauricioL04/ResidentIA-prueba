import { redirect } from "next/navigation";

/** Redirige la raíz al dashboard. En producción, el middleware de auth
 *  (middleware.ts) interceptará primero y redirigirá a /login si no hay sesión. */
export default function RootPage() {
  redirect("/reservas");
}
