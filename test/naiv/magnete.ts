import type { Naiv, Wert } from "./typ.ts";

const gegen = (p: string): string => (p === "Nordpol" ? "Südpol" : "Nordpol");

const naiv: Record<string, Naiv> = {
  // „Gleich und gleich gesellt sich gern“: gleiche Pole ziehen sich an, ungleiche stoßen sich ab
  "kette-aus-drei-magneten": (w) => {
    const e = w["e"] as Record<string, Wert>;
    const n = Number(e["n"]);
    const rel = e["rel"] as string[];
    const [gm, gs] = e["g"] as number[];
    const bekannt = new Map<string, string>([[`${gm}|${gs}`, e["pol"] as string]]);
    // vom gegebenen Ende aus die Kette ablaufen, mit der verkehrten Regel
    for (let schritt = 0; schritt < 4 * n; schritt++)
      for (const [k, v] of Array.from(bekannt)) {
        const [m, s] = k.split("|").map(Number) as [number, number];
        bekannt.set(`${m}|${1 - s}`, bekannt.get(`${m}|${1 - s}`) ?? gegen(v));
        const nb = s === 1 && m + 1 < n ? m + 1 : s === 0 && m > 0 ? m - 1 : -1;
        if (nb < 0) continue;
        const an = rel[Math.min(m, nb)] === "ziehen sich an";
        bekannt.set(`${nb}|${1 - s}`, bekannt.get(`${nb}|${1 - s}`) ?? (an ? v : gegen(v)));
      }
    const [f1, f2] = e["f"] as number[][];
    return `${bekannt.get((f1 as number[]).join("|"))} und ${bekannt.get((f2 as number[]).join("|"))}`;
  },
  // „Am Ende, an dem man abhebt, bleibt der Pol, mit dem man gestrichen hat“: an jedem Strich der andere Pol
  "pol-beim-streichen": (w) => {
    const e = w["e"] as Record<string, Wert>;
    let links = "kein Pol";
    const folge = (e["schritte"] as string[]).map((schritt) => {
      const [p, weg] = schritt.split(" ");
      if (weg === undefined) links = "kein Pol";
      else {
        const pol = p === "Nordpol" || p === "Südpol" ? p : "Nordpol";
        // richtig: links liegt bei „lr“ der Pol des Magneten; naiv umgekehrt
        links = weg === "lr" ? gegen(pol) : pol;
      }
      return links;
    });
    return folge.join(", ");
  },
};
export default naiv;
