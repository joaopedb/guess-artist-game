import type { EstadoDesafio } from "../../shared/api";
import { TENTATIVAS } from "../../shared/partida";
import type { Modo } from "../../shared/tipos";

export interface Placar {
  numero: number;
  status: "venceu" | "perdeu";
  tentativas: number;
}

export const NOME_DO_MODO: Record<Modo, string> = { nacional: "Nacional", internacional: "Internacional" };

export const terminou = (d: EstadoDesafio) => d.status !== "jogando";

/** Placares dos Desafios já terminados, na ordem do dia. */
export function placares(desafios: EstadoDesafio[]): Placar[] {
  return desafios.flatMap((d) => (d.status === "jogando" ? [] : [{ numero: d.numero, status: d.status, tentativas: d.tentativas.length }]));
}

/** "3/8" para quem acertou, "X/8" para quem perdeu. */
export const placarTexto = (p: Pick<Placar, "status" | "tentativas">) => `${p.status === "venceu" ? p.tentativas : "X"}/${TENTATIVAS}`;

/** Resumo compartilhável do dia de um Modo: só placares, nunca o nome dos artistas. */
export function resumoDoDia(modo: Modo, data: string, placares: Placar[], link: string): string {
  const [ano, mes, dia] = data.split("-");
  const linhas = placares.map((p) => `${p.status === "venceu" ? "🟩" : "🟥"} Desafio ${p.numero} · ${placarTexto(p)}`);
  return [`WhoSing 🎵 ${NOME_DO_MODO[modo]} · ${dia}/${mes}/${ano}`, ...linhas, link].join("\n");
}
