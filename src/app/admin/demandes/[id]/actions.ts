
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/authorization";

const allowedStatuses = [
  "new",
  "in_review",
  "awaiting_documents",
  "quoted",
  "converted",
  "closed",
] as const;

type RequestStatus = (typeof allowedStatuses)[number];

type ActionResult = {
  success: boolean;
  message: string;
};

function isValidStatus(value: string): value is RequestStatus {
  return allowedStatuses.includes(value as RequestStatus);
}

export async function updateRequestStatus(
  requestId: string,
  newStatus: string
): Promise<ActionResult> {
  if (!requestId || !isValidStatus(newStatus)) {
    return { success: false, message: "Données invalides." };
  }

  const { supabase, profile } = await requireAdmin();

  const { data: currentRequest, error: readError } = await supabase
    .from("insurance_requests")
    .select("status")
    .eq("id", requestId)
    .maybeSingle();

  if (readError || !currentRequest) {
    return {
      success: false,
      message: "Impossible de retrouver cette demande.",
    };
  }

  if (currentRequest.status === newStatus) {
    return { success: true, message: "Le statut est déjà à jour." };
  }

  const { error: updateError } = await supabase
    .from("insurance_requests")
    .update({
      status: newStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId);

  if (updateError) {
    console.error("Status update error:", updateError);
    return {
      success: false,
      message: "La modification du statut a échoué.",
    };
  }

  const { error: logError } = await supabase
    .from("activity_logs")
    .insert({
      actor_id: profile.id,
      request_id: requestId,
      action: "status_changed",
      details: {
        from: currentRequest.status,
        to: newStatus,
      },
    });

  if (logError) {
    console.error("Status activity log error:", logError);
    return {
      success: false,
      message:
        "Le statut a été modifié, mais son historique n'a pas pu être enregistré.",
    };
  }

  revalidatePath(`/admin/demandes/${requestId}`);
  revalidatePath("/admin/demandes");
  revalidatePath("/admin/dashboard");

  return { success: true, message: "Statut modifié avec succès." };
}

export async function addRequestNote(
  requestId: string,
  note: string
): Promise<ActionResult> {
  const cleanNote = note.trim();

  if (!requestId || !cleanNote || cleanNote.length > 3000) {
    return {
      success: false,
      message: "La note est vide ou dépasse 3 000 caractères.",
    };
  }

  const { supabase, profile } = await requireAdmin();

  const { data: currentRequest, error: readError } = await supabase
    .from("insurance_requests")
    .select("internal_notes")
    .eq("id", requestId)
    .maybeSingle();

  if (readError || !currentRequest) {
    return {
      success: false,
      message: "Impossible de retrouver cette demande.",
    };
  }

  const timestamp = new Date().toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  });

  const newEntry = `[${timestamp}] ${cleanNote}`;

  const updatedNotes = currentRequest.internal_notes
    ? `${currentRequest.internal_notes}\n\n${newEntry}`
    : newEntry;

  const { error: updateError } = await supabase
    .from("insurance_requests")
    .update({
      internal_notes: updatedNotes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId);

  if (updateError) {
    console.error("Internal note update error:", updateError);
    return {
      success: false,
      message: "Impossible d'enregistrer cette note.",
    };
  }

  const { error: logError } = await supabase
    .from("activity_logs")
    .insert({
      actor_id: profile.id,
      request_id: requestId,
      action: "note_added",
      details: { note: cleanNote },
    });

  if (logError) {
    console.error("Note activity log error:", logError);
    return {
      success: false,
      message:
        "La note a été enregistrée, mais son historique n'a pas pu être ajouté.",
    };
  }

  revalidatePath(`/admin/demandes/${requestId}`);

  return { success: true, message: "Note ajoutée avec succès." };
}