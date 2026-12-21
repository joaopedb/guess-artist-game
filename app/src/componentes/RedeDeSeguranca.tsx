import { Component, type ReactNode } from "react";

/** Se algum componente quebrar, mostra um aviso em vez de deixar a página em branco. */
export class RedeDeSeguranca extends Component<{ children: ReactNode }, { erro: boolean }> {
  state = { erro: false };

  static getDerivedStateFromError() {
    return { erro: true };
  }

  componentDidCatch(erro: unknown) {
    console.error(erro);
  }

  render() {
    if (!this.state.erro) return this.props.children;
    return (
      <div role="alert" style={{ maxWidth: 420, margin: "20vh auto", padding: 24, textAlign: "center" }}>
        <p style={{ fontWeight: 600, fontSize: 18 }}>Algo deu errado por aqui.</p>
        <p style={{ color: "var(--muted)" }}>Recarregue a página para continuar jogando.</p>
        <button
          onClick={() => location.reload()}
          style={{ marginTop: 12, padding: "12px 20px", borderRadius: 999, background: "var(--accent)", color: "#fff", fontWeight: 600 }}
        >
          Recarregar
        </button>
      </div>
    );
  }
}
