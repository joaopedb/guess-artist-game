/** Contadores agregados de um Desafio (tabela `resumos`): sobrevivem à limpeza das partidas. */
export interface Resumo {
  /** Partidas terminadas (venceu ou perdeu). */
  jogaram: number;
  acertaram: number;
  /** Soma das tentativas de quem acertou. */
  somaTentativas: number;
}

/** O que a revelação mostra: "X% acertaram hoje · média de N tentativas". */
export interface Numeros {
  jogaram: number;
  porcentagem: number;
  /** Média de tentativas de quem acertou, com uma casa; null se ninguém acertou. */
  mediaTentativas: number | null;
  /** Menos de MINIMO_PARA_PORCENTAGEM pessoas: o card não mostra a porcentagem (100% com 1 jogador engana). */
  poucos: boolean;
}

export const MINIMO_PARA_PORCENTAGEM = 5;

export function numerosDaRevelacao({ jogaram, acertaram, somaTentativas }: Resumo): Numeros {
  return {
    jogaram,
    porcentagem: jogaram > 0 ? Math.round((acertaram / jogaram) * 100) : 0,
    mediaTentativas: acertaram > 0 ? Math.round((somaTentativas / acertaram) * 10) / 10 : null,
    poucos: jogaram < MINIMO_PARA_PORCENTAGEM,
  };
}
