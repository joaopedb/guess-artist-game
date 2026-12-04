// Fonte única: geografia.json, lida também pela curadoria (Python) no `validar`.
import dados from "./geografia.json";

export type Continente = "América do Norte" | "América Central e Caribe" | "América do Sul" | "Europa" | "África" | "Ásia" | "Oceania";

/** Região de cada UF (para o 🟡 da coluna Estado no Nacional). */
export const REGIAO_DA_UF: Readonly<Record<string, string>> = dados.regiaoDaUf;

/** País (código ISO 3166-1 alfa-2, como vem do MusicBrainz) → nome em português e continente.
 *  A curadoria só aceita países desta tabela; para incluir um novo, acrescente em geografia.json. */
export const PAISES: Readonly<Record<string, { nome: string; continente: Continente }>> = dados.paises as Record<
  string,
  { nome: string; continente: Continente }
>;
