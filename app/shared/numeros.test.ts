import { describe, expect, it } from "vitest";
import { numerosDaRevelacao } from "./numeros";

describe("numerosDaRevelacao", () => {
  it("porcentagem de quem acertou e média de tentativas de quem acertou", () => {
    expect(numerosDaRevelacao({ jogaram: 12, acertaram: 9, somaTentativas: 31 })).toEqual({
      jogaram: 12, porcentagem: 75, mediaTentativas: 3.4, poucos: false,
    });
  });

  it("arredonda a porcentagem para inteiro e a média para uma casa", () => {
    const n = numerosDaRevelacao({ jogaram: 9, acertaram: 6, somaTentativas: 20 });
    expect(n.porcentagem).toBe(67);
    expect(n.mediaTentativas).toBe(3.3);
  });

  it("ninguém acertou: 0% e sem média", () => {
    expect(numerosDaRevelacao({ jogaram: 7, acertaram: 0, somaTentativas: 0 })).toEqual({
      jogaram: 7, porcentagem: 0, mediaTentativas: null, poucos: false,
    });
  });

  it("menos de 5 pessoas: marca como poucos (o card não mostra porcentagem)", () => {
    expect(numerosDaRevelacao({ jogaram: 4, acertaram: 4, somaTentativas: 8 }).poucos).toBe(true);
    expect(numerosDaRevelacao({ jogaram: 5, acertaram: 4, somaTentativas: 8 }).poucos).toBe(false);
  });
});
