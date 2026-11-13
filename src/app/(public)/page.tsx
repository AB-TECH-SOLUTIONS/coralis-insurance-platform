
import Link from "next/link";
import {
  ShieldCheck,
  CarFront,
  HeartPulse,
  Building2,
  ArrowRight,
  MessageCircle,
  Mail,
  FileText,
  CheckCircle2,
  MapPin,
  CalendarDays,
} from "lucide-react";
import Image from "next/image";

const products = [
  {
    icon: CarFront,
    title: "Assurance automobile",
    text: "Préparez votre demande et transmettez vos documents en quelques étapes.",
    active: true,
  },
  {
    icon: HeartPulse,
    title: "Assurance santé",
    text: "Une offre adaptée à vos besoins et à ceux de votre famille.",
    active: false,
  },
  {
    icon: ShieldCheck,
    title: "Risques divers",
    text: "Des solutions de protection pour vos biens et vos activités.",
    active: false,
  },
  {
    icon: Building2,
    title: "Solutions entreprises",
    text: "Un accompagnement pour les professionnels et les organisations.",
    active: false,
  },
];

const documents = [
  "Carte grise",
  "NIU (Numéro d'Identifiant Unique)",
  "Permis de conduire",
  "Carte nationale d'identité",
  "Adresse e-mail",
  "Téléphone du propriétaire ou du conducteur permanent",
  "Lieu de résidence (ville)",
  "Date de prise d'effet souhaitée du contrat",
];

export default function HomePage() {
  return (
    <main>
      {/* EN-TÊTE */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="container flex items-center justify-between gap-4 py-4">
          <Link href="/" className="flex items-center">
            <Image
              src="/brand/coralis-logo-horizontal.png"
              alt="Assurances Les Coralis – Conseil & Accompagnement"
              width={410}
              height={130}
              priority
              className="h-auto w-[190px] md:w-[245px]"
            />
          </Link>

          <a
            href="https://wa.me/237650190190"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contacter Les Coralis sur WhatsApp"
            className="hidden items-center gap-2 text-sm font-semibold text-[#0A2146] transition hover:text-[#E8821A] md:flex"
          >
            <MessageCircle size={18} className="text-green-600" />
            650 190 190
          </a>

          <Link href="/demande" className="primary text-sm">
            Faire une demande
            <ArrowRight className="ml-2 inline" size={16} />
          </Link>
        </div>
      </header>

      {/* ACCUEIL */}
      <section className="relative overflow-hidden bg-[linear-gradient(120deg,#F3F8FF_0%,#FFFFFF_58%,#FFF6E9_100%)]">
        <div className="container grid gap-12 py-14 md:grid-cols-[1.15fr_.85fr] md:items-center md:py-24">
          <div>
            <span className="mb-5 inline-flex rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#1E4D8C]">
              Votre protection, notre engagement
            </span>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-[#0A2146] md:text-6xl">
              L'assurance, avec un accompagnement{" "}
              <span className="text-[#E8821A]">plus simple.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 md:text-lg">
              Une équipe à vos côtés pour comprendre vos besoins, préparer vos
              dossiers et vous accompagner à chaque étape.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/demande" className="primary">
                Demander un devis
                <ArrowRight className="ml-2 inline" size={17} />
              </Link>

              <a
                href="#offres"
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-[#0A2146] transition hover:border-[#1E4D8C] hover:bg-blue-50"
              >
                Découvrir nos solutions
              </a>
            </div>

            <p className="mt-5 text-sm text-slate-500">
              Un premier échange, sans création de compte.
            </p>

            <a
              href="mailto:lescoralisassurances@gmail.com"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#1E4D8C] hover:text-[#E8821A]"
            >
              <Mail size={17} />
              lescoralisassurances@gmail.com
            </a>
          </div>

          {/* BULLE INFORMATIVE DOCUMENTS */}
          <div id="documents" className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-4 rounded-[3rem] bg-[#E8821A]/10 blur-2xl" />

            <div className="relative animate-[pulse_6s_ease-in-out_infinite] rounded-[2rem] border border-blue-100 bg-white p-6 shadow-[0_20px_60px_rgba(10,33,70,0.12)] md:p-8">
              <div className="absolute -right-2 -top-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8821A] text-white shadow-lg">
                <FileText size={23} />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1E4D8C]">
                  <CarFront size={27} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#E8821A]">
                    Assurance automobile
                  </p>
                  <h2 className="text-xl font-extrabold text-[#0A2146]">
                    Préparez votre dossier
                  </h2>
                </div>
              </div>

              <p className="mt-5 text-sm leading-6 text-slate-600">
                Pour faciliter le traitement de votre demande, voici les
                documents et informations à prévoir :
              </p>

              <ul className="mt-5 space-y-3">
                {documents.map((document, index) => (
                  <li key={document} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[#E8821A]">
                      <CheckCircle2 size={16} />
                    </span>
                    <span className="text-sm leading-6 text-slate-700">
                      <strong className="mr-1 text-slate-400">
                        {String(index + 1).padStart(2, "0")}.
                      </strong>
                      {document}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-xl bg-blue-50 p-4">
                <p className="text-sm font-semibold text-[#1E4D8C]">
                  Vous n'avez pas encore tous les documents ?
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  Vous pouvez commencer votre demande avec les éléments dont
                  vous disposez. Notre équipe vous accompagnera pour la suite.
                </p>
              </div>

              <Link
                href="/demande"
                className="primary mt-6 flex w-full items-center justify-center"
              >
                Préparer ma demande
                <ArrowRight className="ml-2" size={17} />
              </Link>

              <p className="mt-3 text-center text-xs text-slate-400">
                Les informations requises peuvent varier selon votre dossier.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SOLUTIONS */}
      <section id="offres" className="container py-16 md:py-20">
        <div className="max-w-xl">
          <p className="text-sm font-bold uppercase tracking-widest text-[#E8821A]">
            Nos solutions
          </p>

          <h2 className="mt-2 text-3xl font-extrabold text-[#0A2146]">
            Une protection pensée autour de vos besoins.
          </h2>

          <p className="mt-3 leading-7 text-slate-600">
            L'automobile est notre premier parcours en ligne. D'autres
            solutions viendront enrichir cet espace.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map(({ icon: Icon, title, text, active }) => (
            <article
              key={title}
              className="panel p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1E4D8C]">
                <Icon size={23} />
              </div>

              <h3 className="mt-4 font-bold text-[#0A2146]">{title}</h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {text}
              </p>

              <p
                className="mt-4 text-xs font-bold"
                style={{ color: active ? "#E8821A" : "#94a3b8" }}
              >
                {active ? "DEMANDES OUVERTES" : "PROCHAINEMENT"}
              </p>

              {active && (
                <Link
                  href="/demande"
                  className="mt-4 inline-flex items-center text-sm font-semibold text-[#1E4D8C] hover:text-[#E8821A]"
                >
                  Faire une demande
                  <ArrowRight className="ml-2" size={15} />
                </Link>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="bg-[#F3F7FC] py-12">
        <div className="container">
          <div className="rounded-3xl bg-[#0A2146] p-7 text-white shadow-xl md:flex md:items-center md:justify-between md:gap-8 md:p-10">
            <div className="max-w-xl">
              <p className="text-sm font-bold uppercase tracking-widest text-[#F5C842]">
                Nous sommes à votre écoute
              </p>
              <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">
                Besoin d'un renseignement ?
              </h2>
              <p className="mt-3 text-sm leading-7 text-blue-100">
                Notre équipe est disponible pour vous orienter et vous
                accompagner dans vos démarches d'assurance.
              </p>
            </div>

            <div className="mt-7 flex shrink-0 flex-col gap-3 md:mt-0">
              <a
                href="https://wa.me/237650190190"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 rounded-xl bg-[#16A34A] px-5 py-3 font-bold text-white transition hover:bg-[#15803D]"
              >
                <MessageCircle size={20} />
                WhatsApp : 650 190 190
              </a>

              <a
                href="mailto:lescoralisassurances@gmail.com"
                className="flex items-center justify-center gap-3 rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Mail size={19} />
                Nous écrire par e-mail
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* PIED DE PAGE */}
      <footer className="bg-[#071A38] py-8 text-white">
        <div className="container flex flex-col justify-between gap-5 text-sm md:flex-row md:items-center">
          <div>
            <strong>ASSURANCES LES CORALIS</strong>
            <p className="mt-1 text-blue-100">
              Conseil & Accompagnement
            </p>
          </div>

          <div className="flex flex-col gap-3 text-blue-100 sm:flex-row sm:gap-6">
            <a
              href="https://wa.me/237650190190"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-white"
            >
              <MessageCircle size={16} />
              650 190 190
            </a>

            <a
              href="mailto:lescoralisassurances@gmail.com"
              className="flex items-center gap-2 hover:text-white"
            >
              <Mail size={16} />
              lescoralisassurances@gmail.com
            </a>
          </div>
        </div>

        <div className="container mt-7 border-t border-white/10 pt-5 text-xs text-blue-200">
          © {new Date().getFullYear()} ASSURANCES LES CORALIS — Tous droits
          réservés.
        </div>
      </footer>
    </main>
  );
}
