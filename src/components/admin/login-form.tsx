
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { LoaderCircle, LockKeyhole } from "lucide-react";

export function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const supabase = createSupabaseBrowserClient();

      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (loginError) {
        throw new Error("Adresse e-mail ou mot de passe incorrect.");
      }

      const response = await fetch("/api/admin/session", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.authorized) {
        await supabase.auth.signOut();
        throw new Error("Ce compte n'est pas autorisé à accéder à l'administration.");
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block text-sm font-semibold">
        Adresse e-mail
        <input
          className="field mt-2"
          type="email"
          autoComplete="username"
          placeholder="nom@lescoralis.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
      </label>

      <label className="block text-sm font-semibold">
        Mot de passe
        <input
          className="field mt-2"
          type="password"
          autoComplete="current-password"
          placeholder="Votre mot de passe"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
      </label>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        disabled={busy}
        className="primary flex w-full items-center justify-center disabled:opacity-60"
      >
        {busy ? (
          <>
            <LoaderCircle className="mr-2 animate-spin" size={17} />
            Vérification…
          </>
        ) : (
          <>
            <LockKeyhole className="mr-2" size={17} />
            Se connecter
          </>
        )}
      </button>
    </form>
  );
}
