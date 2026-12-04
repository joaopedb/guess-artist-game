import { describe, expect, it } from "vitest";
import { resumoDoDia } from "./resumo";

describe("resumoDoDia", () => {
  it("placar dos 3 desafios do Modo, uma linha cada, mais o link", () => {
    const texto = resumoDoDia("nacional", "2026-12-03", [
      { numero: 1, status: "venceu", tentativas: 3 },
      { numero: 2, status: "perdeu", tentativas: 8 },
      { numero: 3, status: "venceu", tentativas: 1 },
    ], "https://whosing.com.br");
    expect(texto).toBe([
      "WhoSing 🎵 Nacional · 03/12/2026",
      "🟩 Desafio 1 · 3/8",
      "🟥 Desafio 2 · X/8",
      "🟩 Desafio 3 · 1/8",
      "https://whosing.com.br",
    ].join("\n"));
  });

  it("o Internacional aparece com o nome do Modo", () => {
    expect(resumoDoDia("internacional", "2026-01-05", [], "https://x")).toMatch(/^WhoSing 🎵 Internacional · 05\/01\/2026/);
  });
});
