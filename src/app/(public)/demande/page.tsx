import { RequestForm } from "@/components/forms/request-form";
import Link from "next/link";

export default function RequestPage() {
  return <main className="min-h-screen bg-[#f5f8fc] py-8">
    <div className="container max-w-2xl">
      <Link href="/" className="text-sm font-semibold text-[#1E4D8C]">← Retour au site</Link>
      <div className="mb-6 mt-6"><p className="text-xs font-bold uppercase tracking-widest text-[#E8821A]">Assurances Les Coralis</p><h1 className="mt-2 text-3xl font-extrabold">Votre demande automobile</h1><p className="mt-2 text-slate-600">Renseignez vos coordonnées, votre date et joignez les documents dont vous disposez.</p></div>
      <RequestForm/>
      <p className="mt-5 text-center text-xs text-slate-500">Vos documents sont transmis de manière sécurisée et accessibles uniquement aux personnes autorisées.</p>
    </div>
  </main>;
}