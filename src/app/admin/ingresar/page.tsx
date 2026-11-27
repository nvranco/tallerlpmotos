import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Footer } from "@/components/public/footer";
import { PublicHeader } from "@/components/public/header";
import { StepScreen } from "@/components/public/step-screen";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Administración" };

export default async function SignIn() {
  if (await isAdmin()) redirect("/admin");
  return (
    <>
      <PublicHeader />
      <StepScreen title="Administración" subtitle="Ingresá la contraseña del taller.">
        <LoginForm />
      </StepScreen>
      <Footer />
    </>
  );
}
