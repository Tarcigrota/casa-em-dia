# Casa em Dia

**Contas, tarefas e programas da casa num só lugar, para duas pessoas que dividem a rotina.**

> Projeto do [TEMPO+](https://tempomais.com.br) — Mais tempo para o que importa.

---

## O problema

Numa casa, as contas vencem em datas diferentes, as tarefas da semana ficam espalhadas em conversas e o passeio do fim de semana nunca sai do "vamos marcar".

Quem divide a casa acaba cobrando, lembrando e anotando tudo de cabeça.

## A solução

Um app de celular simples, feito para dois moradores:

- **Painel do dia** — o que vence hoje, o que vence nos próximos 7 dias e o que já atrasou, logo na abertura.
- **Pagamentos** — calendário mensal com valor, categoria, recorrência e status. Mudou a data? É só arrastar a conta para o novo dia.
- **Semana** — tarefas de segunda a domingo, com prioridade e horário. Dá para arrastar entre os dias e copiar a semana anterior.
- **Atividades** — programas culturais, passeios ao ar livre e momentos em casa, cada um com cor e ícone próprios.
- **Lembretes por e-mail** — aviso 3 dias antes, no dia e quando vence, sem precisar abrir o app. Cada aviso é enviado uma vez só.
- **Compartilhar ou não** — cada pessoa escolhe o que fica só para ela e o que a outra também vê.
- **Temas visuais** — cada morador escolhe o visual do app. Só as cores e as ilustrações mudam. As funções são as mesmas.

## O que muda na rotina

- Menos conta esquecida e menos multa por atraso.
- Menos mensagem de "você lembrou de pagar?".
- A semana e os programas combinados num lugar que os dois enxergam.

## Privacidade

- Não há cadastro público. O app tem só os dois usuários da casa.
- Cada registro tem dono. O banco de dados só entrega a cada pessoa os dados dela e os itens marcados como compartilhados.

---

## Por dentro (para quem é da área)

| Parte | Como foi feito |
|---|---|
| Interface | React + TypeScript, TanStack Start/Router, Tailwind CSS e componentes shadcn/ui |
| Arrastar e soltar | dnd-kit, funcionando também no toque do celular |
| Login e banco | Supabase (Auth + Postgres), com segurança por linha (RLS) em todas as tabelas |
| Lembretes | Rotina diária agendada que envia e-mails pelo Resend e registra cada envio para não repetir |
| Desenvolvimento | Construído com apoio de IA (Lovable), com revisão e ajustes de regras de acesso |

### Rodar localmente

```sh
npm install
npm run dev
```

Você vai precisar de um projeto Supabase próprio. Crie as tabelas com o arquivo em `drizzle/migrations` e preencha as variáveis de ambiente com a URL e a chave publicável do seu projeto.

---

Feito por **Tarci Grota** · [TEMPO+](https://tempomais.com.br) · [@tempomais.studio](https://instagram.com/tempomais.studio)

Quer algo parecido para o seu negócio? Fale com a gente pelo site.
