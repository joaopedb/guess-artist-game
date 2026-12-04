const NOME = "sessao";
const UM_ANO = 60 * 60 * 24 * 365;

/** Sessão anônima: um ID aleatório em cookie. Devolve o ID e, se ela acabou de ser criada, o cabeçalho Set-Cookie. */
export function sessaoDa(request: Request): { id: string; setCookie?: string } {
  const existente = request.headers.get("cookie")?.match(/(?:^|;\s*)sessao=([\w-]{20,})/)?.[1];
  if (existente) return { id: existente };
  const id = crypto.randomUUID();
  return { id, setCookie: `${NOME}=${id}; Path=/; Max-Age=${UM_ANO}; HttpOnly; Secure; SameSite=Lax` };
}
