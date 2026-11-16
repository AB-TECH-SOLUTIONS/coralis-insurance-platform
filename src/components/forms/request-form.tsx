
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  X,
  FileText,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Phone,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import {
  Turnstile,
  type TurnstileInstance,
} from "@marsidev/react-turnstile";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_TOTAL_SIZE = 30 * 1024 * 1024;
const MAX_FILES = 12;
const ACCEPTED = ["application/pdf", "image/jpeg", "image/png"];

type DateType = "contract_end" | "desired_start";

function localDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseManualDate(value: string): string {
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return "";

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return "";
  }

  return localDateISO(date);
}

function formatDisplayDate(iso: string): string {
  if (!iso) return "";

  const [year, month, day] = iso.split("-").map(Number);
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
}

function formatFileSize(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} Mo`
    : `${(bytes / 1024).toFixed(0)} Ko`;
}

export function RequestForm() {
  const router = useRouter();
  const today = localDateISO(new Date());

  const [phone, setPhone] = useState("");
  const [dateType, setDateType] = useState<DateType>("contract_end");
  const [date, setDate] = useState("");
  const [dateText, setDateText] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

  const turnstileRef = useRef<TurnstileInstance | null>(null);
  const totalSize = files.reduce((total, file) => total + file.size, 0);

  const firstWeekday =
    (new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      1
    ).getDay() + 6) % 7;

  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0
  ).getDate();

  const monthLabel = new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(calendarMonth);

  const monthBeforeToday =
    calendarMonth.getFullYear() < new Date().getFullYear() ||
    (calendarMonth.getFullYear() === new Date().getFullYear() &&
      calendarMonth.getMonth() < new Date().getMonth());

  function selectDate(iso: string) {
    setDate(iso);
    setDateText(formatDisplayDate(iso));
    setError("");
  }

  function changeDateType(type: DateType) {
    setDateType(type);
    setDate("");
    setDateText("");
    setError("");
  }

  function changeManualDate(value: string) {
    setDateText(value);
    setDate("");
    setError("");

    const parsed = parseManualDate(value);

    if (parsed) {
      if (dateType === "desired_start" && parsed < today) {
        setError("La date d'effet souhaitée doit être aujourd'hui ou ultérieure.");
        return;
      }

      setDate(parsed);
      setError("");
    }
  }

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

      const newTotal = combined.reduce((sum, file) => sum + file.size, 0);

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

    // Évite les soumissions multiples
    if (busy) return;

    setError("");

    // Vérification du numéro
    if (!/^[0-9]{9}$/.test(phone)) {
      setError("Le numéro doit contenir exactement 9 chiffres après +237.");
      return;
    }

    // Vérification de la date
    if (!date) {
      setError("Veuillez renseigner une date valide au format JJ/MM/AAAA.");
      return;
    }

    if (dateType === "desired_start" && date < today) {
      setError("La date d'effet souhaitée ne peut pas être antérieure à aujourd'hui.");
      return;
    }

    // Vérification des documents
    if (files.length === 0) {
      setError("Ajoutez au moins un document pour transmettre votre demande.");
      return;
    }

    if (
      files.length > MAX_FILES ||
      files.some(file => !ACCEPTED.includes(file.type) || file.size > MAX_FILE_SIZE)
    ) {
      setError("Un ou plusieurs fichiers ne respectent pas les formats ou tailles autorisés.");
      return;
    }

    if (totalSize > MAX_TOTAL_SIZE) {
      setError("La taille totale des documents ne doit pas dépasser 30 Mo.");
      return;
    }

    // Vérification de sécurité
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

      // Envoi avec un délai maximal de 45 secondes
      let response: Response;

      try {
        response = await fetch("/api/requests", {
          method: "POST",
          body: data,
          signal: AbortSignal.timeout(45000),
        });
      } catch (fetchError) {
        if (
          fetchError instanceof Error &&
          (fetchError.name === "TimeoutError" || fetchError.name === "AbortError")
        ) {
          throw new Error(
            "Le serveur met trop de temps à répondre. Vérifiez votre connexion et réessayez."
          );
        }

        throw new Error(
          "Impossible de joindre le serveur. Vérifiez votre connexion Internet et réessayez."
        );
      }

      // Lecture sécurisée de la réponse, même si elle n'est pas au format JSON
      const responseText = await response.text();

      let result: {
        ok?: boolean;
        error?: string;
        reference?: string;
      } = {};

      if (responseText) {
        try {
          result = JSON.parse(responseText);
        } catch {
          // La réponse n'est pas un JSON valide
        }
      }

      // Messages de secours selon le code HTTP
      const statusMessages: Record<number, string> = {
        400: "Certaines informations ou pièces jointes sont invalides. Vérifiez votre demande.",
        403: "La vérification de sécurité a échoué. Veuillez réessayer.",
        413: "Les documents transmis sont trop volumineux.",
        429: "Trop de tentatives ont été effectuées. Veuillez patienter avant de réessayer.",
        500: "Une erreur interne est survenue. Notre équipe technique a été informée.",
        502: "Le serveur rencontre momentanément un problème. Veuillez réessayer.",
        503: "Le service est temporairement indisponible. Veuillez réessayer dans quelques instants.",
        504: "Le serveur n'a pas répondu à temps. Veuillez réessayer.",
      };

      if (!response.ok) {
        throw new Error(
          result.error ||
          statusMessages[response.status] ||
          "Votre demande n'a pas pu être envoyée. Veuillez réessayer."
        );
      }

      // Vérification de la confirmation avant redirection
      if (
        typeof result.reference !== "string" ||
        !result.reference.trim()
      ) {
        throw new Error(
          "Le serveur n'a pas confirmé votre demande. Contactez notre service client avant de renouveler votre envoi."
        );
      }

      router.push(
        `/confirmation?ref=${encodeURIComponent(result.reference)}`
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur inattendue est survenue. Veuillez réessayer."
      );

      // Réinitialisation de la vérification de sécurité
      setTurnstileToken("");
      turnstileRef.current?.reset();

    } finally {
      setBusy(false);
    }
  }


  return (
    <form onSubmit={submit} className="space-y-5">
      {/* COORDONNÉES */}
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_55px_rgba(20,49,84,0.07)]">
        <div className="flex items-center gap-4 border-b border-slate-100 px-4 py-4 md:px-7 md:py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#1E4D8C]">
            <Phone size={20} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8821A]">
              Étape 01
            </p>
            <h2 className="text-lg font-extrabold text-slate-900">
              Vos coordonnées
            </h2>
          </div>
        </div>

        <div className="p-4 md:p-7">
          <label htmlFor="phone" className="mb-2 block text-sm font-bold text-slate-800">
            Numéro de téléphone Whatsapp <span className="text-orange-500">*</span>
          </label>

          <div className="flex gap-2">
            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 font-bold text-slate-700">
              <span>🇨🇲</span>
              <span>+237</span>
            </div>

            <input
              id="phone"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-base font-semibold tracking-wide text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#2E6DB4] focus:ring-4 focus:ring-blue-100"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="6XX XXX XXX"
              value={phone}
              maxLength={9}
              onChange={e => {
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 9));
                setError("");
              }}
            />
          </div>

          <p className="mt-2 text-xs text-slate-500">
            Saisissez les 9 chiffres de votre numéro, sans indicatif.
          </p>
        </div>
      </section>

      {/* SITUATION D'ASSURANCE */}
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_55px_rgba(20,49,84,0.07)]">
        <div className="flex items-center gap-4 border-b border-slate-100 px-4 py-4 md:px-7 md:py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-[#E8821A]">
            <CalendarDays size={20} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8821A]">
              Étape 02
            </p>
            <h2 className="text-lg font-extrabold text-slate-900">
              Votre situation d'assurance
            </h2>
          </div>
        </div>

        <div className="space-y-5 p-4 md:p-7">
          <div>
            <p className="mb-3 text-sm font-bold text-slate-800">
              Quelle date souhaitez-vous renseigner ? *
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => changeDateType("contract_end")}
                className={`rounded-2xl border p-4 text-left transition ${
                  dateType === "contract_end"
                    ? "border-[#1E4D8C] bg-blue-50/80 ring-2 ring-blue-100"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    Contrat actuel
                  </span>
                  <span className={`mt-0.5 h-4 w-4 rounded-full border-2 ${
                    dateType === "contract_end"
                      ? "border-[#1E4D8C] bg-[#1E4D8C] shadow-[inset_0_0_0_3px_white]"
                      : "border-slate-300"
                  }`} />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Date de fin de votre assurance actuelle.
                </p>
              </button>

              <button
                type="button"
                onClick={() => changeDateType("desired_start")}
                className={`rounded-2xl border p-4 text-left transition ${
                  dateType === "desired_start"
                    ? "border-[#1E4D8C] bg-blue-50/80 ring-2 ring-blue-100"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    Nouvelle assurance
                  </span>
                  <span className={`mt-0.5 h-4 w-4 rounded-full border-2 ${
                    dateType === "desired_start"
                      ? "border-[#1E4D8C] bg-[#1E4D8C] shadow-[inset_0_0_0_3px_white]"
                      : "border-slate-300"
                  }`} />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Date d'effet souhaitée pour votre nouveau contrat.
                </p>
              </button>
            </div>
          </div>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="manual-date" className="text-sm font-bold text-slate-800">
                Date à renseigner *
              </label>
              <span className="text-xs text-slate-500">Format : JJ/MM/AAAA</span>
            </div>

            <input
              id="manual-date"
              type="text"
              inputMode="numeric"
              placeholder="Ex. : 15/12/2026"
              value={dateText}
              onChange={e => changeManualDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 font-semibold text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#2E6DB4] focus:ring-4 focus:ring-blue-100"
            />

            <p className="mt-2 text-xs text-slate-500">
              {dateType === "desired_start"
                ? "La date d'effet doit être aujourd'hui ou dans le futur."
                : "Vous pouvez renseigner une date passée ou future."}
            </p>
          </div>

          {/* CALENDRIER PERSONNALISÉ */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Sélectionner dans le calendrier
                </p>
                <p className="mt-1 text-base font-extrabold capitalize text-slate-900">
                  {monthLabel}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setCalendarMonth(
                      new Date(now.getFullYear(), now.getMonth(), 1)
                    );
                    selectDate(today);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#1E4D8C] transition hover:border-[#1E4D8C] hover:bg-blue-50"
                >
                  Aujourd'hui
                </button>

                <button
                  type="button"
                  aria-label="Mois précédent"
                  disabled={dateType === "desired_start" && monthBeforeToday}
                  onClick={() =>
                    setCalendarMonth(
                      current =>
                        new Date(
                          current.getFullYear(),
                          current.getMonth() - 1,
                          1
                        )
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-blue-300 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  aria-label="Mois suivant"
                  onClick={() =>
                    setCalendarMonth(
                      current =>
                        new Date(
                          current.getFullYear(),
                          current.getMonth() + 1,
                          1
                        )
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-blue-300"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"].map(day => (
                <div
                  key={day}
                  className="py-1.5 text-xs font-bold text-slate-400"     
                >
                  {day}
                </div>
              ))}

              {Array.from({ length: firstWeekday }, (_, index) => (
                <div key={`empty-${index}`} />
              ))}

              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const cellDate = new Date(
                  calendarMonth.getFullYear(),
                  calendarMonth.getMonth(),
                  day
                );
                const iso = localDateISO(cellDate);
                const isPast = iso < today;
                const disabled =
                  dateType === "desired_start" && isPast;
                const selected = date === iso;
                const isToday = iso === today;

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={disabled}
                    onClick={() => selectDate(iso)}
                    className={`relative flex h-9 w-full items-center justify-center rounded-lg text-sm font-semibold transition sm:h-10 ${
                      selected
                        ? "bg-[#1E4D8C] text-white shadow-md shadow-blue-900/20"
                        : isToday
                          ? "border border-[#E8821A] bg-orange-50 text-[#B95D0A]"
                          : disabled
                            ? "cursor-not-allowed text-slate-300"
                            : "text-slate-700 hover:bg-blue-100 hover:text-[#1E4D8C]"
                    }`}
                  >
                    {day}
                    {isToday && !selected && (
                      <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#E8821A]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1E4D8C]" />
                Date sélectionnée
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-[#E8821A] bg-orange-50" />
                Aujourd'hui
              </span>
              {dateType === "desired_start" ? (
                <span>Les dates passées ne sont pas disponibles.</span>
              ) : (
                <span>Dates passées et futures autorisées.</span>
              )}
            </div>
          </div>

          {date && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 size={17} />
              Date retenue : {formatDisplayDate(date)}
            </div>
          )}
        </div>
      </section>

      {/* DOCUMENTS */}
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_55px_rgba(20,49,84,0.07)]">
        <div className="flex items-center gap-4 border-b border-slate-100 px-4 py-4 md:px-7 md:py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#1E4D8C]">
            <UploadCloud size={21} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8821A]">
              Étape 03
            </p>
            <h2 className="text-lg font-extrabold text-slate-900">
              Vos documents justificatifs
            </h2>
          </div>
        </div>

        <div className="p-4 md:p-7">
          <p className="mb-4 text-sm leading-6 text-slate-600">
            Ajoutez les documents nécessaires à l'étude de votre demande.
            Vous pouvez transmettre plusieurs fichiers.
          </p>

          <label className="group flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/80 px-5 py-8 text-center transition hover:border-[#2E6DB4] hover:bg-blue-50/60">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#1E4D8C] shadow-sm transition group-hover:scale-105">
              <UploadCloud size={27} />
            </div>

            <strong className="text-sm font-bold text-slate-900">
              Cliquez pour ajouter vos fichiers
            </strong>

            <span className="mt-2 text-xs text-slate-500">
              PDF, JPG, JPEG ou PNG
            </span>
            <span className="mt-1 text-xs text-slate-400">
              10 Mo maximum par fichier · 30 Mo au total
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
            <div className="mt-5 space-y-2">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold text-slate-800">
                  Fichiers ajoutés ({files.length})
                </p>
                <p className="text-xs font-semibold text-slate-500">
                  {formatFileSize(totalSize)} / 30 Mo
                </p>
              </div>

              {files.map((file, index) => (
                <div
                  key={`${file.name}-${file.lastModified}-${index}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#1E4D8C]">
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={`Retirer ${file.name}`}
                    onClick={() => removeFile(index)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <X size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SÉCURITÉ ET ENVOI */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_18px_55px_rgba(20,49,84,0.07)] md:p-7">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <ShieldCheck size={21} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Protection de votre demande
            </h2>
            <p className="text-xs text-slate-500">
              Vérification de sécurité obligatoire
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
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
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-5 text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !turnstileToken}
          className="mt-6 flex w-full items-center justify-center rounded-xl bg-[#1E4D8C] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#173D70] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? (
            <>
              <LoaderCircle className="mr-2 animate-spin" size={18} />
              Envoi en cours…
            </>
          ) : (
            <>
              Envoyer ma demande
              <ChevronRight className="ml-2" size={18} />
            </>
          )}
        </button>

        <p className="mt-4 text-center text-xs leading-5 text-slate-500">
          En envoyant ce formulaire, vous autorisez Les Coralis à utiliser
          les informations et documents transmis pour traiter votre demande.
          Les modalités détaillées seront précisées dans la politique de
          confidentialité.
        </p>
      </section>
    </form>
  );
}