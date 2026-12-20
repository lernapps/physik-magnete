// Rechenkern von Trafo.vue: der ideale Transformator. Spannungen in V, Zeiten in s, Windungen als Zahl.
// Ein Transformator arbeitet nur mit Wechselspannung: Eine Gleichspannung erzeugt nur beim Einschalten einen kurzen
// Spannungsstoß in der Sekundärspule, danach ist die Spannung null. Anzeige und Prüfung rechnen mit diesem Code.

export type Art = "wechsel" | "gleich";

export const WINDUNGEN_1 = [100, 200, 400] as const;
export const WINDUNGEN_2 = [100, 200, 400, 800] as const;
export const SPANNUNGEN = [6, 12, 24] as const;
/** Die Messbereiche des Voltmeters an der Sekundärspule in V. */
export const BEREICHE = [6, 12, 24, 48, 96] as const;

/** Die Spannung an der Sekundärspule: U₂ = U₁ · n₂ : n₁. */
export const sekundaer = (u1: number, n1: number, n2: number): number => (u1 * n2) / n1;

/** Der Strom in der Sekundärspule bei gleicher Leistung (ohne Verluste): U₁ · I₁ = U₂ · I₂. */
export const strom2 = (u1: number, i1: number, n1: number, n2: number): number => (u1 * i1) / sekundaer(u1, n1, n2);

/** Der kleinste Messbereich, der die Spannung zeigt (größer oder gleich); sonst der größte. */
export const bereichFuer = (u: number): number =>
  BEREICHE.find((b) => b >= u) ?? (BEREICHE[BEREICHE.length - 1] as number);

/** Teilung und Beschriftung der Skala je Messbereich. */
export function skala(bereich: number): { teilung: number; zahlen: number } {
  return { teilung: bereich / 12, zahlen: bereich / 3 };
}

/** Wie lange der Spannungsstoß nach dem Einschalten einer Gleichspannung abklingt (Zeitkonstante in s). */
export const ABKLINGEN = 0.08;

/**
 * Die Spannung an der Sekundärspule zur Zeit t nach dem Einschalten (s). Wechselspannung: gleichbleibend (als
 * Effektivwert). Gleichspannung: ein Stoß, der in einem Augenblick abklingt, danach null.
 */
export function sekundaerBei(art: Art, u1: number, n1: number, n2: number, t: number): number {
  const u2 = sekundaer(u1, n1, n2);
  if (art === "wechsel") return u2;
  return t < 0 ? 0 : u2 * Math.exp(-t / ABKLINGEN);
}

/** Nach dieser Zeit (s) ist der Stoß einer Gleichspannung praktisch vorbei. */
export const STOSS_ENDE = 0.6;
