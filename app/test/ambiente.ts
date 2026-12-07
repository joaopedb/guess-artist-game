// Ambiente de teste das rotas: D1 local de verdade (via Wrangler), num diretório temporário.
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getPlatformProxy } from "wrangler";
import type { Env } from "../functions/env";

export async function criarAmbiente() {
  const dir = mkdtempSync(join(tmpdir(), "whosing-d1-"));
  const proxy = await getPlatformProxy<Env>({ persist: { path: dir } });
  const db = proxy.env.DB;
  for (const arquivo of readdirSync("migrations").filter((f) => f.endsWith(".sql")).sort()) {
    const sql = readFileSync(join("migrations", arquivo), "utf8").replace(/--.*$/gm, "");
    const comandos = sql.split(";").map((s) => s.trim()).filter(Boolean);
    await db.batch(comandos.map((c) => db.prepare(c)));
  }
  return {
    env: proxy.env,
    db,
    async fechar() {
      await proxy.dispose();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

export const FAIXAS = Array.from({ length: 8 }, (_, i) => ({
  titulo: `Música secreta ${i + 1}`,
  preview: `https://audio.exemplo/${i + 1}.m4a`,
  capa: `https://capa.exemplo/${i + 1}.jpg`,
}));

/** Catálogo mínimo do Nacional e os 3 Desafios de um dia. Secretos: Legião (1), Titãs (2), Skank (3). */
export async function semear(db: D1Database, data: string) {
  const artistas = [
    ["legiao-urbana", "Legião Urbana", 1985, "DF", "banda", "Rock"],
    ["titas", "Titãs", 1984, "SP", "banda", "Rock"],
    ["skank", "Skank", 1992, "MG", "banda", "Rock"],
    ["anitta", "Anitta", 2012, "RJ", "solo", "Pop"],
  ] as const;
  await db.batch([
    ...artistas.map((a) => db.prepare("INSERT OR IGNORE INTO artistas VALUES ('nacional', ?, ?, ?, ?, ?, ?)").bind(...a)),
    db.prepare("INSERT OR IGNORE INTO distancias VALUES ('nacional', 'titas', 'legiao-urbana', 1)"),
    db.prepare("INSERT OR IGNORE INTO distancias VALUES ('nacional', 'legiao-urbana', 'titas', 1)"),
    ...["legiao-urbana", "titas", "skank"].map((id, i) =>
      db.prepare("INSERT INTO desafios (data, modo, numero, artista_id, ciclo, faixas, cor) VALUES (?, 'nacional', ?, ?, 1, ?, '#c0ffee')")
        .bind(data, i + 1, id, JSON.stringify(FAIXAS)),
    ),
  ]);
}
