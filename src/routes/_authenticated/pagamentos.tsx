import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { addMonths, addYears, eachDayOfInterval, endOfMonth, endOfWeek, parseISO, startOfMonth, startOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { usePagamentos, type Pagamento } from "@/lib/dados";
import { brl, fmt, hojeISO, iso, statusEfetivo } from "@/lib/datas";
import { AreaArrastar, Arrastavel, Destino } from "@/components/app/dnd";
import { Cartao, selectClass, STATUS_CLASSE, Titulo } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/pagamentos")({
  head: () => ({ meta: [{ title: "Pagamentos — Casa em Dia" }, { name: "description", content: "Calendário de pagamentos da casa." }] }),
  component: Pagamentos,
});

const CATEGORIAS = ["Casa", "Contas", "Mercado", "Saúde", "Transporte", "Lazer", "Outros"];
const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
type Form = Partial<Pagamento>;

function Pagamentos() {
  const qc = useQueryClient();
  const [mes, setMes] = useState(() => startOfMonth(new Date()));
  const [form, setForm] = useState<Form | null>(null);
  const de = iso(startOfMonth(mes));
  const ate = iso(endOfMonth(mes));
  const { data: pags = [] } = usePagamentos(de, ate);
  const dias = eachDayOfInterval({ start: startOfWeek(mes, { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(mes), { weekStartsOn: 1 }) });
  const hoje = hojeISO();
  const total = pags.reduce((s, p) => s + Number(p.valor), 0);
  const pago = pags.filter((p) => p.status === "pago").reduce((s, p) => s + Number(p.valor), 0);
  const recarregar = () => qc.invalidateQueries({ queryKey: ["pagamentos"] });

  async function mover(id: string, data: string) {
    if (pags.find((p) => p.id === id)?.vencimento === data) return;
    const { error } = await supabase.from("pagamentos").update({ vencimento: data }).eq("id", id);
    if (error) return void toast.error("Não foi possível mover.");
    toast.success(`Vencimento movido para ${fmt(data)}`);
    recarregar();
  }

  async function salvar() {
    if (!form?.nome || !form.vencimento) return void toast.error("Preencha nome e vencimento.");
    if (form.valor !== undefined && (Number.isNaN(Number(form.valor)) || Number(form.valor) < 0)) return void toast.error("Valor inválido.");
    const dados = {
      nome: form.nome, valor: Number(form.valor ?? 0), vencimento: form.vencimento, categoria: form.categoria ?? "Casa",
      recorrencia: form.recorrencia ?? "unica", status: form.status ?? "pendente", observacao: form.observacao ?? null, compartilhado: form.compartilhado ?? false,
    };
    const { error } = form.id ? await supabase.from("pagamentos").update(dados).eq("id", form.id) : await supabase.from("pagamentos").insert(dados);
    if (error) return void toast.error("Erro ao salvar.");
    // Recorrente pago: cria o próximo automaticamente
    if (form.id && dados.status === "pago" && dados.recorrencia !== "unica") {
      const prox = iso(dados.recorrencia === "mensal" ? addMonths(parseISO(dados.vencimento), 1) : addYears(parseISO(dados.vencimento), 1));
      const { data: existe } = await supabase.from("pagamentos").select("id").eq("nome", dados.nome).eq("vencimento", prox).maybeSingle();
      if (!existe) await supabase.from("pagamentos").insert({ ...dados, vencimento: prox, status: "pendente" });
    }
    setForm(null);
    recarregar();
  }

  async function excluir() {
    if (!form?.id) return;
    await supabase.from("pagamentos").delete().eq("id", form.id);
    setForm(null);
    recarregar();
  }

  return (
    <div>
      <Titulo acao={<Button size="lg" className="rounded-full" onClick={() => setForm({ vencimento: hoje })}><Plus /> Novo</Button>}>Pagamentos</Titulo>
      <Cartao className="mb-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => setMes(addMonths(mes, -1))} aria-label="Mês anterior"><ChevronLeft /></Button>
          <h2 className="text-lg font-bold capitalize">{fmt(de, "MMMM yyyy")}</h2>
          <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => setMes(addMonths(mes, 1))} aria-label="Próximo mês"><ChevronRight /></Button>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-muted p-2"><p className="text-xs text-muted-foreground">Total do mês</p><p className="font-extrabold">{brl(total)}</p></div>
          <div className="rounded-2xl bg-success/15 p-2"><p className="text-xs text-muted-foreground">Pago</p><p className="font-extrabold">{brl(pago)}</p></div>
          <div className="rounded-2xl bg-warning/20 p-2"><p className="text-xs text-muted-foreground">Falta</p><p className="font-extrabold">{brl(total - pago)}</p></div>
        </div>
      </Cartao>

      <AreaArrastar onMover={mover}>
        <div className="grid grid-cols-7 gap-1">
          {DIAS.map((d) => <div key={d} className="text-center text-xs font-bold text-muted-foreground">{d}</div>)}
          {dias.map((d) => {
            const id = iso(d);
            const doDia = pags.filter((p) => p.vencimento === id);
            const foraDoMes = d.getMonth() !== mes.getMonth();
            return (
              <Destino key={id} id={id} className={cn("min-h-20 rounded-xl border border-border bg-card p-1 transition", foraDoMes && "opacity-40", id === hoje && "border-2 border-primary")}>
                <button className="w-full text-left text-xs font-bold" onClick={() => setForm({ vencimento: id })}>{d.getDate()}</button>
                {doDia.map((p) => (
                  <Arrastavel key={p.id} id={p.id}>
                    <button onClick={() => setForm(p)} className={cn("mt-0.5 w-full truncate rounded-md px-1 py-1 text-left text-[10px] font-bold leading-tight sm:text-xs", STATUS_CLASSE[statusEfetivo(p, hoje)])}>
                      {p.nome}
                    </button>
                  </Arrastavel>
                ))}
              </Destino>
            );
          })}
        </div>
      </AreaArrastar>
      <p className="mt-2 text-xs text-muted-foreground">Dica: segure e arraste um pagamento para outro dia para mudar o vencimento.</p>
      <div className="mt-2 flex gap-3 text-xs">
        {(["pendente", "pago", "atrasado"] as const).map((s) => <span key={s} className={cn("rounded px-2 py-1 capitalize", STATUS_CLASSE[s])}>{s}</span>)}
      </div>

      <Cartao className="mt-4">
        <h2 className="mb-2 font-bold">Lista do mês</h2>
        {pags.length === 0 && <p className="text-muted-foreground">Nenhum pagamento neste mês.</p>}
        {pags.map((p) => (
          <button key={p.id} onClick={() => setForm(p)} className={cn("mb-2 flex w-full items-center justify-between rounded-xl p-3 text-left", STATUS_CLASSE[statusEfetivo(p, hoje)])}>
            <span><b>{p.nome}</b><span className="block text-xs">{fmt(p.vencimento)} · {p.categoria} · {statusEfetivo(p, hoje)}</span></span>
            <b>{brl(Number(p.valor))}</b>
          </button>
        ))}
      </Cartao>

      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{form?.id ? "Editar pagamento" : "Novo pagamento"}</DialogTitle></DialogHeader>
          {form && (
            <div className="space-y-3">
              <div><Label>Nome</Label><Input className="h-12" value={form.nome ?? ""} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Valor (R$)</Label><Input className="h-12" type="number" inputMode="decimal" step="0.01" value={form.valor ?? ""} onChange={(e) => { const { valor: _v, ...resto } = form; setForm(e.target.value === "" ? resto : { ...form, valor: Number(e.target.value) }); }} /></div>
                <div><Label>Vencimento</Label><Input className="h-12" type="date" value={form.vencimento ?? ""} onChange={(e) => setForm({ ...form, vencimento: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Categoria</Label><select className={selectClass} value={form.categoria ?? "Casa"} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select></div>
                <div><Label>Recorrência</Label><select className={selectClass} value={form.recorrencia ?? "unica"} onChange={(e) => setForm({ ...form, recorrencia: e.target.value })}><option value="unica">Única</option><option value="mensal">Mensal</option><option value="anual">Anual</option></select></div>
              </div>
              <div><Label>Status</Label><select className={selectClass} value={form.status ?? "pendente"} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="pendente">Pendente</option><option value="pago">Pago</option><option value="atrasado">Atrasado</option></select></div>
              <div><Label>Observação</Label><Textarea value={form.observacao ?? ""} onChange={(e) => setForm({ ...form, observacao: e.target.value })} /></div>
              <label className="flex items-center justify-between rounded-xl bg-muted p-3 font-semibold">Compartilhar com o outro morador<Switch checked={form.compartilhado ?? false} onCheckedChange={(v) => setForm({ ...form, compartilhado: v })} /></label>
              <div className="flex gap-2 pt-2">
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
