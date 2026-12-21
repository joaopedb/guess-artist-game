import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { RedeDeSeguranca } from "./componentes/RedeDeSeguranca";
import "./styles/global.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RedeDeSeguranca>
      <App />
    </RedeDeSeguranca>
  </StrictMode>,
);
