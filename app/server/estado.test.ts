import { describe, expect, it } from "vitest";
import { aplicar, novaPartida, type Partida } from "../shared/partida";
import type { Artista } from "../shared/tipos";
import { estadoPublico, type DesafioCompleto } from "./estado";

const legiao: Artista = { id: "legiao-urbana", nome: "Legião Urbana", estreia: 1985, origem: "DF", formacao: "banda", genero: "Rock", fas: 900 };
const titas: Artista = { id: "titas", nome: "Titãs", estreia: 1984, origem: "SP", formacao: "banda", genero: "Rock", fas: 700 };
const faixas = Array.from({ length: 8 }, (_, i) => ({
  titulo: `Música secreta ${i + 1}`,
  preview: `https://audio.exemplo/${i + 1}.m4a`,
  capa: `https://capa.exemplo/${i + 1}.jpg`,
}));
const desafio: DesafioCompleto = { data: "2026-12-03", modo: "nacional", numero: 1, secreto: legiao, faixas, cor: "#c0ffee" };

const jogar = (p: Partida, ...acoes: Parameters<typeof aplicar>[1][]) =>
  acoes.reduce((acc, a) => {
    const r = aplicar(acc, a, legiao, "nacional");
    if (!r.ok) throw new Error(r.erro);
    return r.partida;
  }, p);

describe("estadoPublico: o que sai para o navegador", () => {
  it("no início, só a URL da 1ª faixa, sem nada que identifique o secreto", () => {
    const estado = estadoPublico(desafio, null);
    expect(estado).toEqual({ numero: 1, status: "jogando", tentativas: [], faixas: [{ preview: "https://audio.exemplo/1.m4a" }] });

    const json = JSON.stringify(estado);
    for (const segredo of ["Legião", "legiao-urbana", "1985", "DF", "Música secreta", "capa.exemplo", "2.m4a", "#c0ffee"]) {
      expect(json).not.toContain(segredo);
    }
  });

  it("cada tentativa libera mais uma faixa, ainda sem título nem capa", () => {
    const p = jogar(novaPartida(), { tipo: "palpite", artista: titas }, { tipo: "dica", ordem: ["genero", "origem", "formacao", "decada"] });
    const estado = estadoPublico(desafio, p);
    expect(estado.faixas).toEqual([1, 2, 3].map((n) => ({ preview: `https://audio.exemplo/${n}.m4a` })));
    expect(estado.revelacao).toBeUndefined();
    expect(JSON.stringify(estado)).not.toContain("Música secreta");
  });

  it("no fim, a revelação traz o artista, as 8 faixas completas, a capa e a cor", () => {
    const p = jogar(novaPartida(), { tipo: "palpite", artista: legiao });
    const estado = estadoPublico(desafio, p, { jogaram: 10, acertaram: 5, somaTentativas: 15 });
    expect(estado.status).toBe("venceu");
    expect(estado.faixas).toHaveLength(8);
    expect(estado.revelacao).toEqual({
      artista: { id: "legiao-urbana", nome: "Legião Urbana" },
      faixas,
      capa: "https://capa.exemplo/1.jpg", // a da faixa mais ouvida, a primeira liberada
      cor: "#c0ffee",
      numeros: { jogaram: 10, porcentagem: 50, mediaTentativas: 3, poucos: false },
    });
  });
});
