import { describe, expect, it } from "vitest";
import { diaDoJogo } from "./dia";

describe("diaDoJogo", () => {
  it("às 23:59 de Brasília ainda é o mesmo dia, embora em UTC já seja o seguinte", () => {
    expect(diaDoJogo(new Date("2026-12-03T02:59:59Z"))).toBe("2026-12-02");
  });
  it("à meia-noite de Brasília vira o dia", () => {
    expect(diaDoJogo(new Date("2026-12-03T03:00:00Z"))).toBe("2026-12-03");
  });
  it("vira o ano na meia-noite de Brasília", () => {
    expect(diaDoJogo(new Date("2027-01-01T02:00:00Z"))).toBe("2026-12-31");
    expect(diaDoJogo(new Date("2027-01-01T03:00:00Z"))).toBe("2027-01-01");
  });
});
