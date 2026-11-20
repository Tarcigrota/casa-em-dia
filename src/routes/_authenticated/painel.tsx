import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Bell, CalendarDays, CalendarRange, Clock, Wallet } from "lucide-react";
import { usePagamentosAbertosAte, useAtividades, usePerfil, useTarefas } from "@/lib/dados";
import { brl, fmt, hojeISO, NIVEL_ROTULO, nivelLembrete, somaDias, type Nivel } from "@/lib/datas";
import { CATEGORIAS, tituloAtividade, type Categoria } from "@/lib/atividades";
import type { Tema } from "@/lib/temas";
import { ArteTema } from "@/components/app/ThemeArt";
import { Cartao } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({ meta: [{ title: "Painel — Casa em Dia" }, { name: "description", content: "Resumo do dia da casa." }] }),
  component: Painel,
});

const NIVEL_CLASSE: Record<Nivel, string> = {
  vencido: "bg-destructive/15 border-destructive",
  hoje: "bg-warning/25 border-warning",
  tres_dias: "bg-secondary border-secondary-foreground/30",
};

function Painel() {
  const hoje = hojeISO();
  const { data: perfil } = usePerfil();
  const tema = (perfil?.tema ?? "pomar") as Tema;
  const { data: pags = [] } = usePagamentosAbertosAte(somaDias(hoje, 7));
  const { data: ativs = [] } = useAtividades(hoje, somaDias(hoje, 3));
  const { data: tarefas = [] } = useTarefas(hoje, hoje);

  const vencidos = pags.filter((p) => p.vencimento < hoje);
  const proximos = pags.filter((p) => p.vencimento >= hoje);
  const ativHoje = ativs.filter((a) => a.data === hoje);

  const lembretes = [
    ...pags.map((p) => ({ id: p.id, titulo: `${p.nome} · ${brl(Number(p.valor))}`, data: p.vencimento, nivel: nivelLembrete(p.vencimento, hoje) })),
    ...ativs.map((a) => ({ id: a.id, titulo: tituloAtividade(a), data: a.data, nivel: nivelLembrete(a.data, hoje) })),
  ].filter((l): l is typeof l & { nivel: Nivel } => !!l.nivel);
  const ordem: Nivel[] = ["vencido", "hoje", "tres_dias"];

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-3xl bg-hero p-5 text-hero-foreground shadow-soft">
        <p className="text-sm font-semibold opacity-90">{fmt(hoje, "EEEE, d 'de' MMMM")}</p>
        <h1 className="text-2xl font-bold">Olá, {perfil?.nome ?? ""}!</h1>
        <p className="mt-1 text-sm opacity-90">{ativHoje.length} atividade(s) e {tarefas.filter((t) => !t.concluida).length} tarefa(s) hoje</p>
        <ArteTema tema={tema} className="mt-2 h-28" />
      </div>

      {vencidos.length > 0 && (
        <Link to="/pagamentos" className="flex items-center gap-3 rounded-3xl border-2 border-destructive bg-destructive/10 p-4">
          <AlertTriangle className="h-8 w-8 shrink-0 text-destructive" />
          <div>
            <p className="font-bold text-destructive">{vencidos.length} pagamento(s) vencido(s)</p>
            <p className="text-sm">Total {brl(vencidos.reduce((s, p) => s + Number(p.valor), 0))}</p>
          </div>
        </Link>
      )}

      <div className="grid grid-cols-3 gap-3">
        {[
          { to: "/pagamentos", label: "Pagamentos", icone: Wallet },
          { to: "/semana", label: "Semana", icone: CalendarRange },
          { to: "/atividades", label: "Atividades", icone: CalendarDays },
        ].map((a) => (
          <Link key={a.to} to={a.to} className="flex flex-col items-center gap-2 rounded-3xl border border-border bg-card p-4 font-bold shadow-soft">
            <span className="rounded-2xl bg-secondary p-3 text-secondary-foreground"><a.icone className="h-6 w-6" /></span>
            <span className="text-sm">{a.label}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Cartao>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><Bell className="h-5 w-5 text-primary" /> Lembretes</h2>
          {lembretes.length === 0 && <p className="text-muted-foreground">Nada para lembrar. Tudo em dia! 🎉</p>}
          <div className="space-y-3">
            {ordem.map((n) => {
              const itens = lembretes.filter((l) => l.nivel === n);
              if (!itens.length) return null;
              return (
                <div key={n}>
                  <p className="mb-1 text-xs font-extrabold uppercase tracking-wide text-muted-foreground">{NIVEL_ROTULO[n]}</p>
                  {itens.map((l) => (
                    <div key={l.id} className={cn("mb-1.5 flex justify-between rounded-xl border-l-4 px-3 py-2 text-sm", NIVEL_CLASSE[n])}>
                      <span className="font-semibold">{l.titulo}</span>
                      <span>{fmt(l.data)}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </Cartao>

        <Cartao>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><CalendarDays className="h-5 w-5 text-primary" /> Atividades de hoje</h2>
          {ativHoje.length === 0 && <p className="text-muted-foreground">Nenhuma atividade hoje.</p>}
          {ativHoje.map((a) => {
            const c = CATEGORIAS[a.categoria as Categoria];
            return (
              <div key={a.id} className="mb-2 flex items-center gap-3 rounded-xl bg-muted p-3">
                <span className={cn("rounded-xl p-2 text-primary-foreground", c.cor)}><c.icone className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <p className="truncate font-bold">{tituloAtividade(a)}</p>
                  <p className="text-xs text-muted-foreground">{a.horario?.slice(0, 5) ?? "Dia todo"}{a.local ? ` · ${a.local}` : ""}</p>
                </div>
              </div>
            );
          })}
        </Cartao>

        <Cartao className="md:col-span-2">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><Clock className="h-5 w-5 text-primary" /> Pagamentos dos próximos 7 dias</h2>
          {proximos.length === 0 && <p className="text-muted-foreground">Nenhum pagamento nos próximos dias.</p>}
          {proximos.map((p) => (
            <div key={p.id} className="flex justify-between border-b border-border py-2 last:border-0">
              <span className="font-semibold">{p.nome}</span>
              <span className="text-sm">{fmt(p.vencimento)} · <b>{brl(Number(p.valor))}</b></span>
            </div>
          ))}
        </Cartao>
      </div>
    </div>
  );
}
