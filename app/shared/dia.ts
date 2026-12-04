/** A virada do dia é à meia-noite de Brasília, a mesma para os dois Modos. */
export const FUSO_DO_JOGO = "America/Sao_Paulo";

// "en-CA" formata a data como AAAA-MM-DD.
const formato = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO_DO_JOGO, year: "numeric", month: "2-digit", day: "2-digit" });

/** Data do jogo (AAAA-MM-DD) para um instante. */
export function diaDoJogo(instante: Date): string {
  return formato.format(instante);
}
