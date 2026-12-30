import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { onRequestGet as getDia } from "../functions/api/dia";
import { onRequestPost as postPalpite } from "../functions/api/palpite";
import type { Env } from "../functions/env";
import { criarAmbiente, semear } from "./ambiente";

let amb: Awaited<ReturnType<typeof criarAmbiente>>;
beforeAll(async () => {
  amb = await criarAmbiente();
  await semear(amb.db, "2026-12-02");
  await semear(amb.db, "2026-12-03");
});
afterAll(() => amb.fechar());
afterEach(() => vi.useRealTimers());

/** Relógio do jogo: um instante em UTC. */
const as = (iso: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(iso) });

type Ctx = Parameters<PagesFunction<Env>>[0];
const chamar = (fn: PagesFunction<Env>, request: Request) => fn({ request, env: amb.env } as unknown as Ctx) as Promise<Response>;

function cliente() {
  let cookie = "";
  const guardar = (r: Response) => {
    const set = r.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0]!;
    return r;
  };
  return {
    get cookie() { return cookie; },
    dia: async (modo = "nacional") =>
      guardar(await chamar(getDia, new Request(`https://whosing.test/api/dia?modo=${modo}`, { headers: { cookie } }))),
    palpite: async (corpo: object) =>
      guardar(await chamar(postPalpite, new Request("https://whosing.test/api/palpite", {
        method: "POST", headers: { cookie, "content-type": "application/json" }, body: JSON.stringify(corpo),
      }))),
  };
}

describe("GET /api/dia", () => {
  it("cria uma sessão anônima e devolve os 3 Desafios de hoje, cada um com só a 1ª faixa", async () => {
    as("2026-12-03T15:00:00Z");
    const c = cliente();
    const r = await c.dia();
    expect(r.status).toBe(200);
    expect(r.headers.get("set-cookie")).toMatch(/^sessao=[\w-]{20,}; .*HttpOnly.*/);
    expect(r.headers.get("set-cookie")).toMatch(/Secure/);
    expect(r.headers.get("set-cookie")).toMatch(/SameSite=Lax/);
    const corpo = await r.json() as { data: string; desafios: { status: string; faixas: unknown[] }[] };
    expect(corpo.data).toBe("2026-12-03");
    expect(corpo.desafios.map((d) => [d.status, d.faixas.length])).toEqual([["jogando", 1], ["jogando", 1], ["jogando", 1]]);
  });

  it("recusa Modo inválido", async () => {
    expect((await cliente().dia("rock")).status).toBe(400);
  });
});

describe("POST /api/palpite", () => {
  it("palpite errado vira linha de Pistas (com a Popularidade do banco), libera a próxima faixa e fica salvo na sessão", async () => {
    as("2026-12-03T15:00:00Z");
    const c = cliente();
    await c.dia();
    const r = await c.palpite({ modo: "nacional", desafio: 1, artista: "titas" });
    expect(r.status).toBe(200);
    const d = await r.json() as { faixas: unknown[]; tentativas: { pistas: { estado: string }[] }[] };
    expect(d.faixas).toHaveLength(2);
    expect(d.tentativas[0]!.pistas.map((p) => p.estado)).toEqual(["exato", "incorreto", "exato", "exato", "proximo"]);

    const dia = await (await c.dia()).json() as { desafios: { tentativas: unknown[] }[] };
    expect(dia.desafios[0]!.tentativas).toHaveLength(1);
  });

  it("um desafio inteiro: 7 dicas e o acerto; só o que a Dica revela sai antes da revelação", async () => {
    as("2026-12-03T15:00:00Z");
    const c = cliente();
    const respostas: string[] = [];
    for (let i = 0; i < 7; i++) {
      const r = await c.palpite({ modo: "nacional", desafio: 1, dica: true });
      expect(r.status).toBe(200);
      respostas.push(await r.text());
    }
    // 4 colunas em ordem sorteada, a inicial e, sem mais nada para revelar, 2 pulos
    const { tentativas } = JSON.parse(respostas[6]!) as { tentativas: { tipo: string; coluna?: string; valor?: string }[] };
    expect(tentativas.slice(0, 4).map((t) => t.coluna).sort()).toEqual(["decada", "formacao", "genero", "origem"]);
    expect(tentativas.slice(4)).toEqual([{ tipo: "dica", coluna: "inicial", valor: "L" }, { tipo: "pular" }, { tipo: "pular" }]);
    for (const texto of respostas) {
      for (const segredo of ["Legião", "1985", "Música secreta", "capa.exemplo", "#c0ffee"]) expect(texto).not.toContain(segredo);
    }
    const fim = await (await c.palpite({ modo: "nacional", desafio: 1, artista: "legiao-urbana" })).json() as {
      status: string; revelacao: { artista: { nome: string } };
    };
    expect(fim.status).toBe("venceu");
    expect(fim.revelacao.artista.nome).toBe("Legião Urbana");
  });

  it("recusa palpite repetido, artista fora do Modo, desafio inexistente e jogada após o fim", async () => {
    as("2026-12-03T15:00:00Z");
    const c = cliente();
    await c.palpite({ modo: "nacional", desafio: 2, artista: "anitta" });
    expect((await c.palpite({ modo: "nacional", desafio: 2, artista: "anitta" })).status).toBe(409);
    expect((await c.palpite({ modo: "nacional", desafio: 2, artista: "queen" })).status).toBe(400);
    expect((await c.palpite({ modo: "nacional", desafio: 4, dica: true })).status).toBe(400);
    expect((await c.palpite({ modo: "internacional", desafio: 1, dica: true })).status).toBe(404);
    await c.palpite({ modo: "nacional", desafio: 2, artista: "titas" });
    expect((await c.palpite({ modo: "nacional", desafio: 2, dica: true })).status).toBe(409);
  });

  it("a Dica não pode gastar a última tentativa", async () => {
    as("2026-12-03T15:00:00Z");
    const c = cliente();
    for (let i = 0; i < 7; i++) await c.palpite({ modo: "nacional", desafio: 1, dica: true });
    const r = await c.palpite({ modo: "nacional", desafio: 1, dica: true });
    expect(r.status).toBe(409);
    expect(((await r.json()) as { erro: string }).erro).toBe("ultima-tentativa");
  });

  it("Desistir só vale na última tentativa e termina o Desafio com derrota", async () => {
    as("2026-12-03T15:00:00Z");
    const c = cliente();
    const cedo = await c.palpite({ modo: "nacional", desafio: 1, desistir: true });
    expect(cedo.status).toBe(409);
    expect(((await cedo.json()) as { erro: string }).erro).toBe("so-na-ultima");
    for (let i = 0; i < 7; i++) await c.palpite({ modo: "nacional", desafio: 1, dica: true });
    const r = await c.palpite({ modo: "nacional", desafio: 1, desistir: true });
    expect(r.status).toBe(200);
    expect(((await r.json()) as { status: string }).status).toBe("perdeu");
  });
});

describe("números da revelação", () => {
  type Numeros = { jogaram: number; porcentagem: number; mediaTentativas: number | null; poucos: boolean };
  const numeros = async (r: Response) => ((await r.json()) as { revelacao?: { numeros: Numeros } }).revelacao?.numeros;

  it("cada partida terminada conta uma vez; a revelação traz % de acerto e média de quem acertou", async () => {
    as("2026-12-03T15:00:00Z");
    const a = cliente(); // perde (7 dicas e um palpite errado)
    for (let i = 0; i < 7; i++) {
      const r = await a.palpite({ modo: "nacional", desafio: 3, dica: true });
      expect(await numeros(r)).toBeUndefined(); // nada de números antes do fim
    }
    expect(await numeros(await a.palpite({ modo: "nacional", desafio: 3, artista: "anitta" }))).toEqual({
      jogaram: 1, porcentagem: 0, mediaTentativas: null, poucos: true,
    });

    const b = cliente(); // acerta de primeira
    expect(await numeros(await b.palpite({ modo: "nacional", desafio: 3, artista: "skank" }))).toEqual({
      jogaram: 2, porcentagem: 50, mediaTentativas: 1, poucos: true,
    });

    const c = cliente(); // acerta na segunda
    await c.palpite({ modo: "nacional", desafio: 3, artista: "titas" });
    expect(await numeros(await c.palpite({ modo: "nacional", desafio: 3, artista: "skank" }))).toEqual({
      jogaram: 3, porcentagem: 67, mediaTentativas: 1.5, poucos: true,
    });

    // jogada depois do fim é recusada e não conta de novo; o GET mostra os mesmos números
    expect((await c.palpite({ modo: "nacional", desafio: 3, dica: true })).status).toBe(409);
    const dia = (await (await c.dia()).json()) as { desafios: { revelacao?: { numeros: Numeros } }[] };
    expect(dia.desafios[2]!.revelacao!.numeros.jogaram).toBe(3);
  });
});

describe("jogadas simultâneas", () => {
  it("duas jogadas ao mesmo tempo na mesma partida: só uma vale, a outra é recusada", async () => {
    as("2026-12-03T15:00:00Z");
    const c = cliente();
    await c.dia();
    const [r1, r2] = await Promise.all([
      c.palpite({ modo: "nacional", desafio: 2, artista: "titas" }),
      c.palpite({ modo: "nacional", desafio: 2, artista: "anitta" }),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([200, 409]);
    const recusada = [r1, r2].find((r) => r.status === 409)!;
    expect(((await recusada.json()) as { erro: string }).erro).toBe("jogada-simultanea");
    const dia = (await (await c.dia()).json()) as { desafios: { tentativas: unknown[] }[] };
    expect(dia.desafios[1]!.tentativas).toHaveLength(1);
  });

  it("a jogada final repetida ao mesmo tempo conta uma vez só no Resumo", async () => {
    as("2026-12-03T15:00:00Z");
    const c = cliente();
    await c.dia();
    for (let i = 0; i < 7; i++) await c.palpite({ modo: "nacional", desafio: 2, dica: true });
    const rs = await Promise.all([1, 2, 3].map(() => c.palpite({ modo: "nacional", desafio: 2, artista: "anitta" })));
    expect(rs.filter((r) => r.status === 200)).toHaveLength(1);
    const ok = rs.find((r) => r.status === 200)!;
    const { revelacao } = (await ok.json()) as { revelacao: { numeros: { jogaram: number } } };
    const depois = (await (await c.dia()).json()) as { desafios: { revelacao?: { numeros: { jogaram: number } } }[] };
    expect(depois.desafios[1]!.revelacao!.numeros.jogaram).toBe(revelacao.numeros.jogaram);
  });
});

describe("virada do dia", () => {
  it("partida começada antes da meia-noite continua no dia dela; não dá para começar outra desse dia", async () => {
    as("2026-12-03T02:50:00Z"); // 23:50 de 02/12 em Brasília
    const c = cliente();
    await c.palpite({ modo: "nacional", desafio: 1, dica: true });

    as("2026-12-03T03:10:00Z"); // 00:10 de 03/12
    const r = await c.palpite({ data: "2026-12-02", modo: "nacional", desafio: 1, dica: true });
    expect(r.status).toBe(200);
    expect((await r.json() as { tentativas: unknown[] }).tentativas).toHaveLength(2);

    expect((await c.palpite({ data: "2026-12-02", modo: "nacional", desafio: 2, dica: true })).status).toBe(409);
    expect((await c.palpite({ data: "2026-12-04", modo: "nacional", desafio: 1, dica: true })).status).toBe(400);
    expect((await (await c.dia()).json() as { data: string }).data).toBe("2026-12-03");
  });
});
