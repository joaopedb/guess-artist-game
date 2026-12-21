import { describe, expect, it } from "vitest";
import { COLUNAS_DE_DICA, inicialDoNome, ordemDasDicas, temDica } from "./dicas";
import { novaPartida } from "./partida";

describe("ordemDasDicas", () => {
  it("é a mesma para a mesma semente e sempre traz as 4 colunas", () => {
    expect(ordemDasDicas("2026-12-15:nacional:1")).toEqual(ordemDasDicas("2026-12-15:nacional:1"));
    expect([...ordemDasDicas("2026-12-15:nacional:2")].sort()).toEqual([...COLUNAS_DE_DICA].sort());
  });

  it("varia entre Desafios", () => {
    const ordens = new Set(Array.from({ length: 30 }, (_, i) => ordemDasDicas(`2026-12-${i}:nacional:1`).join()));
    expect(ordens.size).toBeGreaterThan(5);
  });
});

describe("temDica", () => {
  it("há dica enquanto faltar coluna ou a inicial", () => {
    expect(temDica(novaPartida())).toBe(true);
    const tudo = { status: "jogando" as const, tentativas: [
      ...COLUNAS_DE_DICA.map((coluna) => ({ tipo: "dica" as const, coluna, valor: "?" })),
      { tipo: "dica" as const, coluna: "inicial" as const, valor: "L" },
    ] };
    expect(temDica(tudo)).toBe(false);
  });
});

describe("inicialDoNome", () => {
  it("pula artigos e títulos antes do nome", () => {
    expect(inicialDoNome("The Weeknd")).toBe("W");
    expect(inicialDoNome("Os Paralamas do Sucesso")).toBe("P");
    expect(inicialDoNome("MC Kevinho")).toBe("K");
    expect(inicialDoNome("dj Alok")).toBe("A");
    expect(inicialDoNome("A Banda Mais Bonita da Cidade")).toBe("B");
  });
  it("nome de uma palavra só fica como está", () => {
    expect(inicialDoNome("Anitta")).toBe("A");
    expect(inicialDoNome("Os")).toBe("O");
  });
});
