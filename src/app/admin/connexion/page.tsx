
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LoginForm } from "@/components/admin/login-form";

export default async function AdminLoginPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();

  if (data?.claims?.sub) {
    redirect("/admin/dashboard");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f8fc] p-5">
      <section className="panel w-full max-w-md p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#E8821A]">
          Assurances Les Coralis
        </p>

        <h1 className="mt-2 text-2xl font-extrabold">
          Administration
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Connectez-vous à votre espace de gestion.
        </p>

        <LoginForm />

        <p className="mt-4 text-xs text-slate-500">
          Accès réservé au personnel autorisé.
        </p>
      </section>
    </main>
  );
}
