
import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/authorization";
import {
  ClipboardList,
  Clock3,
  FileCheck2,
  FolderClock,
  ArrowRight,
  CalendarDays,
  Inbox,
} from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  new: "Nouvelle",
  in_review: "En étude",
  awaiting_documents: "Documents attendus",
  quoted: "Devis établi",
  converted: "Contrat souscrit",
  closed: "Clôturée",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function statusStyle(status: string) {
  switch (status) {
    case "new":
      return "bg-blue-50 text-blue-700";
    case "in_review":
      return "bg-amber-50 text-amber-700";
    case "awaiting_documents":
      return "bg-orange-50 text-orange-700";
    case "quoted":
      return "bg-violet-50 text-violet-700";
    case "converted":
      return "bg-emerald-50 text-emerald-700";
    case "closed":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

export default async function AdminDashboardPage() {
  const { supabase, profile } = await requireAdmin();

  const [
    totalResult,
    newResult,
    inReviewResult,
    awaitingResult,
    quotedResult,
    convertedResult,
    recentResult,
  ] = await Promise.all([
    supabase
      .from("insurance_requests")
      .select("id", { count: "exact", head: true }),

    supabase
      .from("insurance_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),

    supabase
      .from("insurance_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "in_review"),

    supabase
      .from("insurance_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "awaiting_documents"),

    supabase
      .from("insurance_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "quoted"),

    supabase
      .from("insurance_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "converted"),

    supabase
      .from("insurance_requests")
      .select("id, reference, product_code, phone, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const indicators = [
    {
      label: "Total des demandes",
      value: totalResult.error ? null : totalResult.count,
      description: "Toutes les demandes reçues",
      icon: ClipboardList,
      accent: "bg-blue-50 text-[#1E4D8C]",
    },
    {
      label: "Nouvelles demandes",
      value: newResult.error ? null : newResult.count,
      description: "À examiner en priorité",
      icon: Clock3,
      accent: "bg-amber-50 text-amber-700",
    },
    {
      label: "En cours de traitement",
      value:
        inReviewResult.error ||
        awaitingResult.error ||
        quotedResult.error
          ? null
          : (inReviewResult.count ?? 0) +
            (awaitingResult.count ?? 0) +
            (quotedResult.count ?? 0),
      description: "Étude, documents et devis",
      icon: FolderClock,
      accent: "bg-violet-50 text-violet-700",
    },
    {
      label: "Contrats souscrits",
      value: convertedResult.error ? null : convertedResult.count,
      description: "Demandes converties",
      icon: FileCheck2,
      accent: "bg-emerald-50 text-emerald-700",
    },
  ];

  const recentRequests = recentResult.data ?? [];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-slate-500">
            Bienvenue, {profile.display_name || "Collaborateur"}.
          </p>

          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1A3566]">
            Votre espace de pilotage
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Suivez l’activité de votre bureau et les demandes de vos clients.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <CalendarDays size={15} />
          <span>
            Mis à jour le{" "}
            {new Intl.DateTimeFormat("fr-FR", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            }).format(new Date())}
          </span>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicators.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.label}
              className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>

                <div className={`rounded-xl p-2.5 ${item.accent}`}>
                  <Icon size={20} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-extrabold tabular-nums text-[#1A3566]">
                {item.value ?? "—"}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {item.description}
              </p>
            </article>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#dce5f0] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#edf1f6] p-5 sm:p-6">
          <div>
            <h3 className="font-bold text-[#1A3566]">
              Demandes récemment reçues
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Les cinq dernières demandes enregistrées sur la plateforme.
            </p>
          </div>

          <Link
            href="/admin/demandes"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#E8821A] transition hover:text-[#cf6e0e]"
          >
            Toutes les demandes
            <ArrowRight size={16} />
          </Link>
        </div>

        {recentResult.error ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-slate-600">
              Impossible de charger les demandes récentes.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Vérifiez les autorisations d’accès et la connexion à la base.
            </p>
          </div>
        ) : recentRequests.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <div className="rounded-2xl bg-slate-50 p-4 text-slate-400">
              <Inbox size={26} />
            </div>
            <p className="mt-4 text-sm font-semibold text-[#1A3566]">
              Aucune demande pour le moment
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Les nouvelles demandes apparaîtront ici automatiquement.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#edf1f6]">
            {recentRequests.map((request) => (
              <Link
                key={request.id}
                href={`/admin/demandes/${request.id}`}
                className="flex flex-col gap-3 px-5 py-4 transition hover:bg-[#f8fafd] sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#1A3566]">
                    {request.reference || "Demande sans référence"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {request.product_code || "Produit non précisé"}
                    <span className="mx-2 text-slate-300">•</span>
                    {request.phone || "Téléphone non renseigné"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${statusStyle(request.status)}`}
                  >
                    {STATUS_LABELS[request.status] || request.status}
                  </span>

                  <span className="whitespace-nowrap text-xs text-slate-400">
                    {formatDate(request.created_at)}
                  </span>

                  <ArrowRight
                    size={16}
                    className="hidden text-slate-300 sm:block"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E8821A]">
              Gestion opérationnelle
            </p>
            <h3 className="mt-1 font-bold text-[#1A3566]">
              Piloter les demandes clients
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Consultez les dossiers, affectez leur suivi et actualisez leur
              état de traitement.
            </p>
          </div>

          <Link
            href="/admin/demandes"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#E8821A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#cf6e0e]"
          >
            Accéder aux demandes
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
