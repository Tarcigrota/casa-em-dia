# Casa em Dia

App web (mobile first) de organização da casa para 2 moradores: pagamentos, agenda semanal, atividades do mês e lembretes por e-mail.

Feito com TanStack Start (React) + Tailwind, rodando no Lovable Cloud (Supabase: Auth + Postgres com RLS).

## O que já está pronto

- Login por e-mail e senha, sem cadastro público, e botão "Sair" em todas as telas.
- 4 temas, 2 por morador (Pomar / Ursinhos & Arco-íris para o morador 1; Abstrato / Armadura para o morador 2). A escolha fica salva no perfil.
- Painel com resumo do dia, lembretes em 3 níveis (vencido, vence hoje, em até 3 dias) e atalhos.
- Pagamentos em calendário mensal com arrastar e soltar (no celular: segure e arraste), cores por status e totais do mês.
- Agenda semanal com prioridade, horário, concluída, arrastar entre dias e "copiar semana anterior".
- Atividades do mês por categoria (cultural, ao ar livre, em casa), com "Outros" livre e opção de compartilhar.
- Lembretes por e-mail: tabela `lembretes` (garante 1 envio por item/nível/data) e `preferencias_aviso` por usuário.
- Envio diário automático às 08h07 (horário de Brasília), agendado no banco (pg_cron), sem precisar abrir o app.

> Observação técnica: em vez de uma Edge Function, o envio roda numa rota do servidor do app
> (`/api/public/jobs/lembretes`), protegida por um segredo e chamada pelo pg_cron. O efeito é o mesmo.

## Configuração (uma vez só)

### 1. Desativar o cadastro público
Lovable → seu projeto → **Cloud → Users → Auth settings**: deixe ativo só o login por e-mail e **desligue "Allow new users to sign up"**.

### 2. Criar os 2 usuários
Lovable → **Cloud → Users → Add user**, informando e-mail e senha de cada um (marque como confirmado, se a opção aparecer).

- O **primeiro usuário criado** vira o **morador 1** (temas Pomar / Ursinhos & Arco-íris).
- O **segundo** vira o **morador 2** (temas Abstrato / Armadura).

O perfil e as preferências de aviso são criados sozinhos. O nome pode ser trocado em **Ajustes**.

### 3. Conectar o e-mail (Resend)
1. Crie uma conta em resend.com e gere uma API key.
2. No Lovable, conecte o **Resend** (Connectors) ou adicione o segredo `RESEND_API_KEY` em **Cloud → Secrets**.
3. Opcional, mas recomendado: verifique um domínio seu no Resend e crie o segredo `RESEND_FROM`
   (ex.: `Casa em Dia <avisos@seudominio.com.br>`).

**Importante:** sem domínio verificado, o Resend só entrega e-mails para o endereço dono da conta do Resend.
Para que os 2 moradores recebam, verifique um domínio (passo 3.3).

Enquanto a chave não existir, a tela **Ajustes** mostra em vermelho que o e-mail não está conectado, e nada é enviado.

### 4. Publicar
Clique em **Publish** no Lovable. O agendamento diário chama o endereço publicado do app.

## Desenvolvimento local

```sh
npm i
npm run dev
npm test
```
