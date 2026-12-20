import type { Naiv } from "./typ.ts";

const BEREICHE = [6, 12, 24, 48, 96];

const naiv: Record<string, Naiv> = {
  // „Mehr Windungen, mehr Spannung“: das Tempo des Magneten wird übersehen
  "induktion-faktor": (w) => Number(w["u"]) * Number(w["a"]),
  // „Die Zahl der Schwingungen ist die Zahl der Umdrehungen“: der Kommutator wird übersehen
  "drehzahl-fuer-frequenz": (w) => Number((w["e"] as Record<string, number>)["f"]),
  // „Das Verhältnis der Windungen steht umgekehrt“: n₁ durch n₂
  "trafo-sekundaerspannung": (w) => {
    const e = w["e"] as Record<string, number>;
    return Math.round(((e["u1"] as number) * (e["n1"] as number) * 10) / (e["n2"] as number)) / 10;
  },
  // „Ein Trafo wandelt jede Spannung um“: das Windungsverhältnis gilt auch bei Gleichspannung
  "trafo-art": (w) => {
    const e = w["e"] as Record<string, number>;
    return Math.round(((e["u1"] as number) * (e["n2"] as number) * 10) / (e["n1"] as number)) / 10;
  },
  // „Mehr Windungen, mehr Strom“
  "trafo-strom-windungen": (w) => (Number(w["i"]) * Number(w["n2"])) / Number(w["n1"]),
  // „Der Messbereich richtet sich nach der Spannung der Quelle“
  "trafo-messbereich": (w) => {
    const e = w["e"] as Record<string, number>;
    return `${BEREICHE.find((b) => b >= (e["u1"] as number))} V`;
  },
  // „Doppelte Spannung, halber Verlust“
  "verlust-prozent": (w) => 100 / Number(w["k"]),
};
export default naiv;
