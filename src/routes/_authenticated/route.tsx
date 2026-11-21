import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { CalendarDays, CalendarRange, Home, LogOut, Settings, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { usePerfil } from "@/lib/dados";
import type { Tema } from "@/lib/temas";
import { IconeTema } from "@/components/app/ThemeArt";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: Layout,
});

const MENU = [
  { to: "/painel", label: "Início", icone: Home },
  { to: "/pagamentos", label: "Pagamentos", icone: Wallet },
  { to: "/semana", label: "Semana", icone: CalendarRange },
  { to: "/atividades", label: "Atividades", icone: CalendarDays },
  { to: "/configuracoes", label: "Ajustes", icone: Settings },
] as const;

function Layout() {
  const { data: perfil } = usePerfil();
  const tema = (perfil?.tema ?? "pomar") as Tema;
  const qc = useQueryClient();
  const nav = useNavigate();

  useEffect(() => {
    document.documentElement.dataset["theme"] = tema;
  }, [tema]);

  async function sair() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    delete document.documentElement.dataset["theme"];
    nav({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground md:pb-8">
      <header className="sticky top-0 z-30 border-b border-border bg-nav/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4">
          <IconeTema tema={tema} className="h-6 w-6 text-primary" />
          <span className="font-display text-lg font-bold">Casa em Dia</span>
          <nav className="ml-6 hidden gap-1 md:flex">
            {MENU.map((m) => (
              <Link key={m.to} to={m.to} className="rounded-full px-3 py-1.5 text-sm font-semibold text-muted-foreground hover:bg-muted" activeProps={{ className: "bg-secondary text-secondary-foreground" }}>
                {m.label}
              </Link>
            ))}
          </nav>
          <Button variant="outline" size="sm" className="ml-auto h-10 rounded-full" onClick={sair}>
            <LogOut className="h-4 w-4" /> Sair
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-5">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-nav md:hidden">
        <div className="grid grid-cols-5">
          {MENU.map((m) => (
            <Link key={m.to} to={m.to} className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold text-muted-foreground" activeProps={{ className: "text-primary" }}>
              <m.icone className="h-6 w-6" />
              {m.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
