import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Assurances Les Coralis | Conseil & Accompagnement",
  description: "Votre demande d'assurance, simplement et en toute confiance.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}