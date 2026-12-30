import { ApproximateEqualsIcon, ArrowDownIcon, ArrowUpIcon, CheckIcon, XIcon, type Icon } from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import type { EstadoPista, Pista as TPista } from "../../shared/tipos";
import { rotuloDaColuna } from "../logica/colunas";
import s from "./Pista.module.css";

/** Os cards de um palpite novo aparecem um por um, para o jogador ler cada Pista com calma. */
const INTERVALO_MS = 600;
const DURACAO_MS = 600; // igual à animação .nova (destacar) em Pista.module.css

/** Quanto tempo a linha de um palpite novo leva para revelar todos os cards (0 com movimento reduzido). */
export function tempoParaRevelar(cards: number): number {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  return (cards - 1) * INTERVALO_MS + DURACAO_MS;
}

const atraso = (nova: boolean | undefined, indice: number): CSSProperties | undefined =>
  nova ? { animationDelay: `${indice * INTERVALO_MS}ms` } : undefined;

const ICONE: Record<EstadoPista, Icon> = { exato: CheckIcon, proximo: ApproximateEqualsIcon, incorreto: XIcon };

const SETA: Record<string, Record<"cima" | "baixo", string>> = {
  decada: { cima: ", o secreto é de uma década depois", baixo: ", o secreto é de uma década antes" },
  popularidade: { cima: ", o secreto é mais popular", baixo: ", o secreto é menos popular" },
};
/** A seta da Década também em palavra, para não depender de decifrar o ícone. */
const PALAVRA: Record<string, Record<"cima" | "baixo", string>> = {
  decada: { cima: "depois", baixo: "antes" },
  // Popularidade não: o valor já diz ("Menos popular").
};

/** Uma Pista de palpite: cor + ícone + valor (nunca só cor); Década e Popularidade dizem a direção em palavra. */
export function Pista({ pista, nova, indice = 0, pequena }: { pista: TPista; nova?: boolean; indice?: number; pequena?: boolean }) {
  // Partidas antigas guardam estados que não existem mais (Quente/Morno/Frio): mostram como incorreto.
  const estado: EstadoPista = pista.estado in ICONE ? pista.estado : "incorreto";
  const Icone = ICONE[estado];
  const seta = pista.seta ? (SETA[pista.coluna]?.[pista.seta] ?? "") : "";
  const palavra = pista.seta ? PALAVRA[pista.coluna]?.[pista.seta] : undefined;
  const Seta = pista.seta === "cima" ? ArrowUpIcon : ArrowDownIcon;
  return (
    <div
      className={[s.celula, s[estado], nova && s.nova, pequena && s.pequena].filter(Boolean).join(" ")}
      style={atraso(nova, indice)}
      role="img" // aria-label em div genérica é ignorado por leitores de tela no modo de leitura
      aria-label={`${rotuloDaColuna(pista.coluna)}: ${pista.valor} (${estado}${seta})`}
    >
      {pista.seta && palavra ? (
        <span className={s.direcao}>
          <Seta weight="bold" size={14} aria-hidden />
          {palavra}
        </span>
      ) : !pista.seta ? (
        <Icone weight="bold" size={15} aria-hidden />
      ) : null}
      {/* sem palavra (Popularidade), a seta vai na mesma linha do valor */}
      <span className={s.valor}>
        {pista.seta && !palavra && <Seta weight="bold" size={13} aria-hidden className={s.setaInline} />}
        {pista.valor.replace("/", "/\u200b")}
      </span>
    </div>
  );
}

/** Célula de palpite sem Pista naquela coluna. */
export function PistaVazia({ motivo, nova, indice = 0 }: { motivo: string; nova?: boolean; indice?: number }) {
  return <div className={[s.celula, s.vazia, nova && s.nova].filter(Boolean).join(" ")} style={atraso(nova, indice)} role="img" aria-label={motivo} />;
}
