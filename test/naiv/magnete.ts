import type { Naiv } from "./typ.ts";

const gegen = (p: string): string => (p === "Nordpol" ? "Südpol" : "Nordpol");

const naiv: Record<string, Naiv> = {
  // „Gleich und gleich gesellt sich gern“: gleiche Pole ziehen sich an, ungleiche stoßen sich ab
  "kette-aus-drei-magneten": (w) => {
    const e = w["e"] as Record<string, string>;
    const links = e["l1"] === "ziehen sich an" ? (e["a"] as string) : gegen(e["a"] as string);
    const rechts = gegen(links);
    const c = e["l2"] === "ziehen sich an" ? rechts : gegen(rechts);
    return `B rechts: ${rechts}, C links: ${c}`;
  },
};
export default naiv;
