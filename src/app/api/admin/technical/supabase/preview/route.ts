
import "server-only";

import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/supabase/authorization";

export const dynamic = "force-dynamic";

const METRICS_URL_SUFFIX = "/customer/v1/privileged/metrics";
const REQUEST_TIMEOUT_MS = 20_000;

const SELECTED_METRICS = new Set([
  "pg_database_size_mb",
  "pg_database_size_bytes",
  "pg_wal_size_mb",
  "db_transmit_bytes",
  "connection_stats_connection_count",
  "max_connections_connection_count",
  "db_sql_latency_milliseconds_sum",
  "db_sql_latency_milliseconds_count",
  "pg_up",
  "auth_users_user_count",
  "pgbouncer_used_clients",
  "pgbouncer_used_servers",
  "pgrst_db_pool_available",
  "pgrst_db_pool_max",
  "pgrst_db_pool_timeouts_total",
  "pg_stat_database_deadlocks_total",
  "pg_stat_database_xact_commit_total",
  "pg_stat_database_xact_rollback_total",
]);

type MetricSample = {
  name: string;
  labels: string;
  value: string;
};

function parseMetricNames(content: string) {
  const names = new Set<string>();
  const samples: MetricSample[] = [];
  const sampleCounts = new Map<string, number>();

  let sampleCount = 0;

  const pattern =
  /^([a-zA-Z_:][a-zA-Z0-9_:]*)(?:\{([^}]*)\})?\s+([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|NaN|[+-]?Inf)(?:\s+\d+)?$/;

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const match = pattern.exec(trimmed);

    if (!match) {
      continue;
    }

    const name = match[1];
    const labels = match[2] ?? "";
    const value = match[3];

    names.add(name);
    sampleCount++;

    const currentCount = sampleCounts.get(name) ?? 0;

    if (SELECTED_METRICS.has(name) && currentCount < 3) {
      samples.push({
        name,
        labels,
        value,
      });

      sampleCounts.set(name, currentCount + 1);
    }
  }

  return {
    names: Array.from(names).sort(),
    sampleCount,
    samples,
  };
}

export async function GET() {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  try {
    // Vérification des droits : propriétaire uniquement.
    await requireOwner();

    // Récupération des variables existantes.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !secretKey) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Configuration Supabase incomplète. Vérifie NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY.",
        },
        { status: 500 }
      );
    }

    // Validation de l'URL du projet.
    let parsedUrl: URL;

    try {
      parsedUrl = new URL(supabaseUrl);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "L'URL Supabase configurée est invalide.",
        },
        { status: 500 }
      );
    }

    if (
      parsedUrl.protocol !== "https:" ||
      !parsedUrl.hostname.endsWith(".supabase.co")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "L'URL Supabase doit être une URL HTTPS officielle.",
        },
        { status: 500 }
      );
    }

    const projectRef = parsedUrl.hostname.split(".")[0];
    const metricsUrl = `${parsedUrl.origin}${METRICS_URL_SUFFIX}`;

    // Authentification Basic : service_role + clé secrète.
    const credentials = Buffer.from(
      `service_role:${secretKey}`
    ).toString("base64");

    // Protection contre une requête qui resterait bloquée.
    const controller = new AbortController();

    const startedAt = Date.now();

    timeout = setTimeout(() => {
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    const response = await fetch(metricsUrl, {
      method: "GET",
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "text/plain",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    const durationMs = Date.now() - startedAt;

    const responseText = await response.text();

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message: "Supabase Metrics API a retourné une erreur.",
          projectRef,
          httpStatus: response.status,
          durationMs,
          details: responseText.slice(0, 1000),
        },
        { status: 502 }
      );
    }

    const parsed = parseMetricNames(responseText);

    return NextResponse.json(
      {
        success: true,
        message: "Connexion à Supabase Metrics API réussie.",
        projectRef,
        httpStatus: response.status,
        durationMs,
        sampleCount: parsed.sampleCount,
        uniqueMetricCount: parsed.names.length,
        metrics: parsed.names,
        samples: parsed.samples,
        checkedAt: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    const isTimeout =
      error instanceof Error && error.name === "AbortError";

    console.error(
      "[SUPABASE METRICS PREVIEW]",
      error instanceof Error ? error.message : "Erreur inconnue"
    );

    return NextResponse.json(
      {
        success: false,
        message: isTimeout
          ? "La requête Supabase Metrics API a dépassé le délai autorisé."
          : "Impossible de récupérer les métriques Supabase.",
      },
      { status: isTimeout ? 504 : 500 }
    );
  } finally {
    if (timeout) {
      clearTimeout(timeout);
    }
  }
}
