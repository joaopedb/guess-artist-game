import type { Env } from "../env";

/** GET /api/saude: confirma que as Functions e o D1 estão de pé. */
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const row = await env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
  return Response.json({ ok: row?.ok === 1 });
};
