import { PAISES, REGIAO_DA_UF } from "./geografia";
import type { Artista, Modo, Pista } from "./tipos";

/** Compara o Palpite com o Artista secreto e devolve as 5 Pistas, na ordem do grid.
 *  `distancia` = passos na Rede de semelhança (0 = o próprio secreto; null = sem ligação). */
export function compararPalpite(palpite: Artista, secreto: Artista, modo: Modo, distancia: number | null): Pista[] {
  return [estreia(palpite, secreto), origem(palpite, secreto, modo), formacao(palpite, secreto), genero(palpite, secreto), parecidos(distancia)];
}

const TOLERANCIA_ESTREIA = 5;

function estreia(palpite: Artista, secreto: Artista): Pista {
  const valor = String(palpite.estreia);
  const diferenca = secreto.estreia - palpite.estreia;
  if (diferenca === 0) return { coluna: "estreia", estado: "exato", valor };
  return {
    coluna: "estreia",
    estado: Math.abs(diferenca) <= TOLERANCIA_ESTREIA ? "proximo" : "incorreto",
    valor,
    seta: diferenca > 0 ? "depois" : "antes",
  };
}

function origem(palpite: Artista, secreto: Artista, modo: Modo): Pista {
  const valor = modo === "nacional" ? palpite.origem : (PAISES[palpite.origem]?.nome ?? palpite.origem);
  if (palpite.origem === secreto.origem) return { coluna: "origem", estado: "exato", valor };
  const grupo = (o: string) => (modo === "nacional" ? REGIAO_DA_UF[o] : PAISES[o]?.continente);
  const mesmoGrupo = grupo(palpite.origem) !== undefined && grupo(palpite.origem) === grupo(secreto.origem);
  return { coluna: "origem", estado: mesmoGrupo ? "proximo" : "incorreto", valor };
}

function formacao(palpite: Artista, secreto: Artista): Pista {
  return { coluna: "formacao", estado: palpite.formacao === secreto.formacao ? "exato" : "incorreto", valor: palpite.formacao };
}

/** Só acerto ou erro: gêneros "vizinhos" não contam como próximos (decidido em 2026-12-04). */
function genero(palpite: Artista, secreto: Artista): Pista {
  return { coluna: "genero", estado: palpite.genero === secreto.genero ? "exato" : "incorreto", valor: palpite.genero };
}

function parecidos(distancia: number | null): Pista {
  if (distancia === 0) return { coluna: "parecidos", estado: "exato", valor: "É ele!" };
  if (distancia === 1) return { coluna: "parecidos", estado: "quente", valor: "Quente" };
  if (distancia === 2) return { coluna: "parecidos", estado: "morno", valor: "Morno" };
  return { coluna: "parecidos", estado: "frio", valor: "Frio" };
}
