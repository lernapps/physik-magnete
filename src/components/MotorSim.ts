// Rechenkern von MotorGenerator.vue und MotorAufgabe.vue: eine Leiterschleife im Feld zwischen Nordpol (links) und
// Südpol (rechts). Blick entlang der Drehachse; das Feld B zeigt nach rechts. Der Winkel θ gilt für die Seite A der
// Schleife, die andere Seite liegt gegenüber. θ = 0: die Schleife liegt waagerecht, ihre Ebene liegt parallel zum
// Feld. Zeiten in s, Spannungen in V. Ohne Zufall, feste Zeitschritte: Anzeige und Prüfung rechnen mit diesem Code.

/** Der feste Zeitschritt der Rechnung in s. */
export const DT = 0.002;

export type Umpoler = "kommutator" | "ringe";

/** Die Drehzahl, bei der der Generator die Spitzenspannung SPITZE zeigt, in Umdrehungen je Sekunde. */
export const SPITZE_BEI = 1;
/** Die Spitzenspannung des Generators bei einer Umdrehung je Sekunde, in V. */
export const SPITZE = 4;

/** Die Spannung des Generators beim Winkel θ (in Grad) und der Drehzahl f (Umdrehungen je Sekunde): U = U₀ · cos θ. */
export function spannung(umpoler: Umpoler, winkel: number, drehzahl: number): number {
  const c = Math.cos((winkel * Math.PI) / 180);
  return SPITZE * (drehzahl / SPITZE_BEI) * (umpoler === "ringe" ? c : Math.abs(c));
}

/** Das Vorzeichen der Kraft auf die Seite A: Strom aus dem Bild gibt Kraft nach oben. */
export const stromSeiteA = (umpoler: Umpoler, winkel: number, polung: 1 | -1): 1 | -1 => {
  const c = Math.cos((winkel * Math.PI) / 180);
  // Kommutator: Die Seite in der rechten Hälfte führt immer Strom aus dem Bild (bei Polung 1)
  return (umpoler === "kommutator" && c < 0 ? -polung : polung) as 1 | -1;
};

/** Das Drehmoment (gegen den Uhrzeigersinn positiv) in willkürlichen Einheiten: τ = Strom · cos θ. */
export function drehmoment(umpoler: Umpoler, winkel: number, polung: 1 | -1): number {
  const c = Math.cos((winkel * Math.PI) / 180);
  return stromSeiteA(umpoler, winkel, polung) * c;
}

export interface Zustand {
  /** Winkel in Grad (nicht begrenzt) und Winkelgeschwindigkeit in Grad je Sekunde. */
  winkel: number;
  tempo: number;
  /** vergangene Zeit in s */
  t: number;
}

/** Antrieb in Grad je s² und Reibung je s: mit Kommutator stellt sich etwa 1,2 Umdrehungen je Sekunde ein. */
const ANTRIEB = 680;
const REIBUNG = 1;

export const start = (winkel = 30): Zustand => ({ winkel, tempo: 0, t: 0 });

/** Ein Schritt des Motors: θ'' = Antrieb · τ(θ) − Reibung · θ'. */
export function schritt(z: Zustand, umpoler: Umpoler, polung: 1 | -1): Zustand {
  const a = ANTRIEB * drehmoment(umpoler, z.winkel, polung) - REIBUNG * z.tempo;
  const tempo = z.tempo + a * DT;
  return { winkel: z.winkel + tempo * DT, tempo, t: z.t + DT };
}

/**
 * Der Zustand des Motors nach `ms` Millisekunden Echtzeit: die Rechnung schreitet mit der Uhr voran, eine Sekunde der
 * Uhr ist eine Sekunde der Rechnung.
 */
export function lauf(umpoler: Umpoler, polung: 1 | -1, ms: number, winkel = 30): Zustand {
  let z = start(winkel);
  const n = Math.floor(ms / 1000 / DT + 1e-9);
  for (let k = 0; k < n; k++) z = schritt(z, umpoler, polung);
  return z;
}

/** Drehzahl in Umdrehungen je Sekunde. */
export const umdrehungen = (z: Zustand): number => z.tempo / 360;

/** Der Winkel des Generators zur Zeit t bei gleichmäßigem Drehen mit der Drehzahl f. */
export const generatorWinkel = (t: number, drehzahl: number, start0 = 0): number => start0 + 360 * drehzahl * t;
