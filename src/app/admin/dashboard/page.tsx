import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/authorization";
import {
  ClipboardList,
  Users,
  Clock3,
  FileCheck2,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { profile } = await requireAdmin();

  const indicators = [
    {
      label: "Total des demandes",
      value: "—",
      description: "Toutes les demandes reçues",
      icon: ClipboardList,
    },
    {
      label: "Nouvelles demandes",
      value: "—",
      description: "À examiner",
      icon: Clock3,
    },
    {
      label: "En cours de traitement",
      value: "—",
      description: "Dossiers en étude",
      icon: Users,
    },
    {
      label: "Contrats souscrits",
      value: "—",
      description: "Demandes converties",
      icon: FileCheck2,
    },
  ];

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm text-slate-500">
          Bienvenue, {profile.display_name || "Collaborateur"}.
        </p>

        <h2 className="mt-1 text-2xl font-extrabold text-[#1A3566]">
          Votre espace de pilotage
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Retrouvez ici les principales activités de votre bureau.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicators.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.label}
              className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>

                <div className="rounded-xl bg-blue-50 p-2.5 text-[#1E4D8C]">
                  <Icon size={20} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-extrabold text-[#1A3566]">
                {item.value}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {item.description}
              </p>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-[#dce5f0] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-[#1A3566]">
              Gestion des demandes clients
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Consultez et suivez les demandes d'assurance reçues.
            </p>
          </div>

          <Link
            href="/admin/demandes"
            className="inline-flex items-center gap-2 rounded-lg bg-[#E8821A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#cf6e0e]"
          >
            Accéder aux demandes
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}