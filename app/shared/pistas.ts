import { PAISES, REGIAO_DA_UF } from "./geografia";
import type { Artista, Coluna, Modo, Pista } from "./tipos";

/** Compara o Palpite com o Artista secreto e devolve as 5 Pistas, na ordem do grid. */
export function compararPalpite(palpite: Artista, secreto: Artista, modo: Modo): Pista[] {
  return [genero(palpite, secreto), origem(palpite, secreto, modo), formacao(palpite, secreto), decada(palpite, secreto), popularidade(palpite, secreto)];
}

/** Valor de uma coluna como aparece no grid (também usado pela Dica para revelar o do secreto). */
export function valorDaColuna(a: Artista, coluna: Exclude<Coluna, "popularidade">, modo: Modo): string {
  switch (coluna) {
    case "genero":
      return a.genero;
    case "origem":
      return modo === "nacional" ? a.origem : (PAISES[a.origem]?.nome ?? a.origem);
    case "formacao":
      return a.formacao;
    case "decada":
      return rotuloDaDecada(a.estreia);
  }
}

const decadaDe = (ano: number) => Math.floor(ano / 10) * 10;

/** 1994 → "anos 90"; 2003 → "anos 2000". */
export function rotuloDaDecada(ano: number): string {
  const d = decadaDe(ano);
  return `anos ${d < 2000 ? String(d % 100).padStart(2, "0") : d}`;
}

function genero(palpite: Artista, secreto: Artista): Pista {
  return { coluna: "genero", estado: palpite.genero === secreto.genero ? "exato" : "incorreto", valor: palpite.genero };
}

function origem(palpite: Artista, secreto: Artista, modo: Modo): Pista {
  const valor = valorDaColuna(palpite, "origem", modo);
  if (palpite.origem === secreto.origem) return { coluna: "origem", estado: "exato", valor };
  const grupo = (o: string) => (modo === "nacional" ? REGIAO_DA_UF[o] : PAISES[o]?.continente);
  const mesmoGrupo = grupo(palpite.origem) !== undefined && grupo(palpite.origem) === grupo(secreto.origem);
  return { coluna: "origem", estado: mesmoGrupo ? "proximo" : "incorreto", valor };
}

function formacao(palpite: Artista, secreto: Artista): Pista {
  return { coluna: "formacao", estado: palpite.formacao === secreto.formacao ? "exato" : "incorreto", valor: palpite.formacao };
}

/** Mesma década é exato; a década vizinha é próximo. A seta aponta para a década do secreto. */
function decada(palpite: Artista, secreto: Artista): Pista {
  const valor = rotuloDaDecada(palpite.estreia);
  const diferenca = decadaDe(secreto.estreia) - decadaDe(palpite.estreia);
  if (diferenca === 0) return { coluna: "decada", estado: "exato", valor };
  return { coluna: "decada", estado: Math.abs(diferenca) === 10 ? "proximo" : "incorreto", valor, seta: diferenca > 0 ? "cima" : "baixo" };
}

/** Até 1,5× de diferença no número de fãs conta como próximo. */
export const FAIXA_DE_POPULARIDADE = 1.5;

/** Verde só no próprio secreto. Senão, diz se o secreto é mais ou menos popular que o palpite. */
function popularidade(palpite: Artista, secreto: Artista): Pista {
  if (palpite.id === secreto.id) return { coluna: "popularidade", estado: "exato", valor: "É ele!" };
  const mais = secreto.fas >= palpite.fas;
  const razao = Math.max(secreto.fas, palpite.fas, 1) / Math.max(Math.min(secreto.fas, palpite.fas), 1);
  return {
    coluna: "popularidade",
    estado: razao <= FAIXA_DE_POPULARIDADE ? "proximo" : "incorreto",
    valor: mais ? "Mais popular" : "Menos popular",
    seta: mais ? "cima" : "baixo",
  };
}
