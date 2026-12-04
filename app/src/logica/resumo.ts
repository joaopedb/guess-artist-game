import { TENTATIVAS } from "../../shared/partida";
import type { Modo } from "../../shared/tipos";

export interface Placar {
  numero: number;
  status: "venceu" | "perdeu";
  tentativas: number;
}

const NOME_DO_MODO: Record<Modo, string> = { nacional: "Nacional", internacional: "Internacional" };

/** Resumo compartilhável do dia de um Modo: só placares, nunca o nome dos artistas. */
export function resumoDoDia(modo: Modo, data: string, placares: Placar[], link: string): string {
  const [ano, mes, dia] = data.split("-");
  const linhas = placares.map((p) =>
    p.status === "venceu" ? `🟩 Desafio ${p.numero} · ${p.tentativas}/${TENTATIVAS}` : `🟥 Desafio ${p.numero} · X/${TENTATIVAS}`,
  );
  return [`WhoSing 🎵 ${NOME_DO_MODO[modo]} · ${dia}/${mes}/${ano}`, ...linhas, link].join("\n");
}
