
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  Download,
  UserRound,
  Phone,
  Clock3,
  MessageSquareText,
} from "lucide-react";
import { requireAdmin } from "@/lib/supabase/authorization";
import { RequestActions } from "@/components/admin/request-actions";

export const dynamic = "force-dynamic";

const statuses: Record<string, string> = {
  new: "Nouvelle",
  in_review: "En cours d'étude",
  awaiting_documents: "En attente de documents",
  quoted: "Devis transmis",
  converted: "Contrat souscrit",
  closed: "Clôturée",
};

const products: Record<string, string> = {
  AUTO: "Assurance automobile",
  HEALTH: "Assurance santé",
  HOME: "Assurance habitation",
  MISC: "Risques divers",
  BUSINESS: "Assurances entreprises",
};

function formatDate(value: string | null) {
  if (!value) return "Non renseignée";

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function RequestDetailPage({ params }: PageProps) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: request, error } = await supabase
    .from("insurance_requests")
    .select(`
      id,
      reference,
      phone,
      product_code,
      date_type,
      date_value,
      status,
      source,
      internal_notes,
      created_at,
      updated_at,
      prospect_id,
      prospects (
        first_name,
        last_name,
        email,
        phone,
        city,
        niu
      )
    `)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Request detail error:", error);
    throw new Error("Impossible de charger cette demande.");
  }

  if (!request) notFound();

  const [
    { data: documents, error: documentsError },
    { data: activities, error: activitiesError },
  ] = await Promise.all([
    supabase
      .from("request_documents")
      .select("id, original_name, storage_path, mime_type, size_bytes, source, created_at")
      .eq("request_id", id)
      .order("created_at", { ascending: false }),

    supabase
      .from("activity_logs")
      .select(`
        id,
        action,
        details,
        created_at,
        actor_id,
        profiles (
          display_name
        )
      `)
      .eq("request_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (documentsError || activitiesError) {
    console.error("Request related data error:", {
      documentsError,
      activitiesError,
    });
  }

  const documentsWithUrls = await Promise.all(
    (documents || []).map(async (document) => {
      const { data } = await supabase.storage
        .from("prospect-documents")
        .createSignedUrl(document.storage_path, 300);

      return {
        ...document,
        signedUrl: data?.signedUrl || null,
      };
    })
  );

  const prospect = Array.isArray(request.prospects)
    ? request.prospects[0]
    : request.prospects;

  const prospectName = prospect
    ? [prospect.first_name, prospect.last_name]
        .filter(Boolean)
        .join(" ")
    : "";

  const sourceLabels: Record<string, string> = {
    website: "Site web",
    whatsapp: "WhatsApp",
    email: "E-mail",
    admin: "Administration",
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/demandes"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E4D8C] hover:text-[#E8821A]"
        >
          <ArrowLeft size={16} />
          Retour aux demandes
        </Link>

        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#E8821A]">
              Dossier client
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1A3566]">
              {request.reference}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Reçue le {formatDateTime(request.created_at)}
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-[#1E4D8C]">
            {statuses[request.status] || request.status}
          </span>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#dce5f0] bg-white p-6 shadow-sm">
            <h3 className="font-bold text-[#1A3566]">
              Informations de la demande
            </h3>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Produit</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {products[request.product_code] || request.product_code}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Origine</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {sourceLabels[request.source] || request.source}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Date concernée</p>
                <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                  <CalendarDays size={16} className="text-[#1E4D8C]" />
                  {formatDate(request.date_value)}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {request.date_type === "contract_end"
                    ? "Fin du contrat actuel"
                    : "Date de prise d'effet souhaitée"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Dernière mise à jour</p>
                <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                  <Clock3 size={16} className="text-[#1E4D8C]" />
                  {formatDateTime(request.updated_at)}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#dce5f0] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <UserRound size={19} className="text-[#1E4D8C]" />
              <h3 className="font-bold text-[#1A3566]">
                Informations du prospect
              </h3>
            </div>

            {prospect ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Nom complet</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {prospectName || "Non renseigné"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Téléphone du prospect</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {prospect.phone || "Non renseigné"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Adresse e-mail</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {prospect.email || "Non renseignée"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Ville</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {prospect.city || "Non renseignée"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">NIU</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {prospect.niu || "Non renseigné"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-700">
                  Aucun prospect n'est encore associé à cette demande.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Téléphone du demandeur : {request.phone}
                </p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#dce5f0] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <MessageSquareText size={19} className="text-[#1E4D8C]" />
              <h3 className="font-bold text-[#1A3566]">Notes internes</h3>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              {request.internal_notes || "Aucune note interne pour le moment."}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          
          <RequestActions
            requestId={request.id}
            currentStatus={request.status}
          />
          <section className="rounded-2xl border border-[#dce5f0] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <FileText size={19} className="text-[#1E4D8C]" />
              <h3 className="font-bold text-[#1A3566]">
                Documents transmis
              </h3>
            </div>

            {!documentsWithUrls.length ? (
              <p className="mt-5 text-sm text-slate-500">
                Aucun document enregistré.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {documentsWithUrls.map((document) => (
                  <div
                    key={document.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-700">
                        {document.original_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {(document.size_bytes / 1024 / 1024).toFixed(2)} Mo
                        {" · "}
                        {formatDate(document.created_at)}
                      </p>
                    </div>

                    {document.signedUrl ? (
                      <a
                        href={document.signedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 rounded-lg bg-blue-50 p-2.5 text-[#1E4D8C] hover:bg-blue-100"
                        aria-label={`Ouvrir ${document.original_name}`}
                      >
                        <Download size={17} />
                      </a>
                    ) : (
                      <span className="text-xs text-red-500">
                        Indisponible
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#dce5f0] bg-white p-6 shadow-sm">
            <h3 className="font-bold text-[#1A3566]">
              Historique du dossier
            </h3>

            {!activities?.length ? (
              <p className="mt-4 text-sm text-slate-500">
                Aucune action enregistrée pour le moment.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                
              {activities.map((activity) => {
                const actor = Array.isArray(activity.profiles)
                  ? activity.profiles[0]
                  : activity.profiles;

                const details =
                  activity.details &&
                  typeof activity.details === "object" &&
                  !Array.isArray(activity.details)
                    ? (activity.details as Record<string, unknown>)
                    : {};

                const statusLabels: Record<string, string> = {
                  new: "Nouvelle",
                  in_review: "En cours d'étude",
                  awaiting_documents: "En attente de documents",
                  quoted: "Devis transmis",
                  converted: "Contrat souscrit",
                  closed: "Clôturée",
                };

                const isStatusChange = activity.action === "status_changed";
                const isNote = activity.action === "note_added";

                const title = isStatusChange
                  ? "Statut modifié"
                  : isNote
                    ? "Note interne ajoutée"
                    : activity.action;

                return (
                  <div
                    key={activity.id}
                    className="border-l-2 border-[#2E6DB4] pl-4"
                  >
                    <p className="text-sm font-bold text-slate-700">
                      {title}
                    </p>

                    {isStatusChange && (
                      <p className="mt-2 text-sm text-slate-600">
                        Passage de «{" "}
                        {statusLabels[String(details.from)] || String(details.from || "Inconnu")}
                        {" "}» à «{" "}
                        {statusLabels[String(details.to)] || String(details.to || "Inconnu")}
                        {" "}».
                      </p>
                    )}

                    {isNote && (
                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                        {typeof details.note === "string"
                          ? details.note
                          : "Note enregistrée."}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-slate-400">
                      {formatDateTime(activity.created_at)}
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Par : {actor?.display_name || "Collaborateur"}
                    </p>
                  </div>
                );
              })}

              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
