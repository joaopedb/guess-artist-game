import type { Partida } from "./partida";
import { valorDaColuna } from "./pistas";
import type { Artista, Coluna, Modo } from "./tipos";

/** Colunas que a Dica pode revelar. A Popularidade fica de fora: ela só compara com um palpite. */
export const COLUNAS_DE_DICA = ["genero", "origem", "formacao", "decada"] as const;
export type ColunaDeDica = (typeof COLUNAS_DE_DICA)[number];

/** O que uma Dica revelou: o valor de uma coluna do secreto, ou a inicial do nome (sempre a última). */
export type Revelado = { coluna: ColunaDeDica; valor: string } | { coluna: "inicial"; valor: string };

/** Ordem sorteada das colunas, igual para todos os jogadores do mesmo Desafio. */
export function ordemDasDicas(semente: string): ColunaDeDica[] {
  let h = 2166136261;
  for (const c of semente) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const ordem = [...COLUNAS_DE_DICA];
  for (let i = ordem.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [ordem[i], ordem[j]] = [ordem[j]!, ordem[i]!];
  }
  return ordem;
}

/** Colunas que o jogador já sabe: verdes num palpite ou reveladas por Dica. */
function sabidas(partida: Partida): Set<Coluna | "inicial"> {
  const s = new Set<Coluna | "inicial">();
  for (const t of partida.tentativas) {
    if (t.tipo === "palpite") for (const p of t.pistas) if (p.estado === "exato") s.add(p.coluna);
    if (t.tipo === "dica") s.add(t.coluna);
  }
  return s;
}

/** Ainda há algo para a Dica revelar? (Senão o botão vira Pular.) */
export function temDica(partida: Partida): boolean {
  const s = sabidas(partida);
  return !s.has("inicial") || COLUNAS_DE_DICA.some((c) => !s.has(c));
}

/** Próxima revelação: a 1ª coluna da ordem que o jogador ainda não sabe; depois de todas, a inicial. */
export function proximaDica(partida: Partida, secreto: Artista, modo: Modo, ordem: readonly ColunaDeDica[]): Revelado | null {
  const s = sabidas(partida);
  const coluna = ordem.find((c) => !s.has(c));
  if (coluna) return { coluna, valor: valorDaColuna(secreto, coluna, modo) };
  if (!s.has("inicial")) return { coluna: "inicial", valor: inicialDoNome(secreto.nome) };
  return null;
}

/** Artigos e títulos que não ajudam como inicial: "The Weeknd" → W, "MC Kevinho" → K. */
const PREFIXOS = new Set(["the", "os", "as", "o", "a", "mc", "dj"]);

export function inicialDoNome(nome: string): string {
  const palavras = nome.trim().split(/\s+/);
  const resto = palavras.length > 1 && PREFIXOS.has(palavras[0]!.toLowerCase()) ? palavras.slice(1) : palavras;
  return resto.join(" ").charAt(0).toUpperCase();
}
