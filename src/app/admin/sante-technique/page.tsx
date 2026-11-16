
import Link from "next/link";
import { requireOwner } from "@/lib/supabase/authorization";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Database,
  ExternalLink,
  Gauge,
  Globe,
  Server,
  ShieldAlert,
} from "lucide-react";

export const dynamic = "force-dynamic";

const providers = [
  {
    key: "supabase",
    label: "Supabase",
    description: "Base de données, stockage et API",
    icon: Database,
  },
  {
    key: "cloudflare",
    label: "Cloudflare",
    description: "Protection et vérification anti-robot",
    icon: ShieldAlert,
  },
  {
    key: "vercel",
    label: "Vercel",
    description: "Hébergement et déploiement",
    icon: Globe,
  },
  {
    key: "application",
    label: "Application",
    description: "Activité et fonctionnement de Coralis",
    icon: Server,
  },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function sourceLabel(source: string) {
  if (source === "official") return "Donnée officielle";
  if (source === "internal") return "Mesure interne";
  return "Estimation";
}

function providerStatus(
  provider: string,
  alerts: any[],
  snapshots: any[]
) {
  const providerAlerts = alerts.filter(
    (alert) => alert.provider === provider
  );

  if (providerAlerts.some((alert) => alert.severity === "critical")) {
    return {
      label: "Incident critique",
      color: "text-red-700 bg-red-50 border-red-200",
    };
  }

  if (providerAlerts.length > 0) {
    return {
      label: "Avertissement",
      color: "text-amber-700 bg-amber-50 border-amber-200",
    };
  }

  const hasData = snapshots.some(
    (snapshot) => snapshot.provider === provider
  );

  if (!hasData) {
    return {
      label: "Données indisponibles",
      color: "text-slate-600 bg-slate-100 border-slate-200",
    };
  }

  return {
    label: "Aucune alerte ouverte",
    color: "text-blue-700 bg-blue-50 border-blue-200",
  };
}

export default async function TechnicalHealthPage() {
  const { supabase } = await requireOwner();

  // Les tables de monitoring viennent d'être ajoutées.
  // Le cast évite de dépendre d'une régénération immédiate
  // des types TypeScript Supabase.
  const db = supabase as any;

  const [snapshotsResult, alertsResult, settingsResult] =
    await Promise.all([
      db
        .from("technical_metric_snapshots")
        .select("*")
        .order("measured_at", { ascending: false })
        .limit(100),

      db
        .from("technical_alerts")
        .select("*")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(50),

      db
        .from("technical_service_settings")
        .select("*")
        .order("provider"),
    ]);

  const queryErrors = [
    snapshotsResult.error,
    alertsResult.error,
    settingsResult.error,
  ].filter(Boolean);

  const snapshots = snapshotsResult.data ?? [];
  const alerts = alertsResult.data ?? [];
  const settings = settingsResult.data ?? [];

  const criticalAlerts = alerts.filter(
    (alert: any) => alert.severity === "critical"
  ).length;

  const warningAlerts = alerts.filter(
    (alert: any) => alert.severity === "warning"
  ).length;

  const latestSnapshots = snapshots.reduce(
    (result: any[], snapshot: any) => {
      const exists = result.some(
        (item) =>
          item.provider === snapshot.provider &&
          item.metric_key === snapshot.metric_key
      );

      if (!exists) result.push(snapshot);
      return result;
    },
    []
  );

  return (
    <div className="space-y-7">
      {/* Introduction */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#E8821A]">
            <Activity size={17} />
            SURVEILLANCE TECHNIQUE
          </div>

          <h2 className="text-2xl font-extrabold text-[#1A3566]">
            Santé de la plateforme
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Suivi des services, consommation des ressources,
            disponibilité et incidents techniques de Coralis.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-600">
          <Clock3 size={15} />
          Actualisation à chaque chargement
        </div>
      </section>

      {/* Erreurs de lecture */}
      {queryErrors.length > 0 && (
        <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 shrink-0" size={19} />
          <div>
            <p className="font-bold">
              Certaines données n'ont pas pu être récupérées.
            </p>
            <p className="mt-1 text-xs">
              Vérifie les tables de monitoring, les autorisations
              Supabase et les politiques RLS.
            </p>
          </div>
        </div>
      )}

      {/* Indicateurs globaux */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Mesures enregistrées</p>
            <Gauge className="text-blue-600" size={20} />
          </div>
          <p className="mt-4 text-3xl font-extrabold text-[#1A3566]">
            {snapshots.length}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Dernières mesures disponibles
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Alertes ouvertes</p>
            <AlertTriangle className="text-amber-500" size={20} />
          </div>
          <p className="mt-4 text-3xl font-extrabold text-[#1A3566]">
            {alerts.length}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Tous niveaux de gravité
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Alertes critiques</p>
            <ShieldAlert className="text-red-600" size={20} />
          </div>
          <p className="mt-4 text-3xl font-extrabold text-[#1A3566]">
            {criticalAlerts}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Nécessitant une attention prioritaire
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Seuils configurés</p>
            <Activity className="text-blue-600" size={20} />
          </div>
          <p className="mt-4 text-3xl font-extrabold text-[#1A3566]">
            {settings.length}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Paramètres de surveillance
          </p>
        </div>
      </section>

      {/* Services surveillés */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[#1A3566]">
            Services surveillés
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            État des différents composants de l'infrastructure.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {providers.map((provider) => {
            const Icon = provider.icon;
            const status = providerStatus(
              provider.key,
              alerts,
              snapshots
            );

            const metrics = latestSnapshots.filter(
              (snapshot: any) => snapshot.provider === provider.key
            );

            return (
              <div
                key={provider.key}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#edf3fb] p-3 text-[#1A3566]">
                      <Icon size={22} />
                    </div>

                    <div>
                      <h4 className="font-bold text-[#1A3566]">
                        {provider.label}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">
                        {provider.description}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1.5 text-[10px] font-bold ${status.color}`}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">
                    Dernières mesures
                  </p>

                  {metrics.length === 0 ? (
                    <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                      Aucune mesure enregistrée pour ce service.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {metrics.slice(0, 3).map((metric: any) => (
                        <div
                          key={metric.id}
                          className="flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-700">
                              {metric.metric_label}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-400">
                              {sourceLabel(metric.source_type)}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-bold text-[#1A3566]">
                            {metric.value} {metric.unit}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Alertes */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="font-bold text-[#1A3566]">
              Alertes et incidents
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Événements nécessitant une surveillance.
            </p>
          </div>

          <div className="flex gap-2 text-xs font-semibold">
            <span className="rounded-lg bg-red-50 px-3 py-2 text-red-700">
              {criticalAlerts} critiques
            </span>
            <span className="rounded-lg bg-amber-50 px-3 py-2 text-amber-700">
              {warningAlerts} avertissements
            </span>
          </div>
        </div>

        {alerts.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <CheckCircle2 className="mx-auto text-slate-300" size={30} />
            <p className="mt-3 font-semibold text-slate-700">
              Aucune alerte ouverte
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Les alertes apparaîtront ici lorsqu'elles seront générées.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {alerts.slice(0, 10).map((alert: any) => (
              <div
                key={alert.id}
                className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex gap-3">
                  <AlertTriangle
                    className={
                      alert.severity === "critical"
                        ? "mt-0.5 shrink-0 text-red-600"
                        : "mt-0.5 shrink-0 text-amber-500"
                    }
                    size={19}
                  />

                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {alert.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {alert.provider} · {alert.metric_key}
                    </p>
                    {alert.message && (
                      <p className="mt-2 text-sm text-slate-600">
                        {alert.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-xs text-slate-400">
                  {formatDate(alert.created_at)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Dernières mesures */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <h3 className="font-bold text-[#1A3566]">
            Historique des mesures
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Les 20 dernières mesures disponibles.
          </p>
        </div>

        {latestSnapshots.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            L'historique sera alimenté après la mise en place de la collecte.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Service</th>
                  <th className="px-5 py-3 font-semibold">Indicateur</th>
                  <th className="px-5 py-3 font-semibold">Valeur</th>
                  <th className="px-5 py-3 font-semibold">Origine</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latestSnapshots.slice(0, 20).map((metric: any) => (
                  <tr key={metric.id}>
                    <td className="px-5 py-4 font-semibold capitalize text-[#1A3566]">
                      {metric.provider}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {metric.metric_label}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-700">
                      {metric.value} {metric.unit}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {sourceLabel(metric.source_type)}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDate(metric.measured_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Informations */}
      <section className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
        <div className="flex gap-3">
          <Activity className="mt-0.5 shrink-0 text-[#1A3566]" size={20} />
          <div>
            <h3 className="text-sm font-bold text-[#1A3566]">
              Collecte technique
            </h3>
            <p className="mt-1 text-xs leading-6 text-slate-600">
              Cette interface affiche les données enregistrées dans
              Supabase. Les connecteurs de collecte Supabase, Cloudflare
              et Vercel ne sont pas encore activés. L'absence de mesure
              ne signifie donc pas que le service est en panne ou qu'il
              fonctionne normalement.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
