import type { Naiv } from "./typ.ts";

const BEREICHE = [6, 12, 24, 48, 96];

const naiv: Record<string, Naiv> = {
  // Dreisatz mit Windungen und Tempo („Fahrraddynamo: schneller ist heller“); Pol und Stärke des Magneten übersehen
  "induktion-faktor": (w) => (Number(w["u"]) * Number(w["n"]) * 4) / 300 / Number(w["t"]),
  // „Die Zahl der Schwingungen ist die Zahl der Umdrehungen“: der Kommutator wird übersehen
  "drehzahl-fuer-frequenz": (w) => Number((w["e"] as Record<string, number>)["f"]),
  // Dreisatz „Wert mal n₂ durch n₁“ für jede Frage: übersieht Gleichspannung, Strom und Leistung
  "trafo-sekundaerspannung": (w) => Number((w["e"] as Record<string, number>)["dreisatz"]),
  // „Der Messbereich richtet sich nach der Spannung der Quelle“
  "trafo-messbereich": (w) => {
    const e = w["e"] as Record<string, number>;
    return `${BEREICHE.find((b) => b >= (e["u1"] as number))} V`;
  },
  // „Doppelte Spannung, halber Verlust“
  "verlust-prozent": (w) => 100 / Number((w["e"] as Record<string, number>)["f"]),
};
export default naiv;
