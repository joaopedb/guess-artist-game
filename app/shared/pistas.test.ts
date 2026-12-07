import { describe, expect, it } from "vitest";
import { compararPalpite } from "./pistas";
import type { Artista } from "./tipos";

const artista = (nome: string, estreia: number, origem: string, formacao: Artista["formacao"], genero = "Rock"): Artista => ({
  id: nome.toLowerCase().replace(/\s+/g, "-"),
  nome,
  estreia,
  origem,
  formacao,
  genero,
});

const legiao = artista("Legião Urbana", 1985, "DF", "banda");

describe("compararPalpite: Estreia", () => {
  it("mesmo ano é exato, sem seta", () => {
    const capital = artista("Capital Inicial", 1985, "DF", "banda");
    const [estreia] = compararPalpite(capital, legiao, "nacional", 1);
    expect(estreia).toEqual({ coluna: "estreia", estado: "exato", valor: "1985" });
  });

  it("até 5 anos de diferença é próximo, com seta para onde está o secreto", () => {
    const titas = artista("Titãs", 1984, "SP", "banda"); // secreto estreou depois → ↑
    const capital = artista("Capital Inicial", 1990, "DF", "banda"); // 5 anos depois do secreto → ↓
    expect(compararPalpite(titas, legiao, "nacional", 1)[0]).toEqual({ coluna: "estreia", estado: "proximo", valor: "1984", seta: "depois" });
    expect(compararPalpite(capital, legiao, "nacional", 1)[0]).toEqual({ coluna: "estreia", estado: "proximo", valor: "1990", seta: "antes" });
  });

  it("mais de 5 anos de diferença é incorreto, ainda com seta", () => {
    const raul = artista("Raul Seixas", 1979, "BA", "solo"); // 6 anos antes
    expect(compararPalpite(raul, legiao, "nacional", null)[0]).toEqual({ coluna: "estreia", estado: "incorreto", valor: "1979", seta: "depois" });
  });
});

describe("compararPalpite: Origem no Nacional", () => {
  const origem = (uf: string) => compararPalpite(artista("X", 1985, uf, "banda"), legiao, "nacional", null)[1];

  it("mesmo estado é exato", () => {
    expect(origem("DF")).toEqual({ coluna: "origem", estado: "exato", valor: "DF" });
  });
  it("mesma região é próximo", () => {
    expect(origem("GO")).toEqual({ coluna: "origem", estado: "proximo", valor: "GO" }); // Centro-Oeste
  });
  it("outra região é incorreto", () => {
    expect(origem("RS")).toEqual({ coluna: "origem", estado: "incorreto", valor: "RS" });
  });
});

describe("compararPalpite: Origem no Internacional", () => {
  const queen = artista("Queen", 1973, "GB", "banda");
  const origem = (pais: string) => compararPalpite(artista("X", 1973, pais, "banda"), queen, "internacional", null)[1];

  it("mesmo país é exato, mostrando o nome em português", () => {
    expect(origem("GB")).toEqual({ coluna: "origem", estado: "exato", valor: "Reino Unido" });
  });
  it("mesmo continente é próximo", () => {
    expect(origem("IE")).toEqual({ coluna: "origem", estado: "proximo", valor: "Irlanda" });
  });
  it("outro continente é incorreto", () => {
    expect(origem("US")).toEqual({ coluna: "origem", estado: "incorreto", valor: "EUA" });
  });
});

describe("compararPalpite: Origem desconhecida", () => {
  it("dois lugares fora da tabela nunca contam como mesma região", () => {
    const a = artista("A", 1985, "XX", "banda");
    const b = artista("B", 1985, "YY", "banda");
    expect(compararPalpite(a, b, "nacional", null)[1]?.estado).toBe("incorreto");
  });
});

describe("compararPalpite: Formação", () => {
  it("igual é exato; diferente é incorreto (não há próximo)", () => {
    const dupla = artista("Jorge & Mateus", 1985, "GO", "dupla");
    expect(compararPalpite(artista("Titãs", 1984, "SP", "banda"), legiao, "nacional", 1)[2]).toEqual({ coluna: "formacao", estado: "exato", valor: "banda" });
    expect(compararPalpite(dupla, legiao, "nacional", null)[2]).toEqual({ coluna: "formacao", estado: "incorreto", valor: "dupla" });
  });
});

describe("compararPalpite: Parecidos", () => {
  const titas = artista("Titãs", 1984, "SP", "banda");
  const parecidos = (distancia: number | null) => compararPalpite(titas, legiao, "nacional", distancia)[4];

  it("1 passo na Rede de semelhança é Quente", () => {
    expect(parecidos(1)).toEqual({ coluna: "parecidos", estado: "quente", valor: "Quente" });
  });
  it("2 passos é Morno", () => {
    expect(parecidos(2)).toEqual({ coluna: "parecidos", estado: "morno", valor: "Morno" });
  });
  it("3 ou mais passos, ou sem ligação, é Frio", () => {
    expect(parecidos(3)).toEqual({ coluna: "parecidos", estado: "frio", valor: "Frio" });
    expect(parecidos(null)).toEqual({ coluna: "parecidos", estado: "frio", valor: "Frio" });
  });
  it("acertar o artista deixa as 5 Pistas exatas", () => {
    expect(compararPalpite(legiao, legiao, "nacional", 0).map((p) => p.estado)).toEqual(["exato", "exato", "exato", "exato", "exato"]);
  });
});

describe("compararPalpite: Gênero", () => {
  const genero = (g: string) => compararPalpite(artista("X", 1985, "DF", "banda", g), legiao, "nacional", null)[3];

  it("mesmo gênero é exato", () => {
    expect(genero("Rock")).toEqual({ coluna: "genero", estado: "exato", valor: "Rock" });
  });

  it("outro gênero é incorreto, sem 'próximo' (mesmo parecido, como Pop)", () => {
    expect(genero("Pop")).toEqual({ coluna: "genero", estado: "incorreto", valor: "Pop" });
  });
});

describe("compararPalpite: ordem das colunas", () => {
  it("Estreia, Origem, Formação, Gênero, Parecidos", () => {
    const colunas = compararPalpite(legiao, legiao, "nacional", 0).map((p) => p.coluna);
    expect(colunas).toEqual(["estreia", "origem", "formacao", "genero", "parecidos"]);
  });
});
