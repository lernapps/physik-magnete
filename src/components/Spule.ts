// Rechenkern von Spule.vue und SpuleAufgabe.vue: der Elektromagnet mit Büroklammern und die Kompassnadel daneben.
// Anzeige und Prüfung rechnen mit diesem Code. Die Spule liegt waagerecht, ihre Mitte bei (0 | 0,6); Norden ist oben.
import { feld, spule } from "./Magnet.ts";
import type { Vek } from "./Magnet.ts";

/** Wie viel stärker der Eisenkern den Elektromagneten macht (im Modell dieser Seite). */
export const KERN_FAKTOR = 3;
/** Büroklammern je Windung mal Ampere (ohne Kern): 6 Windungen bei 1 A halten eine; doppelt so viel, doppelt so viele. */
export const HALTE_TEILER = 6;
/** Die wählbaren Windungen und Stromstärken. */
export const WINDUNGEN = [6, 12, 24] as const;
export const STROEME = [0, 1, 2] as const;

export interface Aufbau {
  windungen: number;
  /** Stromstärke in A, größer oder gleich 0. */
  strom: number;
  /** Strom von + links durch die Spule (1) oder umgekehrt (−1). */
  richtung: 1 | -1;
  kern: boolean;
}

/** Die Zahl der Büroklammern, die der Elektromagnet hält. */
export const klammern = (a: Aufbau): number =>
  Math.round((a.windungen * a.strom * (a.kern ? KERN_FAKTOR : 1)) / HALTE_TEILER);

/** Die Stärke des Elektromagneten: Windungen mal Strom, mal Kernfaktor. Gleiche Werte halten gleich viele Klammern. */
export const staerke = (a: Aufbau): number => a.windungen * a.strom * (a.kern ? KERN_FAKTOR : 1);

/** Der Ort der Kompassnadel über der Spule. */
export const KOMPASS: Vek = { x: 0, y: -1.9 };
const MITTE_Y = 0.6;

const bezugFeld = (): Vek => feld(spule({ windungen: 8, strom: 1, y: MITTE_Y }), KOMPASS);

/**
 * Die Richtung der Nadel in Grad (0 = nach rechts, gegen den Uhrzeigersinn). Ohne Strom zeigt sie nach oben (Norden).
 * Das Feld der Spule wird zum Feld der Erde addiert; es ist bei 12 Windungen und 1 A ebenso stark wie das der Erde.
 */
export function nadelWinkel(a: Aufbau): number {
  const b = bezugFeld();
  const f = (a.richtung * staerke(a)) / 12;
  const erde = Math.hypot(b.x, b.y);
  const x = b.x * f;
  const y = b.y * f + erde;
  return (Math.atan2(y, x) * 180) / Math.PI;
}

/** Der Nordpol der Spule: rechts (1) oder links (−1); ohne Strom 0. */
export const nordSeite = (a: Aufbau): number => (a.strom === 0 ? 0 : a.richtung);

/** Die Richtung der Stromstärke in den vorderen Drähten: nach unten (1) oder nach oben (−1). Bei Strom von + links nach unten. */
export const frontRichtung = (a: Aufbau): number => a.richtung;
