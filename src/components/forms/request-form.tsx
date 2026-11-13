
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, X, FileText, LoaderCircle } from "lucide-react";
import {
  Turnstile,
  type TurnstileInstance,
} from "@marsidev/react-turnstile";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_TOTAL_SIZE = 30 * 1024 * 1024;
const MAX_FILES = 12;

const ACCEPTED = ["application/pdf", "image/jpeg", "image/png"];

export function RequestForm() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [dateType, setDateType] = useState<"contract_end" | "desired_start">("contract_end");
  const [date, setDate] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileInstance | null>(null);

  const totalSize = files.reduce((total, file) => total + file.size, 0);

  function addFiles(list: FileList | null) {
    if (!list) return;

    const incoming = Array.from(list).filter(file => file.size > 0);

    const invalid = incoming.find(
      file => !ACCEPTED.includes(file.type) || file.size > MAX_FILE_SIZE
    );

    if (invalid) {
      setError(
        `Fichier refusé : ${invalid.name}. Formats PDF/JPG/JPEG/PNG, 10 Mo maximum par fichier.`
      );
      return;
    }

    setFiles(current => {
      const combined = [...current];

      for (const file of incoming) {
        const duplicate = combined.some(
          existing =>
            existing.name === file.name &&
            existing.size === file.size &&
            existing.lastModified === file.lastModified
        );

        if (!duplicate) combined.push(file);
      }

      if (combined.length > MAX_FILES) {
        setError(`Vous ne pouvez pas transmettre plus de ${MAX_FILES} fichiers.`);
        return current;
      }

      const newTotal = combined.reduce(
        (total, file) => total + file.size,
        0
      );

      if (newTotal > MAX_TOTAL_SIZE) {
        setError("La taille totale des documents ne doit pas dépasser 30 Mo.");
        return current;
      }

      setError("");
      return combined;
    });
  }

  function removeFile(index: number) {
    setFiles(current => current.filter((_, i) => i !== index));
    setError("");
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!/^[0-9]{9}$/.test(phone)) {
      setError("Le numéro doit contenir exactement 9 chiffres après +237.");
      return;
    }

    if (!date) {
      setError("Veuillez sélectionner une date.");
      return;
    }

    if (files.length === 0) {
      setError("Ajoutez au moins un document pour transmettre votre demande.");
      return;
    }

    if (files.length > MAX_FILES) {
      setError(`12 fichiers maximum par demande.`);
      return;
    }

    if (files.some(file => !ACCEPTED.includes(file.type) || file.size > MAX_FILE_SIZE)) {
      setError("Un ou plusieurs fichiers ne respectent pas les formats ou tailles autorisés.");
      return;
    }

    if (totalSize > MAX_TOTAL_SIZE) {
      setError("La taille totale des documents ne doit pas dépasser 30 Mo.");
      return;
    }

    if (!turnstileToken) {
      setError("Veuillez valider la vérification de sécurité.");
      return;
    }

    setBusy(true);

    try {
      const data = new FormData();

      data.set("phone", phone);
      data.set("date_type", dateType);
      data.set("date_value", date);
      data.set("turnstileToken", turnstileToken);

      files.forEach(file => data.append("documents", file));

      const response = await fetch("/api/requests", {
        method: "POST",
        body: data,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Impossible d'envoyer la demande.");
      }

      router.push(`/confirmation?ref=${encodeURIComponent(result.reference)}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
      setTurnstileToken("");
      turnstileRef.current?.reset();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel space-y-6 p-5 md:p-8">
      <div>
        <label className="mb-2 block text-sm font-bold">
          Numéro de téléphone *
        </label>

        <div className="flex gap-2">
          <span className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 font-bold">
            🇨🇲 +237
          </span>

          <input
            className="field"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="6XX XXX XXX"
            value={phone}
            maxLength={9}
            onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 9))}
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Saisissez les 9 chiffres de votre numéro, sans indicatif.
        </p>
      </div>

      <div>
        <label className="mb-3 block text-sm font-bold">
          Quelle date souhaitez-vous renseigner ? *
        </label>

        <div className="space-y-3">
          <label className="flex cursor-pointer gap-3 text-sm">
            <input
              type="radio"
              checked={dateType === "contract_end"}
              onChange={() => {
                setDateType("contract_end");
                setDate("");
              }}
            />
            Date de fin de mon contrat actuel (déjà assuré)
          </label>

          <label className="flex cursor-pointer gap-3 text-sm">
            <input
              type="radio"
              checked={dateType === "desired_start"}
              onChange={() => {
                setDateType("desired_start");
                setDate("");
              }}
            />
            Date d'effet souhaitée (nouvelle assurance)
          </label>
        </div>

        <input
          className="field mt-3"
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          min={
            dateType === "desired_start"
              ? new Date().toISOString().slice(0, 10)
              : undefined
          }
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold">
          Documents à transmettre *
        </label>

        <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center hover:border-[#2E6DB4]">
          <UploadCloud className="mb-2 text-[#1E4D8C]" size={30} />

          <strong className="text-sm">Choisir des fichiers</strong>

          <span className="mt-1 text-xs text-slate-500">
            PDF, JPG, JPEG ou PNG · 10 Mo maximum par fichier
          </span>

          <input
            className="sr-only"
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            onChange={e => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>

        {files.length > 0 && (
          <>
            <ul className="mt-3 space-y-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${file.lastModified}-${index}`}
                  className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileText size={16} />
                    <span className="truncate">{file.name}</span>
                  </span>

                  <button
                    type="button"
                    aria-label="Retirer le fichier"
                    onClick={() => removeFile(index)}
                  >
                    <X size={17} />
                  </button>
                </li>
              ))}
            </ul>

            <p className="mt-2 text-xs text-slate-500">
              {files.length}/{MAX_FILES} fichiers · {(totalSize / (1024 * 1024)).toFixed(2)} Mo / 30 Mo
            </p>
          </>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-bold">
          Vérification de sécurité *
        </label>

        <Turnstile
          ref={turnstileRef}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
          options={{ theme: "light", language: "fr" }}
          onSuccess={token => {
            setTurnstileToken(token);
            setError("");
          }}
          onExpire={() => setTurnstileToken("")}
          onError={() => {
            setTurnstileToken("");
            setError("La vérification de sécurité a échoué. Veuillez réessayer.");
         }}
        />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        disabled={busy || !turnstileToken}
        className="primary w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? (
          <>
            <LoaderCircle className="mr-2 inline animate-spin" size={17} />
            Envoi en cours…
          </>
        ) : (
          "Envoyer ma demande"
        )}
      </button>

      <p className="text-xs leading-5 text-slate-500">
        En envoyant ce formulaire, vous autorisez Les Coralis à utiliser les
        informations et documents transmis pour traiter votre demande. Les
        modalités détaillées seront précisées dans la politique de confidentialité.
      </p>
    </form>
  );
}
