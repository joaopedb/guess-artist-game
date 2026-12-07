import {
  ApproximateEqualsIcon, ArrowDownIcon, ArrowUpIcon, CheckIcon, FlameIcon, SnowflakeIcon, ThermometerIcon, XIcon, type Icon,
} from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import type { EstadoPista, Pista as TPista } from "../../shared/tipos";
import s from "./Pista.module.css";

const ICONE: Record<EstadoPista, Icon> = {
  exato: CheckIcon, proximo: ApproximateEqualsIcon, incorreto: XIcon, quente: FlameIcon, morno: ThermometerIcon, frio: SnowflakeIcon,
};
const ROTULO: Record<string, string> = { estreia: "Estreia", origem: "Origem", formacao: "Formação", genero: "Gênero", parecidos: "Parecidos" };

/** Uma Pista: cor + ícone + valor (nunca só cor). O ícone é bold porque o texto é semibold. */
export function Pista({ pista, nova, indice = 0, pequena }: { pista: TPista; nova?: boolean; indice?: number; pequena?: boolean }) {
  const Icone = ICONE[pista.estado];
  const seta = pista.seta === "depois" ? ", o secreto estreou depois" : pista.seta === "antes" ? ", o secreto estreou antes" : "";
  return (
    <div
      className={[s.celula, s[pista.estado], nova && s.nova, pequena && s.pequena].filter(Boolean).join(" ")}
      style={{ "--i": indice } as CSSProperties}
      aria-label={`${ROTULO[pista.coluna] ?? ""}: ${pista.valor} (${pista.estado}${seta})`}
    >
      <Icone weight="bold" size={15} aria-hidden />
      <span>{pista.valor.replace("/", "/\u200b")}</span>
      {pista.seta === "depois" && <ArrowUpIcon weight="bold" size={15} aria-hidden />}
      {pista.seta === "antes" && <ArrowDownIcon weight="bold" size={15} aria-hidden />}
    </div>
  );
}
