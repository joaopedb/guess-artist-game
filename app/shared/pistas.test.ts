import { describe, expect, it } from "vitest";
import { compararPalpite } from "./pistas";
import type { Artista } from "./tipos";

const artista = (nome: string, estreia: number, origem: string, formacao: Artista["formacao"], genero = "Rock", fas = 1000): Artista => ({
  id: nome.toLowerCase().replace(/\s+/g, "-"),
  nome,
  estreia,
  origem,
  formacao,
  genero,
  fas,
});
const col = (pistas: ReturnType<typeof compararPalpite>, coluna: string) => pistas.find((p) => p.coluna === coluna);

const legiao = artista("Legião Urbana", 1985, "DF", "banda");

describe("compararPalpite: Década", () => {
  const decada = (ano: number) => col(compararPalpite(artista("X", ano, "DF", "banda"), legiao, "nacional"), "decada");

  it("mesma década é exato, sem seta", () => {
    expect(decada(1981)).toEqual({ coluna: "decada", estado: "exato", valor: "anos 80" });
  });
  it("década vizinha é próximo, com seta para a década do secreto", () => {
    expect(decada(1979)).toEqual({ coluna: "decada", estado: "proximo", valor: "anos 70", seta: "cima" });
    expect(decada(1990)).toEqual({ coluna: "decada", estado: "proximo", valor: "anos 90", seta: "baixo" });
  });
  it("mais longe é incorreto, ainda com seta; anos 2000 em diante com o ano inteiro", () => {
    expect(decada(2004)).toEqual({ coluna: "decada", estado: "incorreto", valor: "anos 2000", seta: "baixo" });
    expect(decada(1965)).toEqual({ coluna: "decada", estado: "incorreto", valor: "anos 60", seta: "cima" });
  });
});

describe("compararPalpite: Popularidade", () => {
  const secreto = artista("Legião Urbana", 1985, "DF", "banda", "Rock", 1000);
  const pop = (fas: number) => col(compararPalpite(artista("X", 1985, "DF", "banda", "Rock", fas), secreto, "nacional"), "popularidade");

  it("secreto com mais fãs: Mais popular ↑; com menos: Menos popular ↓", () => {
    expect(pop(100)).toEqual({ coluna: "popularidade", estado: "incorreto", valor: "Mais popular", seta: "cima" });
    expect(pop(5000)).toEqual({ coluna: "popularidade", estado: "incorreto", valor: "Menos popular", seta: "baixo" });
  });
  it("até 1,5× de diferença é próximo", () => {
    expect(pop(1500)?.estado).toBe("proximo");
    expect(pop(667)?.estado).toBe("proximo");
    expect(pop(1501)?.estado).toBe("incorreto");
  });
  it("verde só no próprio secreto", () => {
    expect(col(compararPalpite(secreto, secreto, "nacional"), "popularidade")).toEqual({ coluna: "popularidade", estado: "exato", valor: "É ele!" });
  });
});

describe("compararPalpite: Origem no Nacional", () => {
  const origem = (uf: string) => col(compararPalpite(artista("X", 1985, uf, "banda"), legiao, "nacional"), "origem");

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
  const origem = (pais: string) => col(compararPalpite(artista("X", 1973, pais, "banda"), queen, "internacional"), "origem");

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
    expect(col(compararPalpite(a, b, "nacional"), "origem")?.estado).toBe("incorreto");
  });
});

describe("compararPalpite: Formação", () => {
  it("igual é exato; diferente é incorreto (não há próximo)", () => {
    const dupla = artista("Jorge & Mateus", 1985, "GO", "dupla");
    expect(col(compararPalpite(artista("Titãs", 1984, "SP", "banda"), legiao, "nacional"), "formacao")).toEqual({ coluna: "formacao", estado: "exato", valor: "banda" });
    expect(col(compararPalpite(dupla, legiao, "nacional"), "formacao")).toEqual({ coluna: "formacao", estado: "incorreto", valor: "dupla" });
  });
});

describe("compararPalpite: acerto", () => {
  it("acertar o artista deixa as 5 Pistas exatas", () => {
    expect(compararPalpite(legiao, legiao, "nacional").map((p) => p.estado)).toEqual(["exato", "exato", "exato", "exato", "exato"]);
  });
});

describe("compararPalpite: Gênero", () => {
  const genero = (g: string) => col(compararPalpite(artista("X", 1985, "DF", "banda", g), legiao, "nacional"), "genero");

  it("mesmo gênero é exato", () => {
    expect(genero("Rock")).toEqual({ coluna: "genero", estado: "exato", valor: "Rock" });
  });

  it("outro gênero é incorreto, sem 'próximo' (mesmo parecido, como Pop)", () => {
    expect(genero("Pop")).toEqual({ coluna: "genero", estado: "incorreto", valor: "Pop" });
  });
});

describe("compararPalpite: ordem das colunas", () => {
  it("Gênero, Origem, Formação, Década, Popularidade", () => {
    const colunas = compararPalpite(legiao, legiao, "nacional").map((p) => p.coluna);
    expect(colunas).toEqual(["genero", "origem", "formacao", "decada", "popularidade"]);
  });
});
