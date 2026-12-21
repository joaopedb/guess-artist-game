import { proximaDica, type ColunaDeDica, type Revelado } from "./dicas";
import { compararPalpite } from "./pistas";
import type { Artista, Modo, Pista } from "./tipos";

export const TENTATIVAS = 8;
/** Cada Trecho: 2s fixos, começando 1s depois do início do preview (pula o fade-in da Apple). */
export const TRECHO_INICIO_S = 1;
export const TRECHO_DURACAO_S = 2;

/** "pular" = Dica pedida quando não havia mais nada para revelar (e partidas antigas, de antes da Dica). */
export type Tentativa = { tipo: "palpite"; artistaId: string; pistas: Pista[] } | ({ tipo: "dica" } & Revelado) | { tipo: "pular" };

export interface Partida {
  status: "jogando" | "venceu" | "perdeu";
  tentativas: Tentativa[];
}

export type Acao = { tipo: "palpite"; artista: Artista } | { tipo: "dica"; ordem: readonly ColunaDeDica[] };

export type ErroJogada = "partida-terminada" | "palpite-repetido" | "ultima-tentativa";
export type Resultado = { ok: true; partida: Partida } | { ok: false; erro: ErroJogada };

export function novaPartida(): Partida {
  return { status: "jogando", tentativas: [] };
}

/** Quantas das 8 faixas o jogador já pode ouvir: a faixa N é liberada após a tentativa N−1;
 *  ao terminar (vitória ou derrota), todas ficam liberadas para a revelação. */
export function faixasLiberadas(partida: Partida): number {
  if (partida.status !== "jogando") return TENTATIVAS;
  return Math.min(partida.tentativas.length + 1, TENTATIVAS);
}

export function aplicar(partida: Partida, acao: Acao, secreto: Artista, modo: Modo): Resultado {
  if (partida.status !== "jogando") return { ok: false, erro: "partida-terminada" };
  if (acao.tipo === "palpite" && partida.tentativas.some((t) => t.tipo === "palpite" && t.artistaId === acao.artista.id)) {
    return { ok: false, erro: "palpite-repetido" };
  }
  // A Dica não pode gastar a última tentativa: seria perder sem chance de palpite.
  if (acao.tipo === "dica" && partida.tentativas.length >= TENTATIVAS - 1) return { ok: false, erro: "ultima-tentativa" };
  let tentativa: Tentativa;
  if (acao.tipo === "dica") {
    const revelado = proximaDica(partida, secreto, modo, acao.ordem);
    tentativa = revelado ? { tipo: "dica", ...revelado } : { tipo: "pular" };
  } else {
    tentativa = { tipo: "palpite", artistaId: acao.artista.id, pistas: compararPalpite(acao.artista, secreto, modo) };
  }
  const tentativas = [...partida.tentativas, tentativa];
  const acertou = acao.tipo === "palpite" && acao.artista.id === secreto.id;
  const status = acertou ? "venceu" : tentativas.length >= TENTATIVAS ? "perdeu" : "jogando";
  return { ok: true, partida: { status, tentativas } };
}

/** Partida do formato de antes da Dica (pistas Estreia/Parecidos). Se ainda estava em jogo, é descartada. */
export function formatoAntigo(partida: Partida): boolean {
  return partida.tentativas.some((t) => t.tipo === "palpite" && t.pistas.some((p) => (p.coluna as string) === "estreia" || (p.coluna as string) === "parecidos"));
}
