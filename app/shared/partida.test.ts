import { describe, expect, it } from "vitest";
import { aplicar, faixasLiberadas, novaPartida } from "./partida";
import type { Artista } from "./tipos";

const legiao: Artista = { id: "legiao-urbana", nome: "Legião Urbana", estreia: 1985, origem: "DF", formacao: "banda", genero: "Rock", fas: 900 };
const titas: Artista = { id: "titas", nome: "Titãs", estreia: 1984, origem: "SP", formacao: "banda", genero: "Rock", fas: 700 };
const anitta: Artista = { id: "anitta", nome: "Anitta", estreia: 2012, origem: "RJ", formacao: "solo", genero: "Pop", fas: 5000 };

const chute = (artista: Artista) => ({ tipo: "palpite" as const, artista });
const ORDEM = ["genero", "origem", "formacao", "decada"] as const;
const dica = { tipo: "dica" as const, ordem: ORDEM };

describe("partida", () => {
  it("começa jogando, com só a 1ª faixa liberada", () => {
    const p = novaPartida();
    expect(p.status).toBe("jogando");
    expect(faixasLiberadas(p)).toBe(1);
  });

  it("um palpite errado vira uma linha de Pistas e libera a próxima faixa", () => {
    const r = aplicar(novaPartida(), chute(titas), legiao, "nacional");
    if (!r.ok) throw new Error(r.erro);
    expect(r.partida.status).toBe("jogando");
    expect(r.partida.tentativas).toHaveLength(1);
    expect(r.partida.tentativas[0]).toMatchObject({ tipo: "palpite", artistaId: "titas" });
    expect(faixasLiberadas(r.partida)).toBe(2);
  });

  it("a Dica consome a tentativa, libera a próxima faixa e revela a 1ª coluna da ordem", () => {
    const r = ok(aplicar(novaPartida(), dica, legiao, "nacional"));
    expect(r.tentativas).toEqual([{ tipo: "dica", coluna: "genero", valor: "Rock" }]);
    expect(faixasLiberadas(r)).toBe(2);
  });

  it("a Dica pula as colunas já verdes; depois das colunas vem a inicial e, sem nada mais, vira Pular", () => {
    let p = ok(aplicar(novaPartida(), chute(titas), legiao, "nacional")); // verdes: gênero, formação, década
    p = ok(aplicar(p, dica, legiao, "nacional"));
    p = ok(aplicar(p, dica, legiao, "nacional"));
    p = ok(aplicar(p, dica, legiao, "nacional"));
    expect(p.tentativas.slice(1)).toEqual([
      { tipo: "dica", coluna: "origem", valor: "DF" },
      { tipo: "dica", coluna: "inicial", valor: "L" },
      { tipo: "pular" },
    ]);
  });

  it("a Dica não pode gastar a última tentativa", () => {
    let p = novaPartida();
    for (let i = 0; i < 7; i++) p = ok(aplicar(p, dica, legiao, "nacional"));
    expect(aplicar(p, dica, legiao, "nacional")).toEqual({ ok: false, erro: "ultima-tentativa" });
  });

  it("Desistir na última tentativa termina com derrota; antes dela, é recusado", () => {
    let p = novaPartida();
    for (let i = 0; i < 6; i++) p = ok(aplicar(p, dica, legiao, "nacional"));
    expect(aplicar(p, { tipo: "desistir" }, legiao, "nacional")).toEqual({ ok: false, erro: "so-na-ultima" });
    p = ok(aplicar(p, dica, legiao, "nacional"));
    const r = ok(aplicar(p, { tipo: "desistir" }, legiao, "nacional"));
    expect(r.status).toBe("perdeu");
    expect(r.tentativas.at(-1)).toEqual({ tipo: "pular" });
    expect(faixasLiberadas(r)).toBe(8);
  });

  it("acertar o artista termina com vitória e libera as 8 faixas", () => {
    const r = ok(aplicar(novaPartida(), chute(legiao), legiao, "nacional"));
    expect(r.status).toBe("venceu");
    expect(faixasLiberadas(r)).toBe(8);
  });

  it("8 tentativas sem acertar terminam com derrota e liberam as 8 faixas", () => {
    let p = novaPartida();
    for (let i = 0; i < 7; i++) p = ok(aplicar(p, dica, legiao, "nacional"));
    expect(p.status).toBe("jogando");
    expect(faixasLiberadas(p)).toBe(8);
    p = ok(aplicar(p, chute(anitta), legiao, "nacional"));
    expect(p.status).toBe("perdeu");
    expect(p.tentativas).toHaveLength(8);
  });

  it("repetir um artista já chutado é recusado e não gasta tentativa", () => {
    const p = ok(aplicar(novaPartida(), chute(titas), legiao, "nacional"));
    expect(aplicar(p, chute(titas), legiao, "nacional")).toEqual({ ok: false, erro: "palpite-repetido" });
  });

  it("nenhuma jogada é aceita depois que a partida termina", () => {
    const fim = ok(aplicar(novaPartida(), chute(legiao), legiao, "nacional"));
    expect(aplicar(fim, dica, legiao, "nacional")).toEqual({ ok: false, erro: "partida-terminada" });
    expect(aplicar(fim, chute(titas), legiao, "nacional")).toEqual({ ok: false, erro: "partida-terminada" });
  });
});

function ok(r: ReturnType<typeof aplicar>) {
  if (!r.ok) throw new Error(r.erro);
  return r.partida;
}
