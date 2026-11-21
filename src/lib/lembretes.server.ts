import { nivelLembrete, somaDias, type Nivel } from "./datas";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

function hojeBrasil() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

async function enviarEmail(to: string, subject: string, html: string) {
  const resendKey = process.env["RESEND_API_KEY"];
  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (!resendKey) throw new Error("E-mail não conectado (RESEND_API_KEY ausente)");
  const from = process.env["RESEND_FROM"] ?? "Casa em Dia <onboarding@resend.dev>";
  const res = lovableKey
    ? await fetch(`${GATEWAY_URL}/emails`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": resendKey },
        body: JSON.stringify({ from, to: [to], subject, html }),
      })
    : await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({ from, to: [to], subject, html }),
      });
  if (!res.ok) throw new Error(`Resend [${res.status}]: ${await res.text()}`);
}

const ROTULO: Record<Nivel, string> = { tres_dias: "Em 3 dias", hoje: "Hoje", vencido: "Vencido" };

export async function processarLembretes() {
  if (!process.env["RESEND_API_KEY"]) return { ok: false, motivo: "E-mail não conectado" };
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const hoje = hojeBrasil();
  const em3 = somaDias(hoje, 3);

  const { data: perfis } = await db.from("profiles").select("id, email, nome");
  const { data: prefs } = await db.from("preferencias_aviso").select("*");
  const { data: pags } = await db.from("pagamentos").select("*").neq("status", "pago").lte("vencimento", em3);
  const { data: ativs } = await db.from("atividades").select("*").in("data", [hoje, em3]);

  const resultado: { usuario: string; enviados: number; erro?: string }[] = [];
  for (const p of perfis ?? []) {
    const pref = prefs?.find((x) => x.user_id === p.id);
    if (!p.email || (pref && !pref.email_ativo)) continue;
    const permitido = (n: Nivel) => !pref || (n === "tres_dias" ? pref.tres_dias : n === "hoje" ? pref.no_dia : pref.vencido);
    const itens: { tipo: "pagamento" | "atividade"; id: string; nivel: Nivel; data: string; texto: string }[] = [];

    if (!pref || pref.pagamentos)
      for (const x of pags ?? []) {
        if (x.user_id !== p.id && !x.compartilhado) continue;
        const n = nivelLembrete(x.vencimento, hoje);
        // "tres_dias" só exatamente 3 dias antes, para não repetir
        if (!n || (n === "tres_dias" && x.vencimento !== em3) || !permitido(n)) continue;
        itens.push({ tipo: "pagamento", id: x.id, nivel: n, data: x.vencimento, texto: `💸 ${x.nome} — R$ ${Number(x.valor).toFixed(2).replace(".", ",")} (venc. ${x.vencimento.split("-").reverse().join("/")})` });
      }
    if (!pref || pref.atividades)
      for (const x of ativs ?? []) {
        if (x.user_id !== p.id && !x.compartilhado) continue;
        const n: Nivel = x.data === hoje ? "hoje" : "tres_dias";
        if (!permitido(n)) continue;
        const nome = x.opcao === "Outros" && x.outro ? x.outro : x.opcao;
        itens.push({ tipo: "atividade", id: x.id, nivel: n, data: x.data, texto: `🎉 ${nome}${x.horario ? ` às ${x.horario.slice(0, 5)}` : ""}${x.local ? ` — ${x.local}` : ""}` });
      }

    // Registra cada aviso uma única vez (chave única usuário+item+nível+data)
    const novos: typeof itens = [];
    for (const it of itens) {
      await db.from("lembretes").upsert(
        { user_id: p.id, tipo: it.tipo, item_id: it.id, nivel: it.nivel, data_ref: it.data },
        { onConflict: "user_id,item_id,nivel,data_ref", ignoreDuplicates: true },
      );
      const { data: row } = await db.from("lembretes").select("status").eq("user_id", p.id).eq("item_id", it.id).eq("nivel", it.nivel).eq("data_ref", it.data).single();
      if (row && row.status !== "enviado") novos.push(it);
    }
    if (!novos.length) continue;

    const html = `<div style="font-family:Arial,sans-serif;max-width:520px"><h2 style="color:#E8742A">Casa em Dia</h2><p>Olá, ${p.nome ?? ""}! Seus lembretes:</p>${(["vencido", "hoje", "tres_dias"] as Nivel[])
      .map((n) => {
        const l = novos.filter((i) => i.nivel === n);
        return l.length ? `<h3>${ROTULO[n]}</h3><ul>${l.map((i) => `<li>${i.texto.replace(/</g, "&lt;")}</li>`).join("")}</ul>` : "";
      })
      .join("")}</div>`;
    try {
      await enviarEmail(p.email, `Casa em Dia: ${novos.length} lembrete(s)`, html);
      for (const it of novos)
        await db.from("lembretes").update({ status: "enviado", enviado_em: new Date().toISOString(), erro: null }).eq("user_id", p.id).eq("item_id", it.id).eq("nivel", it.nivel).eq("data_ref", it.data);
      resultado.push({ usuario: p.email, enviados: novos.length });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      for (const it of novos)
        await db.from("lembretes").update({ status: "erro", erro: msg.slice(0, 500) }).eq("user_id", p.id).eq("item_id", it.id).eq("nivel", it.nivel).eq("data_ref", it.data);
      resultado.push({ usuario: p.email, enviados: 0, erro: msg });
    }
  }
  return { ok: true, hoje, resultado };
}
