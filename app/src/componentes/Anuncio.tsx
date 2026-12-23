import site from "../../site.json";
import l from "./Layout.module.css";

/**
 * Espaço do AdSense: trilho de 300×600 ao lado do jogo no PC (160×600 em telas médias) e faixa abaixo do tabuleiro no celular.
 * Só aparece quando site.json tem "adsense"; em desenvolvimento mostra a reserva para conferir o layout.
 */
export function Anuncio() {
  const configurado = Boolean((site as { adsense?: string | null }).adsense);
  if (!configurado && !import.meta.env.DEV) return null;
  return (
    <aside className={l.anuncio} aria-label="Publicidade">
      <p className={l.anuncioRotulo}>Publicidade</p>
      <div className={l.anuncioEspaco}>{configurado ? null : "Reserva do anúncio (só em desenvolvimento)"}</div>
    </aside>
  );
}
