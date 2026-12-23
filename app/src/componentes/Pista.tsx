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
      style={{ "--i": indice } as CSSProperties}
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

/** O que uma Dica revelou: marca-texto amarelo, nunca o verde de acerto. */
export function PistaDica({ coluna, valor, nova }: { coluna: string; valor: string; nova?: boolean }) {
  return (
    <div className={[s.celula, s.dica, nova && s.nova].filter(Boolean).join(" ")} role="img" aria-label={`${coluna}: ${valor}, revelado por Dica`}>
      <small className={s.selo}>Dica</small>
      <small className={s.colunaCelular}>{coluna}</small>
      <span className={s.valor}>{valor.replace("/", "/\u200b")}</span>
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

/** Célula sem valor: a Dica não revela essa coluna, ela já foi acertada, ou não existe numa partida antiga. */
export function PistaVazia({ motivo, coluna, texto }: { motivo: string; coluna?: string; texto?: string }) {
  return (
    <div className={`${s.celula} ${s.vazia}`} role="img" aria-label={motivo}>
      {coluna && texto && <small className={s.colunaCelular}>{coluna}</small>}
      {texto && <small>{texto}</small>}
    </div>
  );
}
