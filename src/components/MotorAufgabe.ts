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
  /** kurve: Länge der Zeitachse in s und die gefragte Größe (Dauer einer Umdrehung oder Umdrehungen je Sekunde). */
  dauer: number;
  groesse: "dauer" | "drehzahl";
  /** Die Frage dieser Aufgabe, wenn sie von der Frage des Blocks abweicht. */
  frage?: string;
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

// Die acht Fälle (Lage des Nordpols, Stromrichtung): nach der Nummer verteilt, damit jede Kraftrichtung gleich oft vorkommt
const FAELLE: { nordSeite: Seite; strom: 1 | -1 }[] = SEITEN.flatMap((nordSeite) =>
  ([1, -1] as const).map((strom) => ({ nordSeite, strom })),
);

function kraft(seed: number): Task {
  const reihe = [3, 6, 1, 4, 7, 2, 5, 0];
  const fall = FAELLE[reihe[(seed - 1 + Math.floor((seed - 1) / 8)) % 8] as number] as (typeof FAELLE)[number];
  const { nordSeite, strom } = fall;
  const richtig = kraftRichtung(strom, nordSeite);
  return {
    art: "kraft",
    optionen: SEITEN.map((s) => ({ id: s, text: `Die Kraft zeigt nach ${s}.` })),
    richtig,
    // Alltag: Die Kraft zeigt dorthin, wohin das Feld zeigt, zum Südpol
    naiv: GEGEN[nordSeite],
    nordSeite,
    strom,
    umpoler: "ringe",
    periode: 1,
    dauer: 2,
    groesse: "dauer",
    daten: {},
  };
}

// ---------------------------------------------------------------------------------------------------------------
// kurve: die Kurve der Spannung eines Generators; wie lange dauert eine Umdrehung?

const zahlText = (w: number): string => String(w).replace(".", ",");
const FRAGE_DREHZAHL = "Wie viele Umdrehungen macht die Spule in einer Sekunde?";

function kurve(seed: number): Task {
  const next = zufall(seed);
  const n = seed - 1;
  // Schleifringe in jeder vierten Aufgabe, sonst Kommutator; gefragte Größe im Wechsel
  const umpoler = n % 4 === 3 ? "ringe" : "kommutator";
  const groesse = Math.floor(n / 2) % 2 === 0 ? "dauer" : "drehzahl";
  // die gesuchte Zahl: alle Werte etwa gleich oft; daraus die Dauer einer Umdrehung
  const reihe = umpoler === "ringe" ? [0.5, 1, 2] : groesse === "dauer" ? [0.5, 1, 2, 4] : [0.25, 0.5, 1, 2];
  // je Art (Dauer mit Kommutator, Drehzahl mit Kommutator, Schleifringe) ein eigener Zähler
  const b = Math.floor(n / 4);
  const zaehler = n % 4 < 2 ? 2 * b + (n % 4) : b;
  const gesucht = reihe[(zaehler + Math.floor(zaehler / reihe.length)) % reihe.length] as number;
  const umdrehung = groesse === "dauer" ? gesucht : 1 / gesucht;
  const periode = umpoler === "ringe" ? umdrehung : umdrehung / 2;
  // die Zeitachse zeigt zwei bis acht Wiederholungen der Kurve
  const moeglich = [1, 2, 4].filter((d) => d >= 2 * periode && d <= 8 * periode);
  const dauer = moeglich.length > 0 ? wahl(next, moeglich) : 4;
  const wert = groesse === "dauer" ? umdrehung : 1 / umdrehung;
  const naivWert = groesse === "dauer" ? periode : 1 / periode;
  // vier Werte aus der Reihe der Verdopplungen zwischen 1/16 und 32, aufsteigend; die Lösung steht an wechselnder
  // Stelle, der naive Wert ist immer dabei
  const leiter = [0.0625, 0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32];
  const unten = leiter.filter((w) => w < wert).reverse();
  const oben = leiter.filter((w) => w > wert);
  const moeglichePlaetze = [0, 1, 2, 3].filter(
    (pl) =>
      pl <= unten.length && 3 - pl <= oben.length && (naivWert <= wert || 3 - pl >= 1) && (naivWert >= wert || pl >= 1),
  );
  // der Wunschplatz je Block aus vier Nummern (Dauer, Dauer, Drehzahl, Schleifringe): jeder Platz gleich oft, und der
  // naive Wert hat immer Platz neben der Lösung; geht er nicht, kommt der Platz am anderen Ende
  const TAFEL = [
    [3, 1, 0, 0],
    [3, 2, 0, 1],
    [1, 3, 2, 2],
    [2, 3, 1, 0],
  ];
  const wunsch = TAFEL[Math.floor(n / 4) % 4]?.[n % 4] ?? 0;
  const platz = moeglichePlaetze.includes(wunsch)
    ? wunsch
    : moeglichePlaetze.includes(3 - wunsch)
      ? 3 - wunsch
      : wahl(next, moeglichePlaetze);
  const werte = [...unten.slice(0, platz).reverse(), wert, ...oben.slice(0, 3 - platz)];
  const einheit = (w: number): string => (groesse === "dauer" ? " s" : w === 1 ? " Umdrehung" : " Umdrehungen");
  return {
    art: "kurve",
    optionen: werte.map((w) => ({ id: String(w), text: `${zahlText(w)}${einheit(w)}` })),
    richtig: String(wert),
    naiv: String(naivWert),
    nordSeite: "links",
    strom: 1,
    umpoler,
    periode,
    dauer,
    groesse,
    ...(groesse === "drehzahl" ? { frage: FRAGE_DREHZAHL } : {}),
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
/**
 * Der Mensch ohne die Seite, nur aus dem, was die Zeichnung zeigt: kraft, die Kraft zeigt wie das Feld zum Südpol;
 * kurve, eine Wiederholung der Kurve ist eine Umdrehung.
 */
export function naiv(task: Task): Answer {
  if (task.art === "kraft") return GEGEN[task.nordSeite];
  return String(task.groesse === "dauer" ? task.periode : 1 / task.periode);
}

interface Fehler {
  art: Art;
  text: string;
  antwort: (t: Task) => string;
}
const FEHLER: Fehler[] = [
  {
    art: "kraft",
    text: "Die Kraft in Richtung des Feldes gewählt, zum Südpol hin. Die Kraft steht aber quer zum Feld und quer zum Strom.",
    antwort: (t) => t.naiv,
  },
  {
    art: "kraft",
    text: "Die Regel mit der falschen Hand oder mit vertauschten Fingern angewendet: genau die Gegenrichtung gewählt.",
    antwort: (t) => GEGEN[t.richtig as Seite],
  },
  {
    art: "kurve",
    text: "Eine Wiederholung der Kurve für eine Umdrehung gehalten, obwohl beim Kommutator ein Buckel nur eine halbe Umdrehung ist.",
    antwort: (t) => t.naiv,
  },
];

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  if (task.art === "kraft")
    return answer === task.naiv
      ? "Die Kraft zeigt nicht in Richtung des Feldes. Sie steht quer zum Feld und quer zum Strom. Lege die rechte Hand: Der Daumen zeigt in die Stromrichtung, der Zeigefinger in die Richtung des Feldes (vom Nordpol zum Südpol), der Mittelfinger zeigt die Kraft."
      : "Prüfe die Hand und die Reihenfolge der Finger. Rechte Hand: Daumen für den Strom (Punkt: auf dich zu, Kreuz: von dir weg), Zeigefinger für das Feld (vom Nordpol zum Südpol), Mittelfinger für die Kraft.";
  const zuDrehzahl = task.groesse === "drehzahl" ? " Wie viele solche Umdrehungen passen dann in eine Sekunde?" : "";
  if (answer === task.naiv && task.umpoler === "kommutator")
    return `Beim Kommutator wird nach jeder halben Umdrehung umgepolt. Ein Buckel der Kurve ist darum noch keine ganze Umdrehung. Wie viele Buckel gehören zu einer Umdrehung?${zuDrehzahl}`;
  return task.umpoler === "ringe"
    ? `Bei Schleifringen gehört zu jeder Umdrehung eine ganze Schwingung der Kurve: erst über der Null, dann darunter. Lies an der Zeitachse ab, wie lange eine ganze Schwingung dauert.${zuDrehzahl}`
    : `Lies an der Zeitachse ab, wie lange ein Buckel dauert, und überlege, wie viele Buckel zu einer Umdrehung gehören.${zuDrehzahl}`;
}

/** Die Zahlen der Aufgabe als Text, für alle ohne die Zeichnung (und für den Tutor). */
export const angaben = (task: Task): string =>
  task.art === "kraft"
    ? `Der Nordpol liegt ${task.nordSeite}, der Südpol gegenüber. Der Strom im Leiter ${task.strom > 0 ? "kommt aus dem Bild heraus (Punkt)" : "geht in das Bild hinein (Kreuz)"}.`
    : `Ein Generator ${task.umpoler === "ringe" ? "mit Schleifringen" : "mit Kommutator"}: Die Kurve der Spannung wiederholt sich alle ${zahlText(task.periode)} s und liegt ${task.umpoler === "ringe" ? "abwechselnd über und unter der Null" : "immer über der Null"}.`;

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string =>
  task?.optionen.find((o) => o.id === answer)?.text ?? answer;

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${task.frage ?? props.frage} ${angaben(task)}`, solution: show(task.richtig, task) };
}

export const template = (_props: Props, _l: string): string => `{frage} {angaben}`;

export function params(task: Task, props: Props, _l: string): Record<string, string | number> {
  return { frage: task.frage ?? props.frage, angaben: angaben(task) };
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
    "Die Spannungskurve eines Generators mit Schleifringen oder Kommutator. Das Kind wählt, wie lange eine Umdrehung der Spule dauert oder wie viele Umdrehungen sie in einer Sekunde macht.",
};

export const about = {
  task: Object.values(ABOUT).join(" Oder: "),
  answer: "Das Kind wählt eine Option und drückt „Prüfen“.",
  correct:
    "kraft: F = I mal B im Sinne der Drei-Finger-Regel der rechten Hand (Daumen Strom, Zeigefinger Feld vom Nordpol zum Südpol, Mittelfinger Kraft). kurve: bei Schleifringen dauert eine Umdrehung so lang wie eine Schwingung der Kurve, beim Kommutator doppelt so lang.",
  mistakes: FEHLER.map((f) => f.text),
};
