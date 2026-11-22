import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { GuessResult } from "../api";
import { GuessGrid } from "./GuessGrid";

const guess: GuessResult = {
  attempt: 1,
  guessed: { id: 42, name: "Legião Urbana" },
  fields: {
    name: { status: "wrong", label: "Legião Urbana" },
    genre: { status: "near", labels: ["Rock"], matched: ["Rock"] },
    debut_year: { status: "near", value: 1982, arrow: "down" },
    track_year: { status: "exact", value: 1985, arrow: null },
    country: { status: "exact", label: "Brasil", continent: "América do Sul" },
    formation: { status: "exact", label: "banda" },
  },
  unlocked_seconds: 4,
  solved: false,
  finished: false,
};

describe("GuessGrid", () => {
  it("renders the empty state", () => {
    render(<GuessGrid guesses={[]} maxAttempts={6} />);
    expect(screen.getByText("Seus palpites aparecerão aqui.")).toBeInTheDocument();
  });

  it("renders a row with six labelled cells", () => {
    render(<GuessGrid guesses={[guess]} maxAttempts={6} />);
    expect(screen.getByLabelText("Nome: Legião Urbana. Errado.")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Estreia: 1982. Próximo. o artista secreto é mais antigo."),
    ).toBeInTheDocument();
    expect(screen.getByText("1/6")).toBeInTheDocument();
  });
});
