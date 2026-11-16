
import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Assurances Les Coralis | Conseil & Accompagnement",
  description:
    "Découvrez les solutions d'assurance Les Coralis. Demandez votre devis et effectuez vos démarches simplement en ligne.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={nunitoSans.variable}>{children}</body>
    </html>
  );
}
