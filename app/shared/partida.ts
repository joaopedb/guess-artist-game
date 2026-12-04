import { compararPalpite } from "./pistas";
import type { Artista, Modo, Pista } from "./tipos";

export const TENTATIVAS = 8;
/** Cada Trecho: 1,5s fixos, começando 1s depois do início do preview (pula o fade-in da Apple). */
export const TRECHO_INICIO_S = 1;
export const TRECHO_DURACAO_S = 1.5;

export type Tentativa = { tipo: "palpite"; artistaId: string; pistas: Pista[] } | { tipo: "pular" };

export interface Partida {
  status: "jogando" | "venceu" | "perdeu";
  tentativas: Tentativa[];
}

export type Acao = { tipo: "palpite"; artista: Artista; distancia: number | null } | { tipo: "pular" };

export type ErroJogada = "partida-terminada" | "palpite-repetido";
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
  const tentativa: Tentativa =
    acao.tipo === "pular"
      ? { tipo: "pular" }
      : { tipo: "palpite", artistaId: acao.artista.id, pistas: compararPalpite(acao.artista, secreto, modo, acao.distancia) };
  const tentativas = [...partida.tentativas, tentativa];
  const acertou = acao.tipo === "palpite" && acao.artista.id === secreto.id;
  const status = acertou ? "venceu" : tentativas.length >= TENTATIVAS ? "perdeu" : "jogando";
  return { ok: true, partida: { status, tentativas } };
}
