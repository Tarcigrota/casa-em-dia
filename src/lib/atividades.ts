import { Home, Ticket, Trees, type LucideIcon } from "lucide-react";

export type Categoria = "cultural" | "ar_livre" | "em_casa";
export const CATEGORIAS: Record<Categoria, { nome: string; icone: LucideIcon; cor: string; texto: string; opcoes: string[] }> = {
  cultural: { nome: "Programas culturais", icone: Ticket, cor: "bg-cat-cultural", texto: "text-cat-cultural", opcoes: ["Cinema", "Museu", "Teatro", "Show musical", "Outros"] },
  ar_livre: { nome: "Ao ar livre", icone: Trees, cor: "bg-cat-arlivre", texto: "text-cat-arlivre", opcoes: ["Trilha", "Cachoeira", "Praia", "Acampar", "Outros"] },
  em_casa: {
    nome: "Em casa", icone: Home, cor: "bg-cat-casa", texto: "text-cat-casa",
    opcoes: ["Churrasco com banho de mangueira", "Jogos interativos (Uno, Banco Imobiliário, quebra-cabeça)", "Jogos em equipe (baralho, dominó, mímica)", "Outros"],
  },
};
export const tituloAtividade = (a: { opcao: string; outro: string | null }) => (a.opcao === "Outros" && a.outro ? a.outro : a.opcao);
