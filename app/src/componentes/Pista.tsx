import { ApproximateEqualsIcon, ArrowDownIcon, ArrowUpIcon, CheckIcon, XIcon, type Icon } from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import type { EstadoPista, Pista as TPista } from "../../shared/tipos";
import { rotuloDaColuna } from "../logica/colunas";
import s from "./Pista.module.css";

const ICONE: Record<EstadoPista, Icon> = { exato: CheckIcon, proximo: ApproximateEqualsIcon, incorreto: XIcon };

const SETA: Record<string, Record<"cima" | "baixo", string>> = {
  decada: { cima: ", o secreto é de uma década depois", baixo: ", o secreto é de uma década antes" },
  popularidade: { cima: ", o secreto é mais popular", baixo: ", o secreto é menos popular" },
};

/** Uma Pista: cor + ícone + valor (nunca só cor). O ícone é bold porque o texto é semibold. */
export function Pista({ pista, nova, indice = 0, pequena }: { pista: TPista; nova?: boolean; indice?: number; pequena?: boolean }) {
  // Partidas antigas guardam estados que não existem mais (Quente/Morno/Frio): mostram como incorreto.
  const estado: EstadoPista = pista.estado in ICONE ? pista.estado : "incorreto";
  const Icone = ICONE[estado];
  const seta = pista.seta ? (SETA[pista.coluna]?.[pista.seta] ?? "") : "";
  return (
    <div
      className={[s.celula, s[estado], nova && s.nova, pequena && s.pequena].filter(Boolean).join(" ")}
      style={{ "--i": indice } as CSSProperties}
      role="img" // aria-label em div genérica é ignorado por leitores de tela no modo de leitura
      aria-label={`${rotuloDaColuna(pista.coluna)}: ${pista.valor} (${estado}${seta})`}
    >
      <Icone weight="bold" size={15} aria-hidden />
      <span>{pista.valor.replace("/", "/\u200b")}</span>
      {pista.seta === "cima" && <ArrowUpIcon weight="bold" size={15} aria-hidden />}
      {pista.seta === "baixo" && <ArrowDownIcon weight="bold" size={15} aria-hidden />}
    </div>
  );
}

/** Coluna da linha de Dicas que uma Dica ainda pode revelar: leva o nome da coluna (no celular não há cabeçalho). */
export function PistaOculta({ coluna }: { coluna: string }) {
  return (
    <div className={`${s.celula} ${s.oculta}`} role="img" aria-label={`${coluna}: ainda não revelado`}>
      <span>{coluna} ?</span>
    </div>
  );
}

/** Célula sem nada a mostrar: a Dica não revela essa coluna, ou ela não existe numa partida antiga. */
export function PistaVazia({ motivo }: { motivo: string }) {
  return <div className={`${s.celula} ${s.vazia}`} role="img" aria-label={motivo} />;
}
