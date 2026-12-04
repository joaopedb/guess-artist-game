import { TENTATIVAS } from "../../shared/partida";

/** Um Desafio terminado, como o navegador guarda nas estatísticas locais. */
export interface Resultado {
  data: string; // AAAA-MM-DD
  numero: number;
  status: "venceu" | "perdeu";
  tentativas: number;
}

export interface Estatisticas {
  jogos: number;
  percentualVitorias: number;
  /** distribuicao[i] = vitórias com i + 1 tentativas. */
  distribuicao: number[];
  sequenciaAtual: number;
  maiorSequencia: number;
}

const DESAFIOS_POR_DIA = 3;

export function calcularEstatisticas(historico: Resultado[], hoje: string): Estatisticas {
  const vitorias = historico.filter((r) => r.status === "venceu");
  const distribuicao = Array<number>(TENTATIVAS).fill(0);
  for (const v of vitorias) distribuicao[v.tentativas - 1]!++;

  const porDia = new Map<string, Resultado[]>();
  for (const r of historico) porDia.set(r.data, [...(porDia.get(r.data) ?? []), r]);
  const perfeito = (d: string) => (porDia.get(d) ?? []).filter((r) => r.status === "venceu").length === DESAFIOS_POR_DIA;
  const perdeuEm = (d: string) => (porDia.get(d) ?? []).some((r) => r.status === "perdeu");

  // Sequência atual: Dias perfeitos seguidos terminando hoje; um hoje ainda em andamento (sem derrota) não quebra.
  let sequenciaAtual = 0;
  if (!perdeuEm(hoje)) {
    let d = perfeito(hoje) ? hoje : diaAnterior(hoje);
    while (perfeito(d)) {
      sequenciaAtual++;
      d = diaAnterior(d);
    }
  }

  let maiorSequencia = 0;
  let corrida = 0;
  let anterior: string | null = null;
  for (const d of [...porDia.keys()].filter(perfeito).sort()) {
    corrida = anterior !== null && diaAnterior(d) === anterior ? corrida + 1 : 1;
    maiorSequencia = Math.max(maiorSequencia, corrida);
    anterior = d;
  }

  return {
    jogos: historico.length,
    percentualVitorias: historico.length ? Math.round((100 * vitorias.length) / historico.length) : 0,
    distribuicao,
    sequenciaAtual,
    maiorSequencia,
  };
}

function diaAnterior(data: string): string {
  const d = new Date(`${data}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
