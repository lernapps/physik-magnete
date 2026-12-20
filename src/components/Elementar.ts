// Rechenkern von Elementarmagnete.vue: Winkel der kleinen Magnete beim Streichen und Schütteln. Ohne Uhr: die
// Komponente gibt die vergangene Zeit in Millisekunden, die Rechnung gibt den Zustand zu dieser Zeit.
import { zufall } from "./Magnet.ts";

/** Wie lange das Streichen dauert, in Millisekunden: der Magnet braucht diese Zeit von links nach rechts. */
export const STREICH_MS = 4000;

/** Der Winkel des Elementarmagneten Nr. i im Durcheinander nach dem n-ten Schütteln, in Grad (0 bis 360). */
export function durcheinander(i: number, schuettel: number): number {
  return zufall(1000 * (schuettel + 1) + i)() * 360;
}

/** Nach dem Streichen zeigen alle Nordseiten nach links: Der Südpol liegt am Ende, an dem der Magnet abhebt. */
export const GEORDNET = 180;

/** Die Spitze des streichenden Magneten (in Spalten) nach `ms` Millisekunden; sie läuft mit der Uhr von −1 bis `spalten`. */
export const spitze = (ms: number, spalten: number): number =>
  -1 + (Math.min(Math.max(ms, 0), STREICH_MS) / STREICH_MS) * (spalten + 1);

const kuerzester = (von: number, nach: number): number => {
  const d = ((((nach - von) % 360) + 540) % 360) - 180;
  return von + d;
};

/**
 * Der Winkel des Elementarmagneten in Spalte `spalte` mit Nr. i. Vor dem Streichen steht er im Durcheinander; hat die
 * Spitze des Magneten die Spalte um eine Spalte passiert, liegt er geordnet.
 */
export function winkel(i: number, spalte: number, schuettel: number, front: number | undefined): number {
  const wirr = durcheinander(i, schuettel);
  if (front === undefined) return wirr;
  const t = Math.min(1, Math.max(0, front - spalte));
  return kuerzester(wirr, GEORDNET) * t + wirr * (1 - t);
}

/** Der Anteil der Elementarmagnete, die geordnet liegen (0 bis 1), zu einer Spitze. */
export const ordnung = (front: number | undefined, spalten: number): number =>
  front === undefined ? 0 : Math.min(1, Math.max(0, front) / spalten);

/** Der Pol, der am Ende entsteht, an dem der Magnet abhebt, wenn man mit dem Pol `pol` streicht. */
export const polAmAbheben = (pol: "Nordpol" | "Südpol"): "Nordpol" | "Südpol" =>
  pol === "Nordpol" ? "Südpol" : "Nordpol";
