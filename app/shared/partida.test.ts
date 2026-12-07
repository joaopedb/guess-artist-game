import { describe, expect, it } from "vitest";
import { aplicar, faixasLiberadas, novaPartida } from "./partida";
import type { Artista } from "./tipos";

const legiao: Artista = { id: "legiao-urbana", nome: "Legião Urbana", estreia: 1985, origem: "DF", formacao: "banda", genero: "Rock" };
const titas: Artista = { id: "titas", nome: "Titãs", estreia: 1984, origem: "SP", formacao: "banda", genero: "Rock" };

const chute = (artista: Artista, distancia: number | null = null) => ({ tipo: "palpite" as const, artista, distancia });

describe("partida", () => {
  it("começa jogando, com só a 1ª faixa liberada", () => {
    const p = novaPartida();
    expect(p.status).toBe("jogando");
    expect(faixasLiberadas(p)).toBe(1);
  });

  it("um palpite errado vira uma linha de Pistas e libera a próxima faixa", () => {
    const r = aplicar(novaPartida(), chute(titas, 1), legiao, "nacional");
    if (!r.ok) throw new Error(r.erro);
    expect(r.partida.status).toBe("jogando");
    expect(r.partida.tentativas).toHaveLength(1);
    expect(r.partida.tentativas[0]).toMatchObject({ tipo: "palpite", artistaId: "titas" });
    expect(faixasLiberadas(r.partida)).toBe(2);
  });

  it("Pular consome a tentativa e libera a próxima faixa, sem gerar Pistas", () => {
    const r = ok(aplicar(novaPartida(), { tipo: "pular" }, legiao, "nacional"));
    expect(r.tentativas).toEqual([{ tipo: "pular" }]);
    expect(faixasLiberadas(r)).toBe(2);
  });

  it("acertar o artista termina com vitória e libera as 8 faixas", () => {
    const r = ok(aplicar(novaPartida(), chute(legiao, 0), legiao, "nacional"));
    expect(r.status).toBe("venceu");
    expect(faixasLiberadas(r)).toBe(8);
  });

  it("8 tentativas sem acertar terminam com derrota e liberam as 8 faixas", () => {
    let p = novaPartida();
    for (let i = 0; i < 7; i++) p = ok(aplicar(p, { tipo: "pular" }, legiao, "nacional"));
    expect(p.status).toBe("jogando");
    expect(faixasLiberadas(p)).toBe(8);
    p = ok(aplicar(p, chute(titas), legiao, "nacional"));
    expect(p.status).toBe("perdeu");
    expect(p.tentativas).toHaveLength(8);
  });

  it("repetir um artista já chutado é recusado e não gasta tentativa", () => {
    const p = ok(aplicar(novaPartida(), chute(titas), legiao, "nacional"));
    expect(aplicar(p, chute(titas), legiao, "nacional")).toEqual({ ok: false, erro: "palpite-repetido" });
  });

  it("nenhuma jogada é aceita depois que a partida termina", () => {
    const fim = ok(aplicar(novaPartida(), chute(legiao, 0), legiao, "nacional"));
    expect(aplicar(fim, { tipo: "pular" }, legiao, "nacional")).toEqual({ ok: false, erro: "partida-terminada" });
    expect(aplicar(fim, chute(titas), legiao, "nacional")).toEqual({ ok: false, erro: "partida-terminada" });
  });
});

function ok(r: ReturnType<typeof aplicar>) {
  if (!r.ok) throw new Error(r.erro);
  return r.partida;
}
