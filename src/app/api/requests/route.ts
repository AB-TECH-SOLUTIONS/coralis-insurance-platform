
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { checkPublicRequestLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

const schema = z.object({
  phone: z.string().regex(/^[0-9]{9}$/),
  date_type: z.enum(["contract_end", "desired_start"]),
  date_value: z.string().date(),
});

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_TOTAL_SIZE = 30 * 1024 * 1024;
const MAX_FILES = 12;

const MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

/**
 * Retourne la date actuelle au Cameroun.
 * Le fuseau horaire est indépendant de celui du serveur.
 */
function getDoualaTodayDate(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Douala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(part => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function hasValidSignature(type: string, bytes: Uint8Array) {
  if (type === "application/pdf") {
    return (
      bytes.length >= 5 &&
      String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-"
    );
  }

  if (type === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (type === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  return false;
}

async function verifyTurnstile(
  token: string,
  expectedHostname: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret || !token.trim()) {
    return false;
  }

  const body = new URLSearchParams({
    secret,
    response: token,
  });

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!response.ok) {
    throw new Error("Cloudflare verification service unavailable.");
  }

  const result = (await response.json()) as {
    success?: boolean;
    hostname?: string;
  };

  return (
    result.success === true &&
    result.hostname === expectedHostname
  );
}

export async function POST(request: Request) {
  let supabase: ReturnType<typeof createSupabaseAdmin> | null = null;
  let requestId: string | null = null;
  const uploadedPaths: string[] = [];

  // PROTECTION ANTI-SPAM
  const ip =
    request.headers.get("x-real-ip")?.trim() ??
    (process.env.NODE_ENV === "development" ? "127.0.0.1" : null);

  if (!ip) {
    return NextResponse.json(
      { error: "Impossible de vérifier votre connexion. Réessayez." },
      { status: 503 }
    );
  }

  try {
    const result = await checkPublicRequestLimit(ip);

    if (!result.success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((result.reset - Date.now()) / 1000)
      );

      return NextResponse.json(
        {
          error: "Trop de demandes envoyées. Veuillez patienter avant de réessayer.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
            "X-RateLimit-Limit": String(result.limit),
            "X-RateLimit-Remaining": String(result.remaining),
          },
        }
      );
    }
  } catch (error) {
    console.error("Rate limit service error:", error);

    return NextResponse.json(
      { error: "Service temporairement indisponible. Réessayez plus tard." },
      { status: 503 }
    );
  }

  try {
    const form = await request.formData();

    // VÉRIFICATION CLOUDFLARE TURNSTILE
    const turnstileToken = form.get("turnstileToken");

    if (typeof turnstileToken !== "string" || !turnstileToken.trim()) {
      return NextResponse.json(
        { error: "Veuillez effectuer la vérification de sécurité." },
        { status: 400 }
      );
    }

    let captchaValid = false;

    try {
      const hostname = new URL(request.url).hostname;

      captchaValid = await verifyTurnstile(turnstileToken, hostname);
    } catch (error) {
      console.error("Turnstile verification error:", error);

      return NextResponse.json(
        {
          error: "La vérification de sécurité est temporairement indisponible. Réessayez.",
        },
        { status: 503 }
      );
    }

    if (!captchaValid) {
      return NextResponse.json(
        { error: "La vérification de sécurité a échoué. Veuillez réessayer." },
        { status: 403 }
      );
    }

    // VALIDATION DES DONNÉES
    const parsed = schema.safeParse({
      phone: form.get("phone"),
      date_type: form.get("date_type"),
      date_value: form.get("date_value"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Vérifiez le téléphone et la date renseignés." },
        { status: 400 }
      );
    }

    // INTERDICTION DE L'ANTIDATAGE POUR UNE NOUVELLE ASSURANCE
    if (parsed.data.date_type === "desired_start") {
      const today = getDoualaTodayDate();

      if (parsed.data.date_value < today) {
        return NextResponse.json(
          {
            error:
              "La date d'effet souhaitée ne peut pas être antérieure à la date du jour.",
          },
          { status: 400 }
        );
      }
    }

    // VALIDATION DES DOCUMENTS
    const entries = form.getAll("documents");

    const files = entries.filter(
      (item): item is File => item instanceof File && item.size > 0
    );

    if (files.length !== entries.length) {
      return NextResponse.json(
        { error: "Un fichier transmis est invalide." },
        { status: 400 }
      );
    }

    if (!files.length) {
      return NextResponse.json(
        { error: "Ajoutez au moins un document." },
        { status: 400 }
      );
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: "12 fichiers maximum par demande." },
        { status: 400 }
      );
    }

    const totalSize = files.reduce((sum, file) => sum + file.size, 0);

    if (totalSize > MAX_TOTAL_SIZE) {
      return NextResponse.json(
        { error: "Le volume total des documents dépasse 30 Mo." },
        { status: 400 }
      );
    }

    for (const file of files) {
      if (!MIME.has(file.type) || file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `Fichier non accepté : ${file.name}` },
          { status: 400 }
        );
      }
    }

    const validatedFiles = [];

    for (const file of files) {
      const bytes = new Uint8Array(await file.arrayBuffer());

      if (!hasValidSignature(file.type, bytes)) {
        return NextResponse.json(
          { error: `Le contenu du fichier ${file.name} est invalide.` },
          { status: 400 }
        );
      }

      validatedFiles.push({ file, bytes });
    }

    // ENREGISTREMENT SUPABASE
    supabase = createSupabaseAdmin();

    const reference = `COR-${new Date().getFullYear()}-${crypto
      .randomUUID()
      .slice(0, 8)
      .toUpperCase()}`;

    // Le téléphone correspond au demandeur,
    // pas nécessairement au prospect ou à l'assuré.
    const { data: requestRow, error: insertError } = await supabase
      .from("insurance_requests")
      .insert({
        reference,
        prospect_id: null,
        phone: `+237${parsed.data.phone}`,
        product_code: "AUTO",
        date_type: parsed.data.date_type,
        date_value: parsed.data.date_value,
        status: "new",
        source: "website",
      })
      .select("id")
      .single();

    if (insertError) throw insertError;

    requestId = requestRow.id;

    const documentRows = [];

    for (const { file, bytes } of validatedFiles) {
      const safeName = file.name
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(-120);

      const path = `${requestId}/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("prospect-documents")
        .upload(path, bytes, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      uploadedPaths.push(path);

      documentRows.push({
        request_id: requestId,
        original_name: file.name,
        storage_path: path,
        mime_type: file.type,
        size_bytes: file.size,
        source: "website",
      });
    }

    const { error: documentsError } = await supabase
      .from("request_documents")
      .insert(documentRows);

    if (documentsError) throw documentsError;

    return NextResponse.json(
      { ok: true, reference },
      { status: 201 }
    );
  
  } catch (error) {
    console.error("Public request error:", error);

    // NETTOYAGE DES DOCUMENTS TÉLÉVERSÉS
    if (supabase && uploadedPaths.length > 0) {
      try {
        const { error: cleanupError } = await supabase.storage
          .from("prospect-documents")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error("Storage cleanup error:", cleanupError);
        }
      } catch (cleanupError) {
        console.error("Storage cleanup exception:", cleanupError);
      }
    }

    // SUPPRESSION DE LA DEMANDE INCOMPLÈTE
    if (supabase && requestId) {
      try {
        const { error: deleteError } = await supabase
          .from("insurance_requests")
          .delete()
          .eq("id", requestId);

        if (deleteError) {
          console.error("Request cleanup error:", deleteError);
        }
      } catch (deleteError) {
        console.error("Request cleanup exception:", deleteError);
      }
    }

    // MESSAGE PUBLIC SANS EXPOSER LES DÉTAILS TECHNIQUES
    return NextResponse.json(
      {
        ok: false,
        error:
          "La demande n'a pas pu être enregistrée. Réessayez ou contactez notre service client.",
      },
      { status: 500 }
    );
  }
}
