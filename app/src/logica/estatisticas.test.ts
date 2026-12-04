import { describe, expect, it } from "vitest";
import { calcularEstatisticas, type Resultado } from "./estatisticas";

const dia = (data: string, ...r: ("v" | "p")[]): Resultado[] =>
  r.map((x, i) => ({ data, numero: i + 1, status: x === "v" ? "venceu" : "perdeu", tentativas: x === "v" ? i + 2 : 8 }));

describe("calcularEstatisticas", () => {
  it("jogos, % de vitórias e distribuição contam todos os desafios terminados, mesmo em dias incompletos", () => {
    const e = calcularEstatisticas([...dia("2026-12-01", "v", "p", "v"), ...dia("2026-12-02", "v")], "2026-12-03");
    expect(e.jogos).toBe(4);
    expect(e.percentualVitorias).toBe(75);
    expect(e.distribuicao).toEqual([0, 2, 0, 1, 0, 0, 0, 0]); // vitórias em 2, 2 e 4 tentativas
  });

  it("a sequência conta Dias perfeitos seguidos até hoje", () => {
    const h = [...dia("2026-12-01", "v", "v", "v"), ...dia("2026-12-02", "v", "v", "v"), ...dia("2026-12-03", "v", "v", "v")];
    expect(calcularEstatisticas(h, "2026-12-03")).toMatchObject({ sequenciaAtual: 3, maiorSequencia: 3 });
  });

  it("um dia ainda em andamento, sem derrota, não quebra a sequência", () => {
    const h = [...dia("2026-12-01", "v", "v", "v"), ...dia("2026-12-02", "v", "v", "v"), ...dia("2026-12-03", "v")];
    expect(calcularEstatisticas(h, "2026-12-03").sequenciaAtual).toBe(2);
  });

  it("errar um desafio hoje zera a sequência atual, mas a maior fica guardada", () => {
    const h = [...dia("2026-12-01", "v", "v", "v"), ...dia("2026-12-02", "v", "v", "v"), ...dia("2026-12-03", "v", "p")];
    expect(calcularEstatisticas(h, "2026-12-03")).toMatchObject({ sequenciaAtual: 0, maiorSequencia: 2 });
  });

  it("pular um dia (ou deixar um desafio sem jogar) zera a sequência", () => {
    const h = [...dia("2026-11-30", "v", "v", "v"), ...dia("2026-12-01", "v", "v"), ...dia("2026-12-03", "v", "v", "v")];
    expect(calcularEstatisticas(h, "2026-12-03")).toMatchObject({ sequenciaAtual: 1, maiorSequencia: 1 });
  });

  it("sem nada jogado, tudo zero", () => {
    expect(calcularEstatisticas([], "2026-12-03")).toEqual({
      jogos: 0, percentualVitorias: 0, distribuicao: [0, 0, 0, 0, 0, 0, 0, 0], sequenciaAtual: 0, maiorSequencia: 0,
    });
  });
});
