
import Link from "next/link";
import {
  Search,
  ClipboardList,
  CalendarDays,
  RefreshCw,
  Eye,
} from "lucide-react";
import { requireAdmin } from "@/lib/supabase/authorization";

export const dynamic = "force-dynamic";

const statuses = [
  { value: "new", label: "Nouvelle" },
  { value: "in_review", label: "En cours d'étude" },
  { value: "awaiting_documents", label: "En attente de documents" },
  { value: "quoted", label: "Devis transmis" },
  { value: "converted", label: "Contrat souscrit" },
  { value: "closed", label: "Clôturée" },
];

const products: Record<string, string> = {
  AUTO: "Assurance automobile",
  HEALTH: "Assurance santé",
  HOME: "Assurance habitation",
  MISC: "Risques divers",
  BUSINESS: "Assurances entreprises",
};

const statusStyles: Record<string, string> = {
  new: "bg-blue-50 text-blue-700",
  in_review: "bg-amber-50 text-amber-700",
  awaiting_documents: "bg-orange-50 text-orange-700",
  quoted: "bg-violet-50 text-violet-700",
  converted: "bg-emerald-50 text-emerald-700",
  closed: "bg-slate-100 text-slate-600",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

type PageProps = {
  searchParams: Promise<{
    q?: string;
    status?: string;
    product?: string;
  }>;
};

export default async function RequestsPage({ searchParams }: PageProps) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;

  const search = (params.q || "")
    .replace(/[,%_*()]/g, "")
    .trim()
    .slice(0, 100);

  const selectedStatus = statuses.some(
    (item) => item.value === params.status
  )
    ? params.status!
    : "";

  const selectedProduct = Object.keys(products).includes(
    params.product || ""
  )
    ? params.product!
    : "";

  let query = supabase
    .from("insurance_requests")
    .select(
      "id, reference, phone, product_code, date_type, date_value, status, source, prospect_id, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (search) {
    query = query.or(
      `reference.ilike.%${search}%,phone.ilike.%${search}%`
    );
  }

  if (selectedStatus) {
    query = query.eq("status", selectedStatus);
  }

  if (selectedProduct) {
    query = query.eq("product_code", selectedProduct);
  }

  const { data: requests, error, count } = await query;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            Suivi et traitement des dossiers reçus
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#1A3566]">
            Demandes clients
          </h2>
        </div>

        <div className="rounded-xl border border-[#dce5f0] bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Résultats trouvés</p>
          <p className="mt-1 text-xl font-extrabold text-[#1A3566]">
            {count ?? 0}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-sm">
        <form
          method="GET"
          action="/admin/demandes"
          className="grid gap-3 md:grid-cols-[1fr_220px_220px_auto]"
        >
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Référence ou téléphone..."
              className="field pl-10"
            />
          </div>

          <select
            name="status"
            defaultValue={selectedStatus}
            className="field"
          >
            <option value="">Tous les statuts</option>
            {statuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>

          <select
            name="product"
            defaultValue={selectedProduct}
            className="field"
          >
            <option value="">Tous les produits</option>
            {Object.entries(products).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-[#1E4D8C] px-4 py-3 text-sm font-bold text-white hover:bg-[#1A3566]"
            >
              Filtrer
            </button>

            <Link
              href="/admin/demandes"
              aria-label="Réinitialiser les filtres"
              className="flex items-center justify-center rounded-lg border border-slate-200 px-3 text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw size={17} />
            </Link>
          </div>
        </form>
      </section>

      {error ? (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          Impossible de charger les demandes. Veuillez réessayer.
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-[#dce5f0] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#dce5f0] px-5 py-4">
            <div>
              <h3 className="font-bold text-[#1A3566]">
                Liste des demandes
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Les 100 demandes les plus récentes au maximum
              </p>
            </div>

            <ClipboardList size={21} className="text-[#1E4D8C]" />
          </div>

          {!requests?.length ? (
            <div className="px-5 py-16 text-center">
              <ClipboardList
                size={35}
                className="mx-auto text-slate-300"
              />
              <p className="mt-3 font-semibold text-slate-700">
                Aucune demande trouvée
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Modifiez vos filtres ou attendez la réception d'une nouvelle demande.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Référence</th>
                      <th className="px-5 py-4">Réception</th>
                      <th className="px-5 py-4">Demandeur</th>
                      <th className="px-5 py-4">Produit</th>
                      <th className="px-5 py-4">Date concernée</th>
                      <th className="px-5 py-4">Statut</th>
                      <th className="px-5 py-4">Origine</th>
                      <th className="px-5 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {requests.map((request) => {
                      const status = statuses.find(
                        (item) => item.value === request.status
                      );

                      return (
                        <tr
                          key={request.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4 font-bold text-[#1E4D8C]">
                            {request.reference}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                            <span className="flex items-center gap-2">
                              <CalendarDays size={15} className="text-slate-400" />
                              {formatDate(request.created_at)}
                            </span>
                          </td>

                          <td className="px-5 py-4 font-medium text-slate-700">
                            {request.phone}
                            {!request.prospect_id && (
                              <p className="mt-1 text-xs font-normal text-slate-400">
                                Prospect non identifié
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {products[request.product_code] || request.product_code}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                            {formatDate(request.date_value)}
                            <p className="mt-1 text-xs text-slate-400">
                              {request.date_type === "contract_end"
                                ? "Fin de contrat"
                                : "Prise d'effet souhaitée"}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
                                statusStyles[request.status] ||
                                "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {status?.label || request.status}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-slate-500">
                            {request.source === "website"
                              ? "Site web"
                              : request.source === "whatsapp"
                                ? "WhatsApp"
                                : request.source === "email"
                                  ? "E-mail"
                                  : "Administration"}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <Link
                              href={`/admin/demandes/${request.id}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-[#dce5f0] px-3 py-2 text-xs font-semibold text-[#1E4D8C] transition hover:bg-blue-50"
                            >
                            <Eye size={15} />
                              Consulter
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-[#dce5f0] px-5 py-3 text-xs text-slate-500">
                Affichage de {requests.length} demande(s)
                {count && count > requests.length
                  ? ` sur ${count}. Affinez votre recherche pour retrouver les autres.`
                  : "."}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
