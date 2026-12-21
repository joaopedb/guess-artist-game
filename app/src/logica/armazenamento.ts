import type { EstadoDia } from "../../shared/api";
import type { Modo } from "../../shared/tipos";
import type { Resultado } from "./estatisticas";

// Estatísticas locais por Modo, só no navegador e sem login (regra 11).
const chave = (modo: Modo) => `whosing:historico:${modo}`;

export function carregarHistorico(modo: Modo): Resultado[] {
  try {
    return JSON.parse(localStorage.getItem(chave(modo)) ?? "[]") as Resultado[];
  } catch {
    return [];
  }
}

/** Registra os Desafios terminados de um dia (idempotente: não duplica). */
export function registrarDia(dia: EstadoDia): Resultado[] {
  const historico = carregarHistorico(dia.modo);
  const ja = new Set(historico.map((r) => `${r.data}#${r.numero}`));
  for (const d of dia.desafios) {
    if (d.status === "jogando" || ja.has(`${dia.data}#${d.numero}`)) continue;
    historico.push({ data: dia.data, numero: d.numero, status: d.status, tentativas: d.tentativas.length });
  }
  try {
    localStorage.setItem(chave(dia.modo), JSON.stringify(historico));
  } catch {
    // Sem armazenamento (modo privado etc.): as estatísticas só não persistem.
  }
  return historico;
}

const VIU_COMO_JOGAR = "whosing:viu-como-jogar";
/** Suba quando as regras mudarem: quem já jogava vê o Como jogar de novo, uma vez. 2 = Dica e pistas novas (2026-12). */
const VERSAO_DAS_REGRAS = "2";
export function primeiraVisita(): boolean {
  try {
    if (localStorage.getItem(VIU_COMO_JOGAR) === VERSAO_DAS_REGRAS) return false;
    localStorage.setItem(VIU_COMO_JOGAR, VERSAO_DAS_REGRAS);
    return true;
  } catch {
    return false;
  }
}

const ULTIMO_MODO = "whosing:modo";
export function ultimoModo(): Modo | null {
  try {
    const m = localStorage.getItem(ULTIMO_MODO);
    return m === "nacional" || m === "internacional" ? m : null;
  } catch {
    return null;
  }
}
export function guardarModo(modo: Modo): void {
  try {
    localStorage.setItem(ULTIMO_MODO, modo);
  } catch {
    // sem armazenamento: o "/" abre o Nacional
  }
}
