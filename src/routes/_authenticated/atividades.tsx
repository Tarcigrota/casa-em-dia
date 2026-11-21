import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, startOfMonth, startOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAtividades, type Atividade } from "@/lib/dados";
import { fmt, hojeISO, iso } from "@/lib/datas";
import { CATEGORIAS, tituloAtividade, type Categoria } from "@/lib/atividades";
import { Cartao, Titulo } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/atividades")({
  head: () => ({ meta: [{ title: "Atividades — Casa em Dia" }, { name: "description", content: "Calendário mensal de atividades." }] }),
  component: Atividades,
});

const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

function Atividades() {
  const qc = useQueryClient();
  const [mes, setMes] = useState(() => startOfMonth(new Date()));
  const [form, setForm] = useState<Partial<Atividade> | null>(null);
  const [diaSel, setDiaSel] = useState<string | null>(null);
  const de = iso(startOfMonth(mes));
  const { data: ativs = [] } = useAtividades(de, iso(endOfMonth(mes)));
  const dias = eachDayOfInterval({ start: startOfWeek(mes, { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(mes), { weekStartsOn: 1 }) });
  const hoje = hojeISO();
  const recarregar = () => qc.invalidateQueries({ queryKey: ["atividades"] });
  const novo = (data: string) => setForm({ data, categoria: "cultural", opcao: "Cinema", compartilhado: true });

  async function salvar() {
    if (!form?.data || !form.categoria || !form.opcao) return;
    if (form.opcao === "Outros" && !form.outro) return void toast.error("Descreva a atividade em \"Outros\".");
    const dados = {
      categoria: form.categoria, opcao: form.opcao, outro: form.opcao === "Outros" ? form.outro ?? null : null, data: form.data,
      horario: form.horario || null, local: form.local || null, observacao: form.observacao || null, compartilhado: form.compartilhado ?? false,
    };
    const { error } = form.id ? await supabase.from("atividades").update(dados).eq("id", form.id) : await supabase.from("atividades").insert(dados);
    if (error) return void toast.error("Erro ao salvar.");
    setForm(null);
    recarregar();
  }
  async function excluir() {
    if (form?.id) await supabase.from("atividades").delete().eq("id", form.id);
    setForm(null);
    recarregar();
  }

  return (
    <div>
      <Titulo acao={<Button size="lg" className="rounded-full" onClick={() => novo(hoje)}><Plus /> Agendar</Button>}>Atividades</Titulo>
      <div className="mb-3 flex items-center justify-between rounded-3xl bg-card p-2 shadow-soft">
        <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => setMes(addMonths(mes, -1))} aria-label="Mês anterior"><ChevronLeft /></Button>
        <b className="capitalize">{fmt(de, "MMMM yyyy")}</b>
        <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => setMes(addMonths(mes, 1))} aria-label="Próximo mês"><ChevronRight /></Button>
      </div>
      <div className="mb-3 flex flex-wrap gap-2 text-xs font-bold">
        {(Object.keys(CATEGORIAS) as Categoria[]).map((k) => {
          const c = CATEGORIAS[k];
          return <span key={k} className="flex items-center gap-1"><span className={cn("rounded-md p-1 text-primary-foreground", c.cor)}><c.icone className="h-3.5 w-3.5" /></span>{c.nome}</span>;
        })}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {DIAS.map((d) => <div key={d} className="text-center text-xs font-bold text-muted-foreground">{d}</div>)}
        {dias.map((d) => {
          const id = iso(d);
          const doDia = ativs.filter((a) => a.data === id);
          return (
            <button key={id} onClick={() => (doDia.length ? setDiaSel(diaSel === id ? null : id) : novo(id))} className={cn("min-h-16 rounded-xl border border-border bg-card p-1 text-left", d.getMonth() !== mes.getMonth() && "opacity-40", id === hoje && "border-2 border-primary", diaSel === id && "ring-2 ring-primary")}>
              <span className="text-xs font-bold">{d.getDate()}</span>
              <div className="mt-1 flex flex-wrap gap-0.5">
                {doDia.map((a) => {
                  const c = CATEGORIAS[a.categoria as Categoria];
                  return <span key={a.id} className={cn("rounded p-0.5 text-primary-foreground", c.cor)}><c.icone className="h-3 w-3" /></span>;
                })}
              </div>
            </button>
          );
        })}
      </div>

      <Cartao className="mt-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="font-bold">{diaSel ? `Dia ${fmt(diaSel)}` : "Neste mês"}</h2>
          {diaSel && (
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setDiaSel(null)}>Ver mês</Button>
              <Button size="sm" onClick={() => novo(diaSel)}><Plus /> Neste dia</Button>
            </div>
          )}
        </div>
        {ativs.length === 0 && <p className="text-muted-foreground">Nenhuma atividade agendada.</p>}
        {ativs.filter((a) => !diaSel || a.data === diaSel).map((a) => {
          const c = CATEGORIAS[a.categoria as Categoria];
          return (
            <button key={a.id} onClick={() => setForm(a)} className="mb-2 flex w-full items-center gap-3 rounded-xl bg-muted p-3 text-left">
              <span className={cn("rounded-xl p-2 text-primary-foreground", c.cor)}><c.icone className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1">
                <b className="block truncate">{tituloAtividade(a)}</b>
                <span className="text-xs text-muted-foreground">{fmt(a.data)} · {a.horario?.slice(0, 5) ?? "Dia todo"}{a.local ? ` · ${a.local}` : ""}</span>
              </span>
              {a.compartilhado && <Users className="h-4 w-4 text-muted-foreground" aria-label="Compartilhada" />}
            </button>
          );
        })}
      </Cartao>

      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{form?.id ? "Editar atividade" : "Nova atividade"}</DialogTitle></DialogHeader>
          {form && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(CATEGORIAS) as Categoria[]).map((k) => {
                  const c = CATEGORIAS[k];
                  const ativo = form.categoria === k;
                  return (
                    <button key={k} onClick={() => setForm({ ...form, categoria: k, opcao: c.opcoes[0] ?? "Outros" })} className={cn("flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-xs font-bold", ativo ? "border-primary bg-primary/10" : "border-border")}>
                      <span className={cn("rounded-xl p-2 text-primary-foreground", c.cor)}><c.icone className="h-5 w-5" /></span>{c.nome}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-col gap-1.5">
                {CATEGORIAS[(form.categoria ?? "cultural") as Categoria].opcoes.map((o) => (
                  <button key={o} onClick={() => setForm({ ...form, opcao: o })} className={cn("rounded-xl border-2 p-3 text-left text-sm font-semibold", form.opcao === o ? "border-primary bg-primary/10" : "border-border")}>{o}</button>
                ))}
              </div>
              {form.opcao === "Outros" && <div><Label>Qual atividade?</Label><Input className="h-12" value={form.outro ?? ""} onChange={(e) => setForm({ ...form, outro: e.target.value })} /></div>}
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Data</Label><Input className="h-12" type="date" value={form.data ?? ""} onChange={(e) => setForm({ ...form, data: e.target.value })} /></div>
                <div><Label>Horário</Label><Input className="h-12" type="time" value={form.horario?.slice(0, 5) ?? ""} onChange={(e) => setForm({ ...form, horario: e.target.value })} /></div>
              </div>
              <div><Label>Local</Label><Input className="h-12" value={form.local ?? ""} onChange={(e) => setForm({ ...form, local: e.target.value })} /></div>
              <div><Label>Observação</Label><Textarea value={form.observacao ?? ""} onChange={(e) => setForm({ ...form, observacao: e.target.value })} /></div>
              <label className="flex items-center justify-between rounded-xl bg-muted p-3 font-semibold">Compartilhar com o outro usuário<Switch checked={form.compartilhado ?? false} onCheckedChange={(v) => setForm({ ...form, compartilhado: v })} /></label>
              <div className="flex gap-2">
                {form.id && <Button variant="destructive" size="lg" onClick={excluir}>Excluir</Button>}
                <Button size="lg" className="flex-1" onClick={salvar}>Salvar</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
