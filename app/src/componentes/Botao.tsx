import type { ButtonHTMLAttributes } from "react";
import s from "./Botao.module.css";

export function Botao({ primario, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { primario?: boolean }) {
  return <button {...props} className={[s.btn, primario && s.primario, className].filter(Boolean).join(" ")} />;
}
