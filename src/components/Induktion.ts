// Rechenkern von Induktion.vue und InduktionAufgabe.vue: ein Magnet wird durch eine Spule geschoben, ein Zeiger
// zeigt die Spannung. Längen in cm, Zeiten in s, Spannungen in V. Ohne Zufall; Anzeige und Prüfung rechnen mit
// demselben Code. Das Messgerät schlägt nach rechts aus, wenn der Nordpol voran in die Spule fährt.
import { induktion } from "./Magnet.ts";

/** Wo der Magnet beginnt und endet, wenn er ganz hindurchgeschoben wird (Mitte des Magneten, in cm von der Mitte der Spule). */
export const WEG = 12;
/** Der Zeitschritt, mit dem die Spannung berechnet wird, in s. */
export const DT = 0.01;
export const SKALA = 6;

export interface Lauf {
  windungen: number;
  /** Stärke des Magneten: 1 (schwach) oder 2 (stark). */
  staerke: number;
  /** Dauer des Durchgangs von einem Ende zum anderen in s; 0: der Magnet liegt still. */
  dauer: number;
  /** Welcher Pol vorn fährt: der Zeiger schlägt bei „Nordpol“ nach rechts aus, bei „Südpol“ nach links. */
  voran: "Nordpol" | "Südpol";
}

/** Der Ort des Magneten (cm) nach `ms` Millisekunden Echtzeit auf dem Weg von d0 nach d1 in `dauer` Sekunden, mit gleichbleibender Geschwindigkeit. */
export function ort(d0: number, d1: number, dauer: number, ms: number): number {
  if (dauer <= 0) return d0;
  const t = Math.min(1, Math.max(0, ms / 1000 / dauer));
  return d0 + (d1 - d0) * t;
}

/** Das Tempo des Durchgangs in cm je s. */
export const tempo = (l: Lauf): number => (l.dauer > 0 ? (2 * WEG) / l.dauer : 0);

/** Die Spannung in V zur Zeit t (s) bei einem Durchgang von −WEG nach +WEG. Der Südpol voran kehrt das Vorzeichen um. */
export function spannungBei(l: Lauf, t: number): number {
  if (l.dauer <= 0) return 0;
  const d0 = -WEG + (2 * WEG * t) / l.dauer;
  const d1 = -WEG + (2 * WEG * (t + DT)) / l.dauer;
  const u = induktion(l.windungen, l.staerke, Math.min(d0, WEG), Math.min(d1, WEG), DT);
  return l.voran === "Nordpol" ? u : -u;
}

/** Der Verlauf der Spannung während des ganzen Durchgangs. */
export function verlauf(l: Lauf): { t: number; u: number }[] {
  if (l.dauer <= 0) return [{ t: 0, u: 0 }];
  const n = Math.round(l.dauer / DT);
  return Array.from({ length: n }, (_, k) => ({ t: k * DT, u: spannungBei(l, k * DT) }));
}

/** Der größte Ausschlag nach rechts (positiv) und nach links (negativ) in V. */
const gemerkt = new Map<string, { rechts: number; links: number }>();
export function ausschlaege(l: Lauf): { rechts: number; links: number } {
  const schluessel = `${l.windungen}|${l.staerke}|${l.dauer}|${l.voran}`;
  const bekannt = gemerkt.get(schluessel);
  if (bekannt !== undefined) return bekannt;
  const v = verlauf(l).map((p) => p.u);
  const ergebnis = { rechts: Math.max(0, ...v), links: Math.min(0, ...v) };
  gemerkt.set(schluessel, ergebnis);
  return ergebnis;
}

/** Die größten Ausschläge nur beim Hineinfahren, also in der ersten Hälfte des Durchgangs (der Magnet nähert sich der Mitte der Spule). */
export function beimHineinfahren(l: Lauf): { rechts: number; links: number } {
  const v = verlauf(l)
    .filter((p) => p.t < l.dauer / 2)
    .map((p) => p.u);
  return { rechts: Math.max(0, ...v), links: Math.min(0, ...v) };
}

/** Der Betrag des größten Ausschlags nach rechts. */
export const spitzeRechts = (l: Lauf): number => ausschlaege(l).rechts;

/** Die Spannung beim Bewegen von d0 nach d1 in dt s, wie das Messgerät sie zeigt (mit Vorzeichen). */
export const momentan = (windungen: number, staerke: number, d0: number, d1: number, dt: number): number =>
  dt > 0 ? induktion(windungen, staerke, d0, d1, dt) : 0;
