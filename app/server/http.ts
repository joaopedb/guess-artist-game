import type { Modo } from "../shared/tipos";

export function json(corpo: unknown, status = 200, setCookie?: string): Response {
  const headers: Record<string, string> = { "cache-control": "no-store" };
  if (setCookie) headers["set-cookie"] = setCookie;
  return Response.json(corpo, { status, headers });
}

export const erro = (status: number, codigo: string, setCookie?: string) => json({ erro: codigo }, status, setCookie);

export const ehModo = (v: unknown): v is Modo => v === "nacional" || v === "internacional";
