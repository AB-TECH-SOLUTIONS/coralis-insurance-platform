import Link from "next/link";
import { ShieldCheck, CarFront, HeartPulse, Building2, ArrowRight, Phone } from "lucide-react";

const products = [
  { icon: CarFront, title: "Assurance automobile", text: "Préparez votre demande et transmettez vos documents en quelques étapes.", active: true },
  { icon: HeartPulse, title: "Assurance santé", text: "Une offre adaptée à vos besoins et à ceux de votre famille.", active: false },
  { icon: ShieldCheck, title: "Risques divers", text: "Des solutions de protection pour vos biens et vos activités.", active: false },
  { icon: Building2, title: "Solutions entreprises", text: "Un accompagnement pour les professionnels et les organisations.", active: false },
];

export default function HomePage() {
  return <main>
    <header className="border-b border-slate-100 bg-white">
      <div className="container flex items-center justify-between py-5">
        <Link href="/" className="flex items-center gap-3">
          <span className="brand-mark" />
          <span><strong className="block text-lg leading-tight tracking-tight">ASSURANCES LES CORALIS</strong><small className="text-slate-500">Conseil & Accompagnement</small></span>
        </Link>
        <a className="hidden items-center gap-2 text-sm font-semibold md:flex" href="tel:+237650190190"><Phone size={16}/> 650 190 190</a>
        <Link href="/demande" className="primary text-sm">Faire une demande <ArrowRight className="ml-2 inline" size={16}/></Link>
      </div>
    </header>

    <section className="bg-[linear-gradient(120deg,#f3f8ff_0%,#fff_58%,#fff6e9_100%)]">
      <div className="container grid gap-10 py-16 md:grid-cols-[1.2fr_.8fr] md:items-center md:py-24">
        <div>
          <span className="mb-5 inline-flex rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#1E4D8C]">Votre protection, notre engagement</span>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">L'assurance, avec un accompagnement <span className="text-[#E8821A]">plus simple.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Une équipe à vos côtés pour comprendre vos besoins, préparer vos dossiers et vous accompagner à chaque étape.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/demande" className="primary">Demander un devis <ArrowRight className="ml-2 inline" size={17}/></Link><a href="#offres" className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold">Découvrir nos solutions</a></div>
          <p className="mt-5 text-sm text-slate-500">Un premier échange, sans création de compte.</p>
        </div>
        <div className="panel relative overflow-hidden bg-white p-7 md:p-9">
          <div className="absolute right-0 top-0 h-2 w-32 bg-[#E8821A]"/>
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#1E4D8C]"><ShieldCheck size={30}/></div>
          <h2 className="text-2xl font-bold">Un dossier bien préparé, c'est un accompagnement plus efficace.</h2>
          <ul className="mt-6 space-y-4 text-sm text-slate-600">
            {["Transmettez vos informations en ligne", "Ajoutez les documents dont vous disposez", "Notre équipe prend le relais et vous recontacte"].map(x=><li key={x} className="flex gap-3"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#E8821A]"/>{x}</li>)}
          </ul>
        </div>
      </div>
    </section>

    <section id="offres" className="container py-16">
      <div className="max-w-xl"><p className="text-sm font-bold uppercase tracking-widest text-[#E8821A]">Nos solutions</p><h2 className="mt-2 text-3xl font-extrabold">Une protection pensée autour de vos besoins.</h2><p className="mt-3 text-slate-600">L'automobile est notre premier parcours en ligne. D'autres solutions viendront enrichir cet espace.</p></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map(({icon: Icon,title,text,active})=><article key={title} className="panel p-5"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1E4D8C]"><Icon/></div><h3 className="mt-4 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p><p className="mt-4 text-xs font-bold" style={{color:active?"#E8821A":"#94a3b8"}}>{active?"DEMANDES OUVERTES":"PROCHAINEMENT"}</p></article>)}
      </div>
    </section>
    <footer className="bg-[#0A2146] py-8 text-white"><div className="container flex flex-col justify-between gap-3 text-sm md:flex-row"><div><strong>ASSURANCES LES CORALIS</strong><p className="mt-1 text-blue-100">Conseil & Accompagnement</p></div><div className="text-blue-100">Service Client / WhatsApp : <strong className="text-white">650 190 190</strong></div></div></footer>
  </main>;
}