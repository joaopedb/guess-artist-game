import { diaDoJogo } from "../../shared/dia";
import { estadoPublico } from "../../server/estado";
import { formatoAntigo, type Partida } from "../../shared/partida";
import { ehModo, erro, json } from "../../server/http";
import { buscarDesafios, buscarPartidas, buscarResumos } from "../../server/repositorio";
import { sessaoDa } from "../../server/sessao";
import type { Env } from "../env";

/** GET /api/dia?modo= → estado dos 3 Desafios de hoje para esta sessão. */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const sessao = sessaoDa(request);
  const modo = new URL(request.url).searchParams.get("modo");
  if (!ehModo(modo)) return erro(400, "modo-invalido", sessao.setCookie);

  const data = diaDoJogo(new Date());
  const [desafios, partidas, resumos] = await Promise.all([
    buscarDesafios(env.DB, data, modo),
    buscarPartidas(env.DB, sessao.id, data, modo),
    buscarResumos(env.DB, data, modo),
  ]);
  if (desafios.length === 0) return erro(404, "sem-desafios", sessao.setCookie);

  // Partida em jogo do formato de antes da Dica aparece como nova (o palpite seguinte a sobrescreve).
  const atual = (p: Partida | undefined) => (p && p.status === "jogando" && formatoAntigo(p) ? null : (p ?? null));
  return json({ data, modo, desafios: desafios.map((d) => estadoPublico(d, atual(partidas.get(d.numero)), resumos.get(d.numero))) }, 200, sessao.setCookie);
};
