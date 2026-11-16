
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  ShieldCheck,
  Settings,
  Activity,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { LogoutButton } from "@/components/admin/logout-button";

type AdminRole = "owner" | "admin" | "manager" | "agent" | "viewer";

const navigation = [
  {
    label: "Tableau de bord",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
    active: true,
  },
  {
    label: "Demandes clients",
    href: "/admin/demandes",
    icon: ClipboardList,
    active: true,
  },
  {
    label: "Prospects",
    href: "#",
    icon: Users,
    active: false,
  },
  {
    label: "Produits d'assurance",
    href: "#",
    icon: ShieldCheck,
    active: false,
  },
  {
    label: "Collaborateurs",
    href: "#",
    icon: Users,
    active: false,
  },
  {
    label: "Paramètres",
    href: "#",
    icon: Settings,
    active: false,
  },
];

const technicalNavigation = {
  label: "Santé technique",
  href: "/admin/sante-technique",
  icon: Activity,
  active: true,
};

const pageTitles: Record<string, string> = {
  "/admin/dashboard": "Tableau de bord",
  "/admin/demandes": "Demandes clients",
  "/admin/sante-technique": "Santé technique",
};

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [role, setRole] = useState<AdminRole | null>(null);

  // Récupération du rôle depuis la session authentifiée.
  useEffect(() => {
    if (pathname === "/admin/connexion") return;

    let cancelled = false;

    async function loadSession() {
      try {
        const response = await fetch("/api/admin/session", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (!cancelled && data.authorized && data.role) {
          setRole(data.role as AdminRole);
        }
      } catch (error) {
        console.error("Impossible de récupérer le rôle administrateur :", error);
      }
    }

    loadSession();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // La connexion conserve son interface indépendante.
  if (pathname === "/admin/connexion") {
    return <>{children}</>;
  }

  const visibleNavigation =
    role === "owner"
      ? [...navigation, technicalNavigation]
      : navigation;

  const currentTitle =
    pageTitles[pathname] ||
    (pathname.startsWith("/admin/demandes/")
      ? "Détail de la demande"
      : "Administration");

  return (
    <div className="min-h-screen bg-[#f5f8fc] lg:flex">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#1A3566] text-white transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
          <div>
            <p className="text-lg font-extrabold tracking-wide">
              LES <span className="text-[#F5C842]">CORALIS</span>
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-blue-200">
              Administration
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-white/80 hover:bg-white/10 lg:hidden"
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pb-3 pt-7">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-200/70">
            Espace de gestion
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {visibleNavigation.map((item) => {
            const Icon = item.icon;

            const isCurrent =
              item.active &&
              (pathname === item.href ||
                (item.href === "/admin/demandes" &&
                  pathname.startsWith("/admin/demandes/")));

            if (!item.active) {
              return (
                <div
                  key={item.label}
                  className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-sm text-blue-100/45"
                  title="Module prochainement disponible"
                >
                  <Icon size={18} />
                  <span className="flex-1">{item.label}</span>
                  <span className="text-[9px] uppercase tracking-wide">
                    Bientôt
                  </span>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  isCurrent
                    ? "bg-white text-[#1A3566] shadow-sm"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span className="flex-1">{item.label}</span>
                {isCurrent && <ChevronRight size={16} />}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-5">
          <p className="text-xs font-semibold text-white/90">
            ASSURANCES LES CORALIS
          </p>
          <p className="mt-1 text-[10px] text-blue-200/70">
            Conseil & Accompagnement
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:ml-[270px]">
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-[#dce5f0] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8821A]">
                Administration
              </p>
              <h1 className="mt-1 text-lg font-bold text-[#1A3566] sm:text-xl">
                {currentTitle}
              </h1>
            </div>
          </div>

          <LogoutButton />
        </header>

        <main className="mx-auto w-full max-w-[1500px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}