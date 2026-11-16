import Link from "next/link";
import {
  ShieldCheck,
  ArrowLeft,
  FileText,
  CalendarDays,
  UserRound,
} from "lucide-react";
import { RequestForm } from "@/components/forms/request-form";

const sections = [
  { number: "01", label: "Coordonnées", icon: UserRound },
  { number: "02", label: "Assurance", icon: CalendarDays },
  { number: "03", label: "Documents", icon: FileText },
];

export default function RequestPage() {
  return (
    <main className="min-h-screen bg-[#F4F7FB]">
      <div className="container max-w-4xl px-4 py-6 md:py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E4D8C] transition hover:text-[#E8821A]"
        >
          <ArrowLeft size={16} />
          Retour au site
        </Link>

        <header className="relative mt-6 overflow-hidden rounded-[28px] bg-[#102B4E] px-6 py-8 text-white shadow-[0_20px_50px_rgba(16,43,78,0.16)] md:px-9 md:py-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#3478C5]/25 blur-[70px]" />
          <div className="pointer-events-none absolute -bottom-28 -left-16 h-56 w-56 rounded-full bg-[#E8821A]/15 blur-[65px]" />

          <div className="relative">
            <div className="mb-5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#F5C842]">
              <ShieldCheck size={16} />
              Espace de demande sécurisé
            </div>

            <h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight md:text-4xl">
              Votre demande automobile, simplement.
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-100/85 md:text-base">
              Transmettez vos informations et les documents dont vous disposez.
              Notre équipe Les Coralis vous accompagnera dans le traitement de
              votre demande.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-blue-100/80">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={15} className="text-emerald-300" />
                Transmission sécurisée
              </span>
              <span className="inline-flex items-center gap-2">
                <FileText size={15} className="text-[#F5C842]" />
                Documents confidentiels
              </span>
            </div>
          </div>
        </header>

        <section className="my-6 rounded-2xl border border-slate-200/80 bg-white px-4 py-4 shadow-sm md:px-6">
          <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">
            Votre parcours en 3 parties
          </p>

          <div className="grid grid-cols-3 gap-2 md:gap-4">
            {sections.map(({ number, label, icon: Icon }) => (
              <div key={number} className="flex items-center gap-2 md:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4D8C]">
                  <Icon size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold tracking-wider text-[#E8821A]">
                    {number}
                  </p>
                  <p className="truncate text-xs font-bold text-slate-800 md:text-sm">
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <RequestForm />

        <footer className="px-3 pb-5 pt-6 text-center">
          <p className="inline-flex items-center justify-center gap-2 text-xs leading-5 text-slate-500">
            <ShieldCheck size={14} className="shrink-0 text-emerald-600" />
            Vos documents sont transmis de manière sécurisée et accessibles
            uniquement aux personnes autorisées.
          </p>
          <p className="mt-2 text-[11px] text-slate-400">
            ASSURANCES LES CORALIS · Conseil & Accompagnement
          </p>
        </footer>
      </div>
    </main>
  );
}