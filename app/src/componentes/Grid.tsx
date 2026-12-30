import { CheckIcon, LightbulbIcon, MusicNotesIcon } from "@phosphor-icons/react";
import type { EstadoDesafio } from "../../shared/api";
import type { Coluna, Modo } from "../../shared/tipos";
import { COLUNAS, rotuloDaColuna } from "../logica/colunas";
import s from "./Grid.module.css";
import { Pista, PistaVazia } from "./Pista";

/** Colunas que uma Dica pode revelar, na ordem da ficha; a Popularidade não entra e o lugar dela é da inicial. */
const CAMPOS_DA_DICA: Coluna[] = ["genero", "origem", "formacao", "decada"];

/**
 * As cifras: a ficha de Dicas no topo (se houver) e os palpites do mais recente para o mais antigo, sem linhas vazias.
 * Pular não gera linha. O que a Dica revelou fica em marca-texto, para nunca parecer um acerto.
 */
export function Grid({ desafio, modo, nomes, novaLinha }: { desafio: EstadoDesafio; modo: Modo; nomes: Map<string, string>; novaLinha: boolean }) {
  const linhas = desafio.tentativas.flatMap((t) => (t.tipo === "palpite" ? [t] : []));
  const dicas = new Map(desafio.tentativas.flatMap((t) => (t.tipo === "dica" && t.coluna !== "inicial" ? [[t.coluna as string, t.valor]] : [])));
  const inicial = desafio.tentativas.find((t) => t.tipo === "dica" && t.coluna === "inicial")?.valor;
  const ultimaJogada = desafio.tentativas.at(-1); // só ela anima
  // Colunas que o jogador já acertou num palpite, com o valor: a ficha mostra o que ele já sabe em vez de pedir "?".
  const verdes = new Map(linhas.flatMap((l) => l.pistas.filter((p) => p.estado === "exato").map((p) => [p.coluna as string, p.valor] as const)));
  if (linhas.length === 0 && dicas.size === 0 && !inicial) {
    return (
      <div className={s.vazio}>
        <MusicNotesIcon size={30} aria-hidden />
        <p>
          Toque o primeiro player e adivinhe o artista.
        </p>
      </div>
    );
  }
  const ultimaDica = novaLinha && ultimaJogada?.tipo === "dica" ? ultimaJogada.coluna : undefined;
  return (
    <>
      {(dicas.size > 0 || inicial) && (
        // Ingresso com canhoto: o corpo traz as quatro colunas; a inicial é o canhoto, do outro lado do picote.
        // A ficha só entra animada quando a primeira Dica acaba de sair (não a cada recarga).
        <section className={`${s.ficha} ${ultimaDica && dicas.size + (inicial ? 1 : 0) === 1 ? s.bilheteria : ""}`} aria-labelledby="titulo-dicas">
          <div className={s.corpo}>
          <h3 id="titulo-dicas" className={s.fichaTitulo}>
            <LightbulbIcon weight="fill" size={16} aria-hidden /> Dicas
          </h3>
          <dl className={s.campos}>
            {CAMPOS_DA_DICA.map((c) => {
              const valor = dicas.get(c);
              const acertado = verdes.get(c);
              const texto = valor ?? acertado;
              const longo = texto !== undefined && texto.length > 10;
              return (
                <div key={c} className={s.campo}>
                  <dt>{rotuloDaColuna(c, modo)}</dt>
                  {valor !== undefined ? (
                    <dd className={longo ? s.longo : undefined}>
                      <span className={`${s.marcado} ${ultimaDica === c ? s.passada : ""}`}>{paraFicha(valor)}</span>
                      <span className="oculto">, revelado por Dica</span>
                    </dd>
                  ) : acertado !== undefined ? (
                    <dd className={`${s.acertado} ${longo ? s.longo : ""}`}>
                      <CheckIcon weight="bold" size={14} aria-hidden className={s.check} />
                      {paraFicha(acertado)}
                      <span className="oculto">, já acertou num palpite</span>
                    </dd>
                  ) : (
                    <dd className={s.falta}>
                      <span aria-hidden>?</span>
                      <span className="oculto">falta revelar</span>
                    </dd>
                  )}
                </div>
              );
            })}
          </dl>
          </div>
          <div className={s.canhoto}>
          <dl className={s.campos}>
            <div className={`${s.campo} ${s.campoInicial}`}>
              <dt>Inicial</dt>
              {inicial ? (
                <dd className={s.inicial}>
                  {/* o carimbo só anima quando a inicial acabou de sair, não a cada recarga */}
                  <b role="img" aria-label={`Começa com ${inicial}`} className={ultimaDica === "inicial" ? s.carimbando : undefined}>
                    {inicial}…
                  </b>
                </dd>
              ) : (
                <dd className={s.falta}>
                  <span aria-hidden>?</span>
                  <span className="oculto">falta revelar</span>
                </dd>
              )}
            </div>
          </dl>
          <p className={s.serie} aria-hidden>Vale 1 artista</p>
          </div>
        </section>
      )}
      {linhas.length > 0 && (
      <div className={s.grid}>
        <div className={s.cabecalho} aria-hidden>
          <span>Artista</span>
          {COLUNAS.map((c) => (
            <span key={c}>{rotuloDaColuna(c, modo)}</span>
          ))}
        </div>
        {linhas
          .map((l, i) => ({ l, i }))
          .reverse()
          .map(({ l, i }) => {
            const nova = novaLinha && ultimaJogada?.tipo === "palpite" && i === linhas.length - 1;
            return (
              <div className={`${s.linha} ${nova ? s.entrando : ""}`} key={l.artistaId}>
                <div className={s.nome}>
                  <b>{nomes.get(l.artistaId) ?? l.artistaId}</b>
                  <small className="num">{i + 1}º palpite</small>
                </div>
                {COLUNAS.map((c, j) => {
                  // Por coluna, não pela ordem gravada: partidas antigas têm colunas que saíram (Estreia, Parecidos).
                  const p = l.pistas.find((x) => x.coluna === c);
                  return p ? <Pista key={c} pista={p} nova={nova} indice={j} /> : <PistaVazia key={c} motivo={`${rotuloDaColuna(c, modo)}: sem pista`} nova={nova} indice={j} />;
                })}
              </div>
            );
          })}
      </div>
      )}
    </>
  );
}

/** Valor na ficha: maiúscula inicial (os dados vêm em minúscula: "banda") e ponto de quebra depois da barra ("Pagode/Samba"). */
function paraFicha(v: string): string {
  const t = v.charAt(0).toUpperCase() + v.slice(1);
  return t.replaceAll("/", "/\u200b");
}
