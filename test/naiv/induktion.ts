import type { Naiv } from "./typ.ts";

const BEREICHE = [6, 12, 24, 48, 96];

const naiv: Record<string, Naiv> = {
  // „Mehr Windungen, mehr Spannung“: das Tempo des Magneten wird übersehen
  "induktion-faktor": (w) => Number(w["u"]) * Number(w["a"]),
  // „Jeder Richtungswechsel ist eine Schwingung“: doppelt so viele Umdrehungen
  "drehzahl-fuer-frequenz": (w) => 2 * Number(w["f"]),
  // „Das Verhältnis der Windungen steht umgekehrt“: n₁ durch n₂
  "trafo-sekundaerspannung": (w) => {
    const e = w["e"] as Record<string, number>;
    return Math.round(((e["u1"] as number) * (e["n1"] as number) * 10) / (e["n2"] as number)) / 10;
  },
  "trafo-windungen": (w) => {
    const e = w["e"] as Record<string, number>;
    return Math.round(((e["n1"] as number) * (e["u1"] as number)) / (e["u2"] as number));
  },
  // „Mehr Spannung, mehr Strom“
  "trafo-strom": (w) => {
    const e = w["e"] as Record<string, number>;
    return (Number(w["i"]) * (e["u2"] as number)) / (e["u1"] as number);
  },
  // „Der Messbereich richtet sich nach der Spannung der Quelle“
  "trafo-messbereich": (w) => {
    const e = w["e"] as Record<string, number>;
    return `${BEREICHE.find((b) => b >= (e["u1"] as number))} V`;
  },
  // „MW durch kV gibt A“, ohne die Umrechnung der Einheiten
  leitungsstrom: (w) => Number(w["p"]) / Number(w["u"]),
  // „Doppelte Spannung, halber Verlust“
  "verlust-prozent": (w) => 100 / Number(w["k"]),
};
export default naiv;
