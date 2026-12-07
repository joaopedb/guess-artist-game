/** Compartilha um texto: no celular, abre o menu do sistema (WhatsApp etc.); no computador, copia.
 *  Devolve o aviso a mostrar, ou null quando não há o que avisar (menu do sistema usado ou fechado). */
export async function compartilharTexto(texto: string): Promise<string | null> {
  const celular = matchMedia("(pointer: coarse)").matches;
  if (celular && navigator.share) {
    try {
      await navigator.share({ text: texto });
      return null;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return null; // a pessoa fechou o menu
    }
  }
  try {
    await navigator.clipboard.writeText(texto);
    return "Resumo copiado!";
  } catch {
    return "Não deu para copiar automaticamente.";
  }
}
