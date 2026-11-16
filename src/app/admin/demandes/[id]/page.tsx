
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  FileText,
  Download,
  UserRound,
  Phone,
  Mail,
  MapPin,
  Clock3,
  MessageSquareText,
  ShieldCheck,
  ClipboardList,
  Building2,
  History,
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

const sourceLabels: Record<string, string> = {
  website: "Site web",
  whatsapp: "WhatsApp",
  email: "E-mail",
  admin: "Administration",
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

function statusStyle(status: string) {
  switch (status) {
    case "new":
      return "bg-blue-50 text-blue-700 ring-blue-100";
    case "in_review":
      return "bg-amber-50 text-amber-700 ring-amber-100";
    case "awaiting_documents":
      return "bg-orange-50 text-orange-700 ring-orange-100";
    case "quoted":
      return "bg-violet-50 text-violet-700 ring-violet-100";
    case "converted":
      return "bg-emerald-50 text-emerald-700 ring-emerald-100";
    case "closed":
      return "bg-slate-100 text-slate-600 ring-slate-200";
    default:
      return "bg-slate-100 text-slate-600 ring-slate-200";
  }
}

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof FileText;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-xl bg-blue-50 p-2.5 text-[#1E4D8C]">
        <Icon size={19} />
      </div>
      <div>
        <h3 className="font-bold text-[#1A3566]">{title}</h3>
        {description && (
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function InformationItem({
  label,
  value,
  icon: Icon,
  href,
}: {
  label: string;
  value: string | null | undefined;
  icon?: typeof Phone;
  href?: string;
}) {
  const content = value || "Non renseigné";

  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <div className="mt-1.5 flex items-center gap-2">
        {Icon && <Icon size={15} className="shrink-0 text-slate-400" />}
        {href && value ? (
          <a
            href={href}
            className="break-all text-sm font-semibold text-[#1E4D8C] hover:text-[#E8821A]"
          >
            {content}
          </a>
        ) : (
          <p className="break-words text-sm font-semibold text-slate-700">
            {content}
          </p>
        )}
      </div>
    </div>
  );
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
      .select(
        "id, original_name, storage_path, mime_type, size_bytes, source, created_at"
      )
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
      const { data, error: signedUrlError } = await supabase.storage
        .from("prospect-documents")
        .createSignedUrl(document.storage_path, 300);

      if (signedUrlError) {
        console.error("Document signed URL error:", signedUrlError);
      }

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

  const clientPhone = prospect?.phone || request.phone;

  const statusLabel = statuses[request.status] || request.status;
  const productLabel =
    products[request.product_code] || request.product_code || "Non précisé";

  const activityStatusLabels: Record<string, string> = statuses;

  return (
    <div className="space-y-7">
      {/* NAVIGATION */}
      <div>
        <Link
          href="/admin/demandes"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#E8821A]"
        >
          <ArrowLeft size={16} />
          Retour aux demandes
        </Link>
      </div>

      {/* EN-TÊTE DU DOSSIER */}
      <section className="overflow-hidden rounded-2xl border border-[#dce5f0] bg-white shadow-sm">
        <div className="border-b border-[#edf1f6] p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E8821A]">
                  Dossier client
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-xs text-slate-400">
                  {productLabel}
                </span>
              </div>

              <h2 className="mt-2 break-all text-2xl font-extrabold tracking-tight text-[#1A3566] sm:text-3xl">
                {request.reference || "Demande sans référence"}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  Reçue le {formatDateTime(request.created_at)}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <ClipboardList size={14} />
                  Origine : {sourceLabels[request.source] || request.source}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 lg:items-end">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ring-1 ring-inset ${statusStyle(request.status)}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {statusLabel}
              </span>

              <p className="text-[11px] text-slate-400">
                Dernière mise à jour : {formatDateTime(request.updated_at)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid divide-y divide-[#edf1f6] bg-[#fafbfd] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-4 sm:px-6">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Produit demandé
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#1A3566]">
              {productLabel}
            </p>
          </div>

          <div className="p-4 sm:px-6">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Téléphone de contact
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#1A3566]">
              {clientPhone || "Non renseigné"}
            </p>
          </div>

          <div className="p-4 sm:px-6">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Documents reçus
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#1A3566]">
              {documents?.length ?? 0} document
              {(documents?.length ?? 0) > 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </section>

      {/* CONTENU DU DOSSIER */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.85fr)]">
        <div className="min-w-0 space-y-6">
          {/* INFORMATIONS DE LA DEMANDE */}
          <section className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              icon={ClipboardList}
              title="Informations de la demande"
              description="Caractéristiques et paramètres du dossier transmis."
            />

            <div className="mt-6 grid gap-x-6 gap-y-6 sm:grid-cols-2">
              <InformationItem
                label="Type d'assurance"
                value={productLabel}
              />

              <InformationItem
                label="Canal de réception"
                value={sourceLabels[request.source] || request.source}
              />

              <InformationItem
                label="Date concernée"
                value={formatDate(request.date_value)}
                icon={CalendarDays}
              />

              <InformationItem
                label="Nature de la date"
                value={
                  request.date_type === "contract_end"
                    ? "Fin du contrat actuel"
                    : request.date_type === "desired_start"
                      ? "Prise d'effet souhaitée"
                      : "Non précisée"
                }
              />
            </div>
          </section>

          {/* INFORMATIONS CLIENT */}
          <section className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              icon={UserRound}
              title="Informations du client"
              description="Coordonnées et informations disponibles dans le dossier."
            />

            {prospect ? (
              <div className="mt-6 grid gap-x-6 gap-y-6 sm:grid-cols-2">
                <InformationItem
                  label="Nom complet"
                  value={prospectName}
                  icon={UserRound}
                />

                <InformationItem
                  label="Téléphone"
                  value={clientPhone}
                  icon={Phone}
                  href={
                    clientPhone
                      ? `tel:${clientPhone.replace(/\s/g, "")}`
                      : undefined
                  }
                />

                <InformationItem
                  label="Adresse e-mail"
                  value={prospect.email}
                  icon={Mail}
                  href={
                    prospect.email
                      ? `mailto:${prospect.email}`
                      : undefined
                  }
                />

                <InformationItem
                  label="Ville"
                  value={prospect.city}
                  icon={MapPin}
                />

                <InformationItem
                  label="Numéro d'identifiant unique (NIU)"
                  value={prospect.niu}
                />
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                <p className="text-sm font-semibold text-amber-800">
                  Aucun prospect associé à cette demande.
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-700">
                  Le dossier contient néanmoins le numéro de téléphone fourni
                  lors de la soumission : {request.phone || "Non renseigné"}.
                </p>
              </div>
            )}
          </section>

          {/* NOTES INTERNES */}
          <section className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              icon={MessageSquareText}
              title="Notes internes"
              description="Observations réservées aux collaborateurs autorisés."
            />

            <div className="mt-5 rounded-xl border border-slate-100 bg-[#f8fafd] p-4">
              {request.internal_notes ? (
                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                  {request.internal_notes}
                </p>
              ) : (
                <p className="text-sm text-slate-400">
                  Aucune note interne enregistrée pour le moment.
                </p>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck size={14} />
              Ces observations ne sont pas communiquées au client.
            </div>
          </section>

          {/* HISTORIQUE */}
          <section className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              icon={History}
              title="Historique du dossier"
              description="Traçabilité des modifications et interventions."
            />

            {!activities?.length ? (
              <div className="mt-5 rounded-xl bg-slate-50 p-5 text-center">
                <History size={22} className="mx-auto text-slate-300" />
                <p className="mt-2 text-sm text-slate-500">
                  Aucune action enregistrée pour le moment.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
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

                  const isStatusChange =
                    activity.action === "status_changed";
                  const isNote = activity.action === "note_added";

                  const title = isStatusChange
                    ? "Statut modifié"
                    : isNote
                      ? "Note interne ajoutée"
                      : activity.action;

                  return (
                    <div
                      key={activity.id}
                      className="relative border-l-2 border-[#dce5f0] pb-1 pl-5 last:border-l-transparent"
                    >
                      <span className="absolute -left-[5px] top-0 h-2 w-2 rounded-full bg-[#E8821A] ring-4 ring-white" />

                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[#1A3566]">
                          {title}
                        </p>
                        <span className="text-[11px] text-slate-400">
                          {formatDateTime(activity.created_at)}
                        </span>
                      </div>

                      {isStatusChange && (
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          Passage de{" "}
                          <span className="font-semibold">
                            {activityStatusLabels[String(details.from)] ||
                              String(details.from || "Inconnu")}
                          </span>{" "}
                          à{" "}
                          <span className="font-semibold text-[#1E4D8C]">
                            {activityStatusLabels[String(details.to)] ||
                              String(details.to || "Inconnu")}
                          </span>.
                        </p>
                      )}

                      {isNote && (
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                          {typeof details.note === "string"
                            ? details.note
                            : "Note enregistrée."}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-slate-400">
                        Par : {actor?.display_name || "Collaborateur"}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* COLONNE DE TRAITEMENT */}
        <aside className="min-w-0 space-y-6 xl:sticky xl:top-[106px]">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Building2 size={17} className="text-[#E8821A]" />
              <h3 className="text-sm font-bold text-[#1A3566]">
                Espace de traitement
              </h3>
            </div>

            <RequestActions
              requestId={request.id}
              currentStatus={request.status}
            />
          </div>

          {/* DOCUMENTS */}
          <section className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              icon={FileText}
              title="Documents transmis"
              description="Pièces justificatives associées à la demande."
            />

            {documentsError ? (
              <div className="mt-5 rounded-xl bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-700">
                  Impossible de charger les documents.
                </p>
              </div>
            ) : !documentsWithUrls.length ? (
              <div className="mt-5 rounded-xl bg-slate-50 p-5 text-center">
                <FileText size={23} className="mx-auto text-slate-300" />
                <p className="mt-2 text-sm text-slate-500">
                  Aucun document enregistré.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {documentsWithUrls.map((document) => (
                  <div
                    key={document.id}
                    className="rounded-xl border border-[#edf1f6] p-3 transition hover:border-blue-100"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="rounded-lg bg-blue-50 p-2 text-[#1E4D8C]">
                        <FileText size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-slate-700">
                          {document.original_name}
                        </p>

                        <p className="mt-1 text-[11px] text-slate-400">
                          {(document.size_bytes / 1024 / 1024).toFixed(2)} Mo
                          {" · "}
                          {formatDate(document.created_at)}
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          Source :{" "}
                          {sourceLabels[document.source] ||
                            document.source ||
                            "Non précisée"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 border-t border-slate-100 pt-3">
                      {document.signedUrl ? (
                        <a
                          href={document.signedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-xs font-bold text-[#1E4D8C] transition hover:text-[#E8821A]"
                        >
                          <Download size={15} />
                          Ouvrir le document
                          <ArrowRight size={13} />
                        </a>
                      ) : (
                        <span className="text-xs font-medium text-red-500">
                          Document momentanément indisponible
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-slate-400">
              <ShieldCheck size={13} className="mt-0.5 shrink-0" />
              Les liens d'accès aux documents sont temporaires et expirent
              après cinq minutes.
            </p>
          </section>

          {/* MÉTADONNÉES */}
          <section className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Informations techniques du dossier
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Identifiant</span>
                <span className="max-w-[65%] truncate font-mono text-[10px] text-slate-500">
                  {request.id}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Prospect associé</span>
                <span className="font-semibold text-slate-700">
                  {request.prospect_id ? "Oui" : "Non"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Date de création</span>
                <span className="font-medium text-slate-700">
                  {formatDate(request.created_at)}
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
