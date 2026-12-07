import type { EstadoDesafio, FaixaCompleta } from "../shared/api";
import { numerosDaRevelacao, type Resumo } from "../shared/numeros";
import { faixasLiberadas, novaPartida, type Partida } from "../shared/partida";
import type { Artista, Modo } from "../shared/tipos";

export type { EstadoDesafio, FaixaCompleta } from "../shared/api";

/** Um Desafio como está no banco, com tudo o que é segredo. Nunca vai inteiro para o navegador. */
export interface DesafioCompleto {
  data: string;
  modo: Modo;
  numero: number;
  secreto: Artista;
  /** As 8 faixas na ordem em que são liberadas (da menos para a mais ouvida). */
  faixas: FaixaCompleta[];
  cor: string | null;
}

/** Fronteira do segredo ([ADR 0001](../../docs/adr/0001-segredo-no-servidor-com-cloudflare.md)):
 *  tudo o que sai para o navegador sobre um Desafio passa por aqui. */
const SEM_RESUMO: Resumo = { jogaram: 0, acertaram: 0, somaTentativas: 0 };

export function estadoPublico(desafio: DesafioCompleto, partida: Partida | null, resumo: Resumo = SEM_RESUMO): EstadoDesafio {
  const p = partida ?? novaPartida();
  const estado: EstadoDesafio = {
    numero: desafio.numero,
    status: p.status,
    tentativas: p.tentativas,
    faixas: desafio.faixas.slice(0, faixasLiberadas(p)).map((f) => ({ preview: f.preview })),
  };
  if (p.status !== "jogando") {
    estado.revelacao = {
      artista: { id: desafio.secreto.id, nome: desafio.secreto.nome },
      faixas: desafio.faixas,
      capa: desafio.faixas[desafio.faixas.length - 1]?.capa ?? "",
      cor: desafio.cor,
      numeros: numerosDaRevelacao(resumo),
    };
  }
  return estado;
}
