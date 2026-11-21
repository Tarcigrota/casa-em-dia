# Casa em Dia

Crie um aplicativo web responsivo (mobile first) chamado "Casa em Dia", de organização pessoal para 2 moradores de uma casa, de uso doméstico, em português do Brasil. Use React + Tailwind. Para login e banco de dados, use Supabase (Auth e Postgres), com segurança por linha (RLS) para que cada usuário veja só os seus dados e os itens marcados como "compartilhado".



## 1. Login e logout

- Tela de login com e-mail e senha. Sem cadastro público: desative o signup e use 2 usuários fixos criados por mim no painel do Supabase. Botão "Sair" visível em todas as telas.

- Cada usuário escolhe entre 2 temas, com troca nas configurações. A escolha fica salva no perfil.

  - Usuário 1: (A) "Pomar": laranja, folhas, frutas, frescor. (B) "Ursinhos Carinhosos": cores do desenho e os personagens principais, em ilustrações SVG desenhadas no próprio app.

  - Usuário 2: (A) "Abstrato": verde, branco e preto, com formas abstratas sutis. (B) "Homem de Ferro": vermelho, dourado e preto, com o visual do personagem em ilustrações e formas SVG desenhadas no próprio app.

- Os temas mudam só cores, ícones, ilustrações e ornamentos. Layout e funções são iguais.



## 2. Painel de controle (home)

- Resumo do dia: atividades de hoje, pagamentos dos próximos 7 dias e pagamentos vencidos, em destaque.

- Cartão "Lembretes" com 3 níveis: vence hoje, vence em até 3 dias, vencido.

- Atalhos para Pagamentos, Semana e Atividades do mês.

- Menu inferior no celular.



## 3. Calendário de pagamentos

- Visão mensal. Cada pagamento tem: nome, valor, vencimento, categoria, recorrência (única, mensal, anual), status (pendente, pago, atrasado) e observação.

- Arrastar e soltar um pagamento para outra data atualiza o vencimento (funcione também no celular).

- Cores por status e total do mês no topo.



## 4. Agenda semanal

- Grade de segunda a domingo com tarefas por dia, prioridade, horário opcional e marcação de concluída.

- Arrastar tarefas entre dias.

- Botão "copiar semana anterior".



## 5. Calendário mensal de atividades

Os usuários agendam atividades escolhendo categoria e opção, com campo livre em "Outros":

- Programas culturais: Cinema, Museu, Teatro, Show musical, Outros.

- Ao ar livre: Trilha, Cachoeira, Praia, Acampar, Outros.

- Em casa: Churrasco com banho de mangueira; Jogos interativos (Uno, Banco Imobiliário, quebra-cabeça); Jogos em equipe (baralho, dominó, mímica); Outros.

Cada categoria tem cor e ícone. Cada atividade tem data, horário, local, observação e a opção "compartilhar com o outro usuário".



## 6. Lembretes por e-mail

- Crie uma tabela "lembretes" com status de envio, para nunca mandar o mesmo aviso duas vezes, e uma tabela de preferências de aviso por usuário.

- Crie uma Edge Function do Supabase que envia e-mails de pagamentos e atividades: 3 dias antes, no dia e quando vencido. Use o Resend para o envio, com a chave guardada como segredo.

- Agende a função para rodar 1 vez por dia (pg_cron), sem precisar abrir o app.

- Não simule envio. Em Configurações, mostre claramente se o e-mail ainda não está conectado.



## Regras gerais

- Visual limpo, botões grandes, fácil de usar no celular.

- Código simples e organizado, com instruções curtas de configuração no final, incluindo como criar os 2 usuários.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/14d72ded-9fd9-4c38-9e52-7ab6654556e9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
