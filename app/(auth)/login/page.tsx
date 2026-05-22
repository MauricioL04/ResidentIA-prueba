import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "./_components/LoginForm";

export const metadata: Metadata = { title: "Iniciar Sesión" };

/**
 * LoginPage — Server Component.
 * La lógica de autenticación vive en el Server Action (actions.ts).
 * Este componente solo define el layout y delega la interactividad a LoginForm.
 */
export default function LoginPage() {
  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-2xl">Bienvenido de vuelta</CardTitle>
        <CardDescription>
          Ingresa tus credenciales para acceder al sistema
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LoginForm />
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Acceso controlado · Solo usuarios autorizados
        </p>
      </CardContent>
    </Card>
  );
}
