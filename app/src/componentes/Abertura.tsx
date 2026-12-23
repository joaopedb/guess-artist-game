/** Tela de abertura enquanto o dia carrega: a mesma marcação que o index.html mostra antes do JS (o CSS está embutido lá), para a troca não piscar. */
export function Abertura() {
  return (
    <div className="abertura" role="status" aria-label="Carregando o WhoSing">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="10" fill="#fbd530" />
        <path d="M7 17 L13.5 47 L20 26 L26.5 47 L33 17" fill="none" stroke="#26231b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M55 21.5 C51.5 16.5 39.5 16 39.5 24.5 C39.5 32.5 55.5 29.5 55.5 39 C55.5 48 42 48.5 38 42.5" fill="none" stroke="#c8102e" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <span className="abertura-barra">
        <i />
      </span>
    </div>
  );
}
