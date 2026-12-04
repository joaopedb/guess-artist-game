import { describe, expect, it } from "vitest";
import { onRequestGet } from "./saude";

// Teste de fumaça da fase 0; os testes com D1 local de verdade chegam na fase 3.
describe("GET /api/saude", () => {
  it("responde ok quando o banco responde", async () => {
    const DB = { prepare: () => ({ first: async () => ({ ok: 1 }) }) } as unknown as D1Database;
    const res = await onRequestGet({ env: { DB } } as unknown as Parameters<typeof onRequestGet>[0]);
    expect(await res.json()).toEqual({ ok: true });
  });
});
