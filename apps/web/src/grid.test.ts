import { describe, expect, it } from "vitest";

import type { GuessFields } from "./api";
import { categoryFromParam } from "./categories";
import { describeGuess } from "./grid";

function fields(overrides: Partial<GuessFields> = {}): GuessFields {
  return {
    name: { status: "wrong", label: "Legião Urbana" },
    genre: { status: "near", labels: ["Rock", "Brasil"], matched: ["Rock"] },
    debut_year: { status: "exact", value: 1985, arrow: null },
    track_year: { status: "near", value: 1980, arrow: "up" },
    country: { status: "wrong", label: "EUA", continent: "América do Norte" },
    formation: { status: "exact", label: "banda" },
    ...overrides,
  };
}

describe("describeGuess", () => {
  it("returns the six visible cells", () => {
    expect(describeGuess(fields()).map((cell) => cell.label)).toEqual([
      "Nome",
      "Gênero",
      "Estreia",
      "Faixa",
      "País",
      "Formação",
    ]);
  });

  it("translates status into icon and accessible text", () => {
    const name = describeGuess(fields())[0];
    expect(name.icon).toBe("✕");
    expect(name.detail).toBe("Errado.");
  });

  it("shows the arrow and explains that up means a newer secret", () => {
    const track = describeGuess(fields())[3];
    expect(track.icon).toBe("≈ ↑");
    expect(track.detail).toContain("mais recente");
  });

  it("shows a dash when there are no genres left after removing 'geral'", () => {
    const genre = describeGuess(
      fields({ genre: { status: "wrong", labels: [], matched: [] } }),
    )[1];
    expect(genre.value).toBe("—");
  });
});

describe("categoryFromParam", () => {
  it("falls back to 'geral' for unknown values", () => {
    expect(categoryFromParam("jazz")).toBe("geral");
    expect(categoryFromParam(null)).toBe("geral");
  });
});
