
import Link from "next/link";
import Image from "next/image";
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
  Phone,
  Sparkles,
  Clock3,
  ChevronRight,
  Headphones,
} from "lucide-react";

const products = [
  {
    icon: CarFront,
    number: "01",
    title: "Assurance automobile",
    text: "Préparez votre demande et transmettez vos documents directement en ligne.",
    active: true,
    label: "Disponible en ligne",
  },
  {
    icon: HeartPulse,
    number: "02",
    title: "Assurance santé",
    text: "Des solutions de protection adaptées à vos besoins et à ceux de votre famille.",
    active: false,
    label: "Prochainement",
  },
  {
    icon: ShieldCheck,
    number: "03",
    title: "Risques divers",
    text: "Des solutions pour protéger vos biens et sécuriser vos activités.",
    active: false,
    label: "Prochainement",
  },
  {
    icon: Building2,
    number: "04",
    title: "Solutions entreprises",
    text: "Un accompagnement pensé pour les professionnels et les organisations.",
    active: false,
    label: "Prochainement",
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

const directPhones = [
  "699 94 97 19",
  "699 94 62 84",
  "691 97 04 45",
];

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-white">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="container flex min-h-[82px] items-center justify-between gap-5">
          <Link href="/" className="shrink-0" aria-label="Accueil Les Coralis">
            <Image
              src="/brand/coralis-logo-horizontal.png"
              alt="Assurances Les Coralis – Conseil & Accompagnement"
              width={410}
              height={130}
              priority
              className="h-auto w-[170px] md:w-[225px]"
            />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-bold text-slate-600 lg:flex">
            <Link href="/" className="text-[#1E4D8C]">
              Accueil
            </Link>
            <a href="#offres" className="transition hover:text-[#E8821A]">
              Nos solutions
            </a>
            <a href="#documents" className="transition hover:text-[#E8821A]">
              Documents requis
            </a>
            <a href="#contact" className="transition hover:text-[#E8821A]">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="https://wa.me/237650190190"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contacter Les Coralis sur WhatsApp"
              className="hidden items-center gap-2 text-sm font-extrabold text-[#142b50] transition hover:text-[#E8821A] sm:flex"
            >
              <MessageCircle size={19} className="text-green-600" />
              <span>650 190 190</span>
            </a>

            <Link
              href="/demande"
              className="primary !rounded-full !px-5 !py-3 text-xs sm:text-sm"
            >
              <span>Faire une demande</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="hero-flow relative isolate overflow-hidden text-white">
        {/* Décor lumineux */}
        <div className="pointer-events-none absolute -right-40 -top-40 h-[600px] w-[600px] rounded-full bg-[#3478C5]/25 blur-[100px] animate-glow" />
        <div className="pointer-events-none absolute -bottom-60 -left-32 h-[500px] w-[500px] rounded-full bg-[#E8821A]/15 blur-[110px]" />

        <div className="container relative grid gap-16 py-20 md:grid-cols-[1.08fr_.92fr] md:items-center md:py-28">
          {/* Texte principal */}
          <div className="animate-fade-up">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-100 backdrop-blur-md">
              <Sparkles size={15} className="text-[#F5C842]" />
              Votre protection, notre engagement
            </div>

            <h1 className="max-w-2xl text-[2.65rem] font-black leading-[1.08] tracking-[-0.045em] sm:text-5xl md:text-[4.25rem]">
              L'assurance,
              <br />
              <span className="text-white">autrement.</span>
              <br />
              <span className="text-gradient">Plus simple.</span>
              <span className="text-white"> Plus proche.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-blue-100/85 md:text-lg">
              Bien plus qu'une assurance, un accompagnement à chaque étape.
              Nous vous aidons à comprendre vos besoins, préparer vos dossiers
              et avancer en toute confiance.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/demande"
                className="primary group !rounded-full !px-7 !py-4"
              >
                Demander un devis
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <a
                href="#offres"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.07] px-7 py-4 text-sm font-bold text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/[0.13]"
              >
                Découvrir nos solutions
                <ChevronRight size={17} />
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs font-semibold text-blue-100/75">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#F5C842]" />
                Accompagnement personnalisé
              </span>
              <span className="flex items-center gap-2">
                <Clock3 size={16} className="text-[#F5C842]" />
                Démarches simplifiées
              </span>
            </div>
          </div>

          {/* Composition visuelle */}
          <div className="relative mx-auto w-full max-w-[510px] animate-slide-in delay-200">
            <div className="absolute inset-8 rounded-full bg-[#3478C5]/30 blur-[80px]" />

            <div className="relative overflow-hidden rounded-[32px] border border-white/15 bg-gradient-to-br from-white/[0.16] to-white/[0.04] p-5 shadow-[0_35px_100px_rgba(0,0,0,.28)] backdrop-blur-xl sm:p-7">
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-100/70">
                    Espace client
                  </p>
                  <p className="mt-1 text-lg font-extrabold">
                    Votre assurance, simplement.
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8821A] shadow-lg shadow-orange-950/20">
                  <ShieldCheck size={25} />
                </div>
              </div>

              <div className="relative my-7 overflow-hidden rounded-3xl bg-[#F5F8FC] p-5 text-[#142b50] sm:p-6">
                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#E8821A]/10 blur-2xl" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-widest text-[#E8821A]">
                      Parcours en ligne
                    </span>
                    <h2 className="mt-2 text-2xl font-black">
                      Assurance auto
                    </h2>
                    <p className="mt-2 max-w-[240px] text-sm leading-6 text-slate-500">
                      Préparez votre dossier depuis votre téléphone ou votre
                      ordinateur.
                    </p>
                  </div>
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#1E4D8C] text-white shadow-lg shadow-blue-900/20">
                    <CarFront size={34} />
                  </div>
                </div>

                <div className="relative mt-7 space-y-3">
                  {[
                    "Informations du véhicule",
                    "Vos coordonnées",
                    "Transmission des documents",
                  ].map((step, index) => (
                    <div
                      key={step}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-50 text-xs font-black text-[#E8821A]">
                        0{index + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-700">
                        {step}
                      </span>
                      <CheckCircle2
                        size={17}
                        className="ml-auto text-green-600"
                      />
                    </div>
                  ))}
                </div>

                <Link
                  href="/demande"
                  className="primary mt-5 flex w-full !rounded-xl !py-3.5"
                >
                  Commencer ma demande
                  <ArrowRight size={17} />
                </Link>
              </div>

              <div className="flex items-center gap-3 px-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#F5C842]">
                  <Headphones size={21} />
                </div>
                <div>
                  <p className="text-sm font-bold">Besoin d'aide ?</p>
                  <p className="mt-0.5 text-xs text-blue-100/70">
                    Notre équipe reste à votre écoute.
                  </p>
                </div>
                <a
                  href="https://wa.me/237650190190"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto rounded-full border border-white/20 px-3 py-2 text-xs font-bold transition hover:bg-white/10"
                >
                  Nous contacter
                </a>
              </div>
            </div>

            {/* Étiquette flottante */}
            <div className="absolute -left-5 top-24 hidden animate-float rounded-2xl border border-white/70 bg-white p-4 text-[#142b50] shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#E8821A]">
                  <FileText size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400">
                    Votre dossier
                  </p>
                  <p className="text-sm font-extrabold">En quelques étapes</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transition visuelle */}
        <div className="pointer-events-none absolute bottom-0 left-0 h-16 w-full bg-gradient-to-t from-white/10 to-transparent" />
      </section>

      {/* BANDEAU DE RÉASSURANCE */}
      <section className="relative z-10 -mt-1 bg-white">
        <div className="container grid gap-4 py-8 sm:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Un accompagnement humain",
              text: "Des interlocuteurs à votre écoute.",
            },
            {
              icon: FileText,
              title: "Des démarches simplifiées",
              text: "Transmettez vos informations en ligne.",
            },
            {
              icon: Headphones,
              title: "Une équipe disponible",
              text: "Nous vous guidons à chaque étape.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_28px_rgba(20,43,80,.045)] transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4D8C]">
                <Icon size={23} />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#142b50]">
                  {title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DOCUMENTS */}
      <section
        id="documents"
        className="relative overflow-hidden bg-[#F4F7FB] py-20 md:py-28"
      >
        <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-[#3478C5]/10 blur-[100px]" />

        <div className="container relative grid gap-14 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div className="animate-fade-up">
            <span className="eyebrow">Préparez votre dossier</span>
            <h2 className="mt-5 text-3xl font-black leading-tight tracking-tight text-[#142b50] md:text-5xl">
              Tout commence par une bonne préparation.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-8 text-slate-600">
              Pour faciliter le traitement de votre demande automobile,
              rassemblez les informations et documents suivants.
            </p>

            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E4D8C]">
                <FileText size={22} />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#142b50]">
                  Pas encore tous les documents ?
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Vous pouvez commencer avec les éléments disponibles.
                </p>
              </div>
            </div>

            <Link
              href="/demande"
              className="primary mt-7 inline-flex !rounded-full !px-7 !py-4"
            >
              Préparer mon dossier
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="relative animate-slide-in">
            <div className="absolute -inset-4 rounded-[34px] bg-gradient-to-br from-[#E8821A]/15 to-[#3478C5]/15 blur-2xl" />

            <div className="premium-card relative !rounded-[28px] !p-6 sm:!p-9">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#142b50] text-white shadow-lg">
                    <CarFront size={29} />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-[#E8821A]">
                      Assurance automobile
                    </p>
                    <h3 className="mt-1 text-xl font-black text-[#142b50]">
                      Votre checklist
                    </h3>
                  </div>
                </div>
                <span className="hidden rounded-full bg-green-50 px-3 py-2 text-xs font-bold text-green-700 sm:inline-flex">
                  08 éléments
                </span>
              </div>

              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {documents.map((document, index) => (
                  <li key={document} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#E8821A]">
                      <CheckCircle2 size={17} />
                    </span>
                    <span className="text-sm leading-6 text-slate-700">
                      <strong className="mr-1 text-xs text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </strong>
                      {document}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 rounded-2xl bg-[#F3F7FC] p-5">
                <p className="text-sm font-extrabold text-[#1E4D8C]">
                  Un accompagnement à chaque étape.
                </p>
                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Les informations requises peuvent varier selon votre
                  situation et les caractéristiques de votre dossier.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SOLUTIONS */}
      <section id="offres" className="container py-20 md:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow">Nos solutions</span>
            <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-[#142b50] md:text-5xl">
              Une protection pensée autour de vos besoins.
            </h2>
            <p className="mt-5 max-w-xl leading-7 text-slate-500">
              Des solutions pour accompagner les particuliers, les familles
              et les entreprises dans leurs besoins d'assurance.
            </p>
          </div>
          <span className="text-sm font-bold text-slate-400">
            NOS DOMAINES D'INTERVENTION
          </span>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map(({ icon: Icon, number, title, text, active, label }) => (
            <article
              key={title}
              className={`group relative overflow-hidden rounded-[24px] border p-6 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_24px_55px_rgba(20,43,80,.12)] ${
                active
                  ? "border-[#1E4D8C]/20 bg-[#142b50] text-white"
                  : "border-slate-200 bg-white text-[#142b50]"
              }`}
            >
              <span
                className={`absolute right-5 top-5 text-xs font-black ${
                  active ? "text-white/35" : "text-slate-300"
                }`}
              >
                {number}
              </span>

              <div
                className={`flex h-14 w-14 items-center justify-center rounded-2xl transition duration-500 group-hover:rotate-[-6deg] group-hover:scale-110 ${
                  active
                    ? "bg-[#E8821A] text-white shadow-lg shadow-orange-950/20"
                    : "bg-blue-50 text-[#1E4D8C]"
                }`}
              >
                <Icon size={27} />
              </div>

              <h3 className="mt-7 text-lg font-black">{title}</h3>
              <p
                className={`mt-3 min-h-[72px] text-sm leading-6 ${
                  active ? "text-blue-100/75" : "text-slate-500"
                }`}
              >
                {text}
              </p>

              <div className="mt-6 flex items-center justify-between border-t border-current/10 pt-5">
                <span
                  className={`text-[10px] font-black uppercase tracking-wider ${
                    active ? "text-[#F5C842]" : "text-slate-400"
                  }`}
                >
                  {label}
                </span>

                {active && (
                  <Link
                    href="/demande"
                    aria-label="Faire une demande d'assurance automobile"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#142b50] transition group-hover:bg-[#E8821A] group-hover:text-white"
                  >
                    <ArrowRight size={17} />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section
        id="contact"
        className="relative overflow-hidden bg-[#10294D] py-16 text-white md:py-20"
      >
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-[#3478C5]/25 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[#E8821A]/15 blur-[100px]" />

        <div className="container relative">
          <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-[#F5C842]">
                <Sparkles size={15} />
                Nous sommes à votre écoute
              </span>

              <h2 className="mt-5 text-3xl font-black leading-tight md:text-5xl">
                Une question ?
                <br />
                <span className="text-blue-200">Parlons-en.</span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-blue-100/80 md:text-base">
                Besoin d'un renseignement ou d'un accompagnement pour votre
                dossier ? Notre équipe est disponible pour vous orienter.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:min-w-[270px]">
              <a
                href="https://wa.me/237650190190"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 rounded-full bg-[#16A34A] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-green-950/20 transition hover:-translate-y-1 hover:bg-[#15803D]"
              >
                <MessageCircle size={20} />
                WhatsApp : 650 190 190
              </a>

              <a
                href="mailto:lescoralisassurances@gmail.com"
                className="flex items-center justify-center gap-3 rounded-full border border-white/25 bg-white/[0.06] px-6 py-4 text-sm font-bold text-white transition hover:bg-white/[0.13]"
              >
                <Mail size={19} />
                Nous écrire par e-mail
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#091B35] text-white">
        <div className="container grid gap-10 py-12 md:grid-cols-[1.2fr_.8fr_1fr]">
          <div>
            <Image
              src="/brand/coralis-logo-horizontal.png"
              alt="Assurances Les Coralis"
              width={410}
              height={130}
              className="h-auto w-[185px] object-contain"
            />
            <p className="mt-5 max-w-xs text-sm leading-7 text-blue-100/65">
              ASSURANCES LES CORALIS
              <br />
              Conseil & Accompagnement.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-extrabold">Navigation</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-blue-100/70">
              <Link href="/" className="transition hover:text-white">
                Accueil
              </Link>
              <a href="#offres" className="transition hover:text-white">
                Nos solutions
              </a>
              <a href="#documents" className="transition hover:text-white">
                Documents requis
              </a>
              <Link href="/demande" className="transition hover:text-white">
                Faire une demande
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-extrabold">Nous contacter</h3>
            <div className="mt-5 flex flex-col gap-4 text-sm text-blue-100/70">
              <a
                href="https://wa.me/237650190190"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 transition hover:text-white"
              >
                <MessageCircle size={17} />
                WhatsApp : 650 190 190
              </a>

              <a
                href="mailto:lescoralisassurances@gmail.com"
                className="flex items-center gap-3 transition hover:text-white"
              >
                <Mail size={17} />
                lescoralisassurances@gmail.com
              </a>

              <a
                href="https://maps.app.goo.gl/Xgdh3mBm7vdoUzfB7"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 transition hover:text-white"
              >
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#F5C842]" />
                <span>
                  <strong className="block text-white">Notre localisation</strong>
                  Bonamoussadi – Immeubles Jumeaux,
                  Pharmacie Kotto & Canal+, Douala
                </span>
              </a>

              <div className="flex items-center gap-3">
                <Building2 size={17} className="shrink-0 text-[#F5C842]" />
                <span>
                  <strong className="text-white">Boîte postale :</strong> BP 8907
                </span>
              </div>

              {directPhones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:+237${phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-3 transition hover:text-white"
                >
                  <Phone size={16} />
                  {phone}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="container flex flex-col justify-between gap-3 py-5 text-xs text-blue-100/50 sm:flex-row">
            <p>
              © {new Date().getFullYear()} ASSURANCES LES CORALIS — Tous droits
              réservés.
            </p>
            <p>Conseil & Accompagnement</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
