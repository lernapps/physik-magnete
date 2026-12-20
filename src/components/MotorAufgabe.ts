// Die Logik von MotorAufgabe.vue: Kraft auf einen Leiter im Feld und Spannungskurven von Generatoren. Rein und
// deterministisch: gleicher Seed, gleiche Aufgabe. Die Zahlen und Pole stehen in der Zeichnung, nicht im Aufgabentext.
import { wahl, zufall } from "./Magnet.ts";

export type Art = "kraft" | "kurve";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** Die Id der gewählten Option. */
export type Answer = string;

export type Seite = "links" | "rechts" | "oben" | "unten";

export interface Task {
  art: Art;
  optionen: { id: string; text: string }[];
  richtig: string;
  naiv: string;
  /** kraft: wo der Nordpol liegt und ob der Strom aus dem Bild (1) oder in das Bild (−1) fließt. */
  nordSeite: Seite;
  strom: 1 | -1;
  /** kurve: der Aufbau, die Art der Kurve und ihre Periode in s. */
  umpoler: "kommutator" | "ringe";
  periode: number;
  daten: Record<string, number | string>;
}

// ---------------------------------------------------------------------------------------------------------------
// kraft: Strom im Leiter, Nordpol auf einer Seite; wohin zeigt die Kraft? F = I · (z × B), B vom Nordpol zum Südpol

/** Das Feld B zeigt vom Nordpol zum Südpol: bei Nordpol links nach rechts. */
const FELD: Record<Seite, [number, number]> = { links: [1, 0], rechts: [-1, 0], oben: [0, -1], unten: [0, 1] };
const VEKTOR_ZU_SEITE = (x: number, y: number): Seite =>
  Math.abs(x) > Math.abs(y) ? (x > 0 ? "rechts" : "links") : y > 0 ? "oben" : "unten";

/** Die Richtung der Kraft auf einen Leiter: Strom +1 aus dem Bild, Feld B (x, y). */
export function kraftRichtung(strom: 1 | -1, nordSeite: Seite): Seite {
  const [bx, by] = FELD[nordSeite];
  // z × B = (−By, Bx)
  return VEKTOR_ZU_SEITE(-strom * by, strom * bx);
}

const GEGEN: Record<Seite, Seite> = { links: "rechts", rechts: "links", oben: "unten", unten: "oben" };
const SEITEN: readonly Seite[] = ["oben", "rechts", "unten", "links"];

function kraft(seed: number): Task {
  const next = zufall(seed);
  const nordSeite = wahl(next, SEITEN);
  const strom: 1 | -1 = next() < 0.5 ? 1 : -1;
  const richtig = kraftRichtung(strom, nordSeite);
  return {
    art: "kraft",
    optionen: SEITEN.map((s) => ({ id: s, text: `Die Kraft zeigt nach ${s}.` })),
    richtig,
    // die falsche Hand: genau die Gegenrichtung
    naiv: GEGEN[richtig],
    nordSeite,
    strom,
    umpoler: "ringe",
    periode: 1,
    daten: {},
  };
}

// ---------------------------------------------------------------------------------------------------------------
// kurve: die Kurve der Spannung eines Generators; wie lange dauert eine Umdrehung?

const PERIODEN = [0.5, 1, 2] as const;

function kurve(seed: number): Task {
  const next = zufall(seed);
  // drei von vier Aufgaben mit Kommutator: dort ist die Kurve doppelt so schnell wie die Drehung
  const umpoler = seed % 4 === 0 ? "ringe" : "kommutator";
  const periode = wahl(next, PERIODEN);
  const umdrehung = umpoler === "ringe" ? periode : 2 * periode;
  const werte = [0.5, 1, 2, 4];
  return {
    art: "kurve",
    optionen: werte.map((w) => ({ id: String(w), text: `${String(w).replace(".", ",")} s` })),
    richtig: String(umdrehung),
    naiv: String(periode),
    nordSeite: "links",
    strom: 1,
    umpoler,
    periode,
    daten: { periode, umdrehung },
  };
}

// ---------------------------------------------------------------------------------------------------------------

/** Die Aufgabe zu einer Nummer. */
export function generate(seed: number, props?: Props): Task {
  return props?.art === "kurve" ? kurve(seed) : kraft(seed);
}

/** Die Spannung der Kurve in V zur Zeit t (s): Schleifringe Wechselspannung, Kommutator Beträge. Spitze 4 V. */
export function kurvenWert(t: Task, zeit: number): number {
  const phase = (Math.PI * zeit) / t.periode;
  return t.umpoler === "ringe" ? 4 * Math.sin(2 * phase) : 4 * Math.abs(Math.sin(phase));
}

export const check = (task: Task, answer: Answer): boolean => answer === task.richtig;
export const solution = (task: Task): Answer => task.richtig;
export const wrong = (task: Task): Answer =>
  task.naiv !== task.richtig ? task.naiv : (task.optionen.find((o) => o.id !== task.richtig)?.id ?? "x");
/** Der Mensch ohne die Seite: die Kraft nach der falschen Hand; die Dauer einer Umdrehung ist die Periode der Kurve. */
export const naiv = (task: Task): Answer => task.naiv;

interface Fehler {
  art: Art;
  text: string;
  antwort: (t: Task) => string;
}
const FEHLER: Fehler[] = [
  {
    art: "kraft",
    text: "Die Regel mit der falschen Hand oder mit vertauschten Fingern angewendet: genau die Gegenrichtung gewählt.",
    antwort: (t) => t.naiv,
  },
  {
    art: "kurve",
    text: "Die Dauer einer Umdrehung mit der Dauer einer Schwingung der Kurve gleichgesetzt, obwohl der Kommutator jede zweite Halbschwingung umpolt.",
    antwort: (t) => t.naiv,
  },
];

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const treffer = FEHLER.some((f) => f.art === task.art && f.antwort(task) === answer);
  if (task.art === "kraft")
    return treffer
      ? "Das stimmt nicht. Prüfe die Hand und die Reihenfolge der Finger. Lege die rechte Hand: Der Daumen zeigt in die Stromrichtung, der Zeigefinger in die Richtung des Feldes (vom Nordpol zum Südpol), und der Mittelfinger zeigt die Kraft. Bei einem Punkt kommt der Strom auf dich zu, bei einem Kreuz geht er von dir weg."
      : "Wende die Drei-Finger-Regel an: Daumen für den Strom (Punkt: auf dich zu, Kreuz: von dir weg), Zeigefinger für das Feld (vom Nordpol zum Südpol), Mittelfinger für die Kraft.";
  return treffer
    ? "Du hast die Dauer einer Schwingung der Kurve gewählt. Beim Kommutator wird nach jeder halben Umdrehung umgepolt, darum besteht die Kurve aus gleichen Buckeln. Wie viele Buckel sind es bei einer Umdrehung?"
    : task.umpoler === "ringe"
      ? "Bei Schleifringen gehört zu jeder Umdrehung eine ganze Schwingung der Kurve: erst positiv, dann negativ. Miss, wie lange eine ganze Schwingung dauert."
      : "Zähle, wie viele Buckel zu einer Umdrehung gehören, wenn der Kommutator nach jeder halben Umdrehung umpolt, und miss, wie lange ein Buckel dauert.";
}

/** Die Zahlen der Aufgabe als Text, für alle ohne die Zeichnung (und für den Tutor). */
export const angaben = (task: Task): string =>
  task.art === "kraft"
    ? `Der Nordpol liegt ${task.nordSeite}, der Südpol gegenüber. Der Strom im Leiter ${task.strom > 0 ? "kommt aus dem Bild heraus (Punkt)" : "geht in das Bild hinein (Kreuz)"}.`
    : `Ein Generator ${task.umpoler === "ringe" ? "mit Schleifringen" : "mit Kommutator"}: Die Kurve der Spannung wiederholt sich alle ${String(task.periode).replace(".", ",")} s und liegt ${task.umpoler === "ringe" ? "abwechselnd über und unter der Null" : "immer über der Null"}.`;

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string =>
  task?.optionen.find((o) => o.id === answer)?.text ?? answer;

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${props.frage} ${angaben(task)}`, solution: show(task.richtig, task) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: angaben(task) };
}

/** Je Eintrag von about.mistakes die Antwort, die dieser Fehler gibt: nur Einträge der Art dieser Aufgabe. */
export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  return FEHLER.map((f) => {
    if (f.art !== task.art) return undefined;
    const a = f.antwort(task);
    return check(task, a) ? undefined : a;
  });
}

const ABOUT: Record<Art, string> = {
  kraft:
    "Ein Leiter mit Strom (Punkt oder Kreuz) zwischen einem Nordpol und einem Südpol. Das Kind wählt, in welche von vier Richtungen die Kraft auf den Leiter zeigt (Drei-Finger-Regel).",
  kurve:
    "Die Spannungskurve eines Generators mit Schleifringen oder Kommutator. Das Kind wählt, wie lange eine Umdrehung der Spule dauert.",
};

export const about = {
  task: Object.values(ABOUT).join(" Oder: "),
  answer: "Das Kind wählt eine Option und drückt „Prüfen“.",
  correct:
    "kraft: F = I mal B im Sinne der Drei-Finger-Regel der rechten Hand (Daumen Strom, Zeigefinger Feld vom Nordpol zum Südpol, Mittelfinger Kraft). kurve: bei Schleifringen dauert eine Umdrehung so lang wie eine Schwingung der Kurve, beim Kommutator doppelt so lang.",
  mistakes: FEHLER.map((f) => f.text),
};
