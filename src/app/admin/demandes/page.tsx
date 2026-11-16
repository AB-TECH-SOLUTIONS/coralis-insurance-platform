
import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/authorization";
import {
  Search,
  Filter,
  ClipboardList,
  ArrowRight,
  RotateCcw,
  Inbox,
} from "lucide-react";

export const dynamic = "force-dynamic";

const STATUSES = [
  { value: "new", label: "Nouvelle" },
  { value: "in_review", label: "En étude" },
  { value: "awaiting_documents", label: "Documents attendus" },
  { value: "quoted", label: "Devis établi" },
  { value: "converted", label: "Contrat souscrit" },
  { value: "closed", label: "Clôturée" },
];

const PRODUCTS: Record<string, string> = {
  AUTO: "Assurance automobile",
  HEALTH: "Assurance santé",
  HOME: "Assurance habitation",
  MISC: "Autres assurances",
  BUSINESS: "Assurance entreprise",
};

const STATUS_LABELS: Record<string, string> = Object.fromEntries(
  STATUSES.map((status) => [status.value, status.label])
);

function getStatusStyle(status: string) {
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

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

type PageProps = {
  searchParams: Promise<{
    q?: string;
    status?: string;
    product?: string;
  }>;
};

export default async function AdminRequestsPage({
  searchParams,
}: PageProps) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;

  const search = (params.q || "")
    .replace(/[^\p{L}\p{N}+@._ -]/gu, "")
    .trim()
    .slice(0, 100);

  const status = STATUSES.some((item) => item.value === params.status)
    ? params.status
    : "";

  const product = Object.keys(PRODUCTS).includes(params.product || "")
    ? params.product
    : "";

  let query = supabase
    .from("insurance_requests")
    .select(
      "id, reference, product_code, phone, status, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (search) {
    query = query.or(
      `reference.ilike.%${search}%,phone.ilike.%${search}%`
    );
  }

  if (status) {
    query = query.eq("status", status);
  }

  if (product) {
    query = query.eq("product_code", product);
  }

  const { data: requests, error, count } = await query;

  const activeFilters = [search, status, product].filter(Boolean).length;

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-slate-500">
            Gestion de la relation client
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1A3566]">
            Demandes clients
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Consultez, filtrez et suivez les demandes d’assurance reçues.
          </p>
        </div>

        <div className="rounded-xl border border-[#dce5f0] bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Résultats correspondants</p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-[#1A3566]">
            {error ? "—" : count ?? 0}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <Filter size={17} className="text-[#E8821A]" />
          <h3 className="text-sm font-bold text-[#1A3566]">
            Recherche et filtres
          </h3>
          {activeFilters > 0 && (
            <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#E8821A]">
              {activeFilters} actif{activeFilters > 1 ? "s" : ""}
            </span>
          )}
        </div>

        <form
          action="/admin/demandes"
          method="GET"
          className="grid gap-3 lg:grid-cols-[minmax(220px,1.5fr)_1fr_1fr_auto_auto]"
        >
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Référence ou téléphone..."
              className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#1E4D8C] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            name="status"
            defaultValue={status}
            className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#1E4D8C] focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Tous les statuts</option>
            {STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            name="product"
            defaultValue={product}
            className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#1E4D8C] focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Tous les produits</option>
            {Object.entries(PRODUCTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#1A3566] px-5 text-sm font-bold text-white transition hover:bg-[#24477f]"
          >
            <Search size={16} />
            Rechercher
          </button>

          <Link
            href="/admin/demandes"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw size={15} />
            Réinitialiser
          </Link>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#dce5f0] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1f6] px-5 py-4 sm:px-6">
          <div>
            <h3 className="font-bold text-[#1A3566]">
              Liste des demandes
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Classement par date de réception, du plus récent au plus ancien.
            </p>
          </div>

          <span className="text-xs text-slate-400">
            Maximum : 100 résultats
          </span>
        </div>

        {error ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-red-600">
              Impossible de charger les demandes.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Vérifiez les autorisations d’accès à la base de données.
            </p>
          </div>
        ) : !requests || requests.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <div className="rounded-2xl bg-slate-50 p-4 text-slate-400">
              <Inbox size={26} />
            </div>
            <p className="mt-4 text-sm font-bold text-[#1A3566]">
              Aucune demande trouvée
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-400">
              Aucune demande ne correspond aux critères sélectionnés.
              Essayez de modifier votre recherche ou vos filtres.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-[#f8fafd]">
                  <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Référence</th>
                    <th className="px-6 py-4">Produit</th>
                    <th className="px-6 py-4">Téléphone</th>
                    <th className="px-6 py-4">Réception</th>
                    <th className="px-6 py-4">Statut</th>
                    <th className="px-6 py-4 text-right">Détail</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf1f6]">
                  {requests.map((request) => (
                    <tr
                      key={request.id}
                      className="transition hover:bg-[#f8fafd]"
                    >
                      <td className="px-6 py-4">
                        <span className="font-bold text-[#1A3566]">
                          {request.reference || "Sans référence"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {PRODUCTS[request.product_code] ||
                          request.product_code ||
                          "Non précisé"}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {request.phone || "—"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">
                        {formatDate(request.created_at)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${
                            getStatusStyle(request.status)
                          }`}
                        >
                          {STATUS_LABELS[request.status] ||
                            request.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/demandes/${request.id}`}
                          aria-label={`Consulter la demande ${request.reference}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#E8821A] transition hover:text-[#cf6e0e]"
                        >
                          Consulter
                          <ArrowRight size={15} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[#edf1f6] md:hidden">
              {requests.map((request) => (
                <Link
                  key={request.id}
                  href={`/admin/demandes/${request.id}`}
                  className="block space-y-3 p-5 transition hover:bg-[#f8fafd]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-[#1A3566]">
                        {request.reference || "Sans référence"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {PRODUCTS[request.product_code] ||
                          request.product_code ||
                          "Produit non précisé"}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold ${
                        getStatusStyle(request.status)
                      }`}
                    >
                      {STATUS_LABELS[request.status] || request.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span>{request.phone || "Téléphone non renseigné"}</span>
                    <span>{formatDate(request.created_at)}</span>
                  </div>

                  <div className="flex items-center justify-end gap-1 text-xs font-bold text-[#E8821A]">
                    Consulter le dossier
                    <ArrowRight size={14} />
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
