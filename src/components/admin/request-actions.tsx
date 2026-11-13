
"use client";

import { useState, useTransition } from "react";
import {
  addRequestNote,
  updateRequestStatus,
} from "@/app/admin/demandes/[id]/actions";
import {
  Save,
  MessageSquarePlus,
  LoaderCircle,
} from "lucide-react";

const statuses = [
  { value: "new", label: "Nouvelle" },
  { value: "in_review", label: "En cours d'étude" },
  { value: "awaiting_documents", label: "En attente de documents" },
  { value: "quoted", label: "Devis transmis" },
  { value: "converted", label: "Contrat souscrit" },
  { value: "closed", label: "Clôturée" },
];

type Props = {
  requestId: string;
  currentStatus: string;
};

export function RequestActions({
  requestId,
  currentStatus,
}: Props) {
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [noteMessage, setNoteMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [activeAction, setActiveAction] = useState<"status" | "note" | null>(null);

  function handleStatusUpdate() {
    setStatusMessage("");
    setActiveAction("status");

    startTransition(async () => {
      const result = await updateRequestStatus(requestId, status);
      setStatusMessage(result.message);

      if (!result.success) {
        setStatus(currentStatus);
      }

      setActiveAction(null);
    });
  }

  function handleAddNote() {
    if (!note.trim()) {
      setNoteMessage("Saisis une observation avant de l'enregistrer.");
      return;
    }

    setNoteMessage("");
    setActiveAction("note");

    startTransition(async () => {
      const result = await addRequestNote(requestId, note);
      setNoteMessage(result.message);

      if (result.success) {
        setNote("");
      }

      setActiveAction(null);
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#dce5f0] bg-white p-6 shadow-sm">
        <h3 className="font-bold text-[#1A3566]">
          Gestion du statut
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Fais évoluer le dossier selon son avancement.
        </p>

        <div className="mt-4 space-y-3">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            disabled={isPending}
            className="field"
          >
            {statuses.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleStatusUpdate}
            disabled={isPending || status === currentStatus}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E8821A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#cf6e0e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending && activeAction === "status" ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            Enregistrer le statut
          </button>

          {statusMessage && (
            <p className="text-sm text-slate-600" role="status">
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[#dce5f0] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <MessageSquarePlus size={19} className="text-[#1E4D8C]" />
          <h3 className="font-bold text-[#1A3566]">
            Ajouter une note interne
          </h3>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Cette observation sera conservée dans le dossier.
        </p>

        <div className="mt-4 space-y-3">
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ex. : Client contacté, documents complémentaires demandés..."
            rows={5}
            maxLength={3000}
            disabled={isPending}
            className="field resize-y"
          />

          <div className="text-right text-xs text-slate-400">
            {note.length}/3000 caractères
          </div>

          <button
            type="button"
            onClick={handleAddNote}
            disabled={isPending || !note.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E4D8C] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1A3566] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending && activeAction === "note" ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <MessageSquarePlus size={17} />
            )}
            Ajouter la note
          </button>

          {noteMessage && (
            <p className="text-sm text-slate-600" role="status">
              {noteMessage}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
