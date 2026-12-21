// Die Logik von InduktionAufgabe.vue: vier Aufbauten mit Spule und Magnet vergleichen. Rein und deterministisch:
// gleicher Seed, gleiche Aufgabe. Die Zahlen stehen in der Zeichnung (Windungen, Dauer, Magnet), nicht im Aufgabentext.
import { beimHineinfahren } from "./Induktion.ts";
import type { Lauf } from "./Induktion.ts";
import { wahl, zufall } from "./Magnet.ts";

export type Art = "ausschlag";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** Die Id der gewählten Option: „0“ bis „3“. */
export type Answer = string;

export interface Task {
  art: Art;
  laeufe: Lauf[];
  optionen: { id: string; text: string }[];
  richtig: string;
  naiv: string;
  /** Der größte Ausschlag nach rechts beim Hineinfahren je Aufbau, in V. */
  spitzen: number[];
  daten: Record<string, number | string>;
}

const BUCHSTABEN = ["A", "B", "C", "D"] as const;
const WINDUNGEN = [300, 600, 1200] as const;
const DAUERN = [1.5, 2, 4, 0] as const;

/** Der Betrag des größten Ausschlags nach beiden Seiten. */
const betrag = (l: Lauf): number => {
  const a = beimHineinfahren(l);
  return Math.max(a.rechts, -a.links);
};

/** Wie viel Prozent größer a als b ist. */
const deutlich = (a: number, b: number): boolean => a > b * 1.1 + 0.05;

export function generate(seed: number, _props?: Props): Task {
  const next = zufall(seed);
  for (let versuch = 0; versuch < 5000; versuch++) {
    const laeufe: Lauf[] = Array.from({ length: 4 }, () => ({
      windungen: wahl(next, WINDUNGEN),
      staerke: wahl(next, [1, 2]),
      dauer: wahl(next, DAUERN),
      voran: next() < 0.5 ? "Nordpol" : "Südpol",
    }));
    if (laeufe.filter((l) => l.dauer === 0).length > 1) continue;
    if (laeufe.some((l, i) => laeufe.findIndex((m) => JSON.stringify(m) === JSON.stringify(l)) !== i)) continue;
    const rechts = laeufe.map((l) => beimHineinfahren(l).rechts);
    const hoechst = Math.max(...rechts);
    const richtig = rechts.indexOf(hoechst);
    // der Beste ist deutlich der Beste
    const zweit = Math.max(...rechts.filter((_, i) => i !== richtig));
    if (hoechst <= 0 || !deutlich(hoechst, zweit)) continue;
    // der größte Betrag gehört einem Aufbau mit Südpol voran: die Falle für „der größte Ausschlag“
    const betraege = laeufe.map(betrag);
    const gross = Math.max(...betraege);
    const naiv = betraege.indexOf(gross);
    if (naiv === richtig || laeufe[naiv]?.voran !== "Südpol") continue;
    if (!deutlich(gross, hoechst) && gross <= hoechst) continue;
    // auch die Faustregeln „meiste Windungen“, „stärkster Magnet“, „am schnellsten“, „am langsamsten“ treffen nicht
    // (bei Gleichstand zählen alle Besten)
    const besten = (f: (l: Lauf) => number): number[] => {
      const v = laeufe.map(f);
      const m = Math.max(...v);
      return v.flatMap((x, i) => (x === m ? [i] : []));
    };
    const regeln = [
      besten((l) => l.windungen),
      besten((l) => l.staerke),
      besten((l) => (l.dauer > 0 ? -l.dauer : -Infinity)),
      besten((l) => l.dauer),
    ];
    if (regeln.some((r) => r.includes(richtig))) continue;
    // die Lösung gleich oft auf jedem Platz: die Aufbauten werden im Kreis verschoben
    const n = seed - 1;
    const ziel = (n + Math.floor(n / 4)) % 4;
    const schub = (ziel - richtig + 4) % 4;
    const dreh = <T>(liste: T[]): T[] => liste.map((_, i) => liste[(i - schub + 4) % 4] as T);
    return {
      art: "ausschlag",
      laeufe: dreh(laeufe),
      optionen: laeufe.map((_, i) => ({ id: String(i), text: `Aufbau ${BUCHSTABEN[i]}` })),
      richtig: String(ziel),
      naiv: String((naiv + schub) % 4),
      spitzen: dreh(rechts).map((x) => Math.round(x * 10) / 10),
      daten: {},
    };
  }
  // sollte nicht vorkommen: ein fester Fall
  const fest: Lauf[] = [
    { windungen: 600, staerke: 1, dauer: 2, voran: "Nordpol" },
    { windungen: 1200, staerke: 2, dauer: 1.5, voran: "Südpol" },
    { windungen: 300, staerke: 1, dauer: 4, voran: "Nordpol" },
    { windungen: 1200, staerke: 1, dauer: 0, voran: "Nordpol" },
  ];
  return {
    art: "ausschlag",
    laeufe: fest,
    optionen: fest.map((_, i) => ({ id: String(i), text: `Aufbau ${BUCHSTABEN[i]}` })),
    richtig: "0",
    naiv: "1",
    spitzen: fest.map((l) => Math.round(beimHineinfahren(l).rechts * 10) / 10),
    daten: {},
  };
}

export const check = (task: Task, answer: Answer): boolean => answer === task.richtig;
export const solution = (task: Task): Answer => task.richtig;
export const wrong = (task: Task): Answer => task.naiv;
/**
 * Der Mensch, der die Seite halb kennt, nur aus der Zeichnung: der größte Ausschlag gehört dem Aufbau mit dem größten
 * Betrag, ob links oder rechts (der Pol, der voranfährt, wird übersehen).
 */
export function naiv(task: Task): Answer {
  const b = task.laeufe.map(betrag);
  return String(b.indexOf(Math.max(...b)));
}

const FEHLER = [
  {
    text: "Den Aufbau mit dem größten Ausschlag überhaupt gewählt, auch wenn der Zeiger dort beim Hineinfahren nach links schlägt, weil der Südpol voran fährt.",
    antwort: (t: Task): string => t.naiv,
  },
  {
    text: "Auf Windungen und Magnetstärke geachtet, aber nicht darauf, wie schnell sich der Magnet bewegt.",
    antwort: (t: Task): string => {
      const w = t.laeufe.map((l) => l.windungen * l.staerke * (l.voran === "Nordpol" ? 1 : -1));
      return String(w.indexOf(Math.max(...w)));
    },
  },
];

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const i = Number(answer);
  const lauf = task.laeufe[i];
  if (answer === task.naiv)
    return "Bei diesem Aufbau fährt der Südpol voran. Dann schlägt der Zeiger beim Hineinfahren nach links aus, so stark er auch ausschlägt. Gefragt ist der Ausschlag nach rechts.";
  if (lauf !== undefined && lauf.dauer === 0)
    return "Bei diesem Aufbau liegt der Magnet still. Ein ruhender Magnet erzeugt keine Spannung, denn das Feld in der Spule ändert sich nicht.";
  if (lauf?.voran === "Südpol")
    return "Bei diesem Aufbau fährt der Südpol voran, der Zeiger schlägt beim Hineinfahren nach links aus. Suche unter den Aufbauten mit Nordpol voran.";
  return "Die Spannung hängt davon ab, wie schnell sich der Fluss ändert. Vergleiche Windungen, Magnetstärke und die Dauer des Durchgangs zusammen. Eine kürzere Dauer heißt: schneller.";
}

/** Die Zahlen der Aufgabe als Text, für alle ohne die Zeichnung (und für den Tutor). */
export const angaben = (task: Task): string =>
  task.laeufe
    .map(
      (l, i) =>
        `${BUCHSTABEN[i]}: ${l.windungen} Windungen, ${l.staerke === 2 ? "starker" : "schwacher"} Magnet, ${
          l.dauer === 0 ? "Magnet liegt still" : `Durchgang in ${String(l.dauer).replace(".", ",")} s`
        }, ${l.voran} voran.`,
    )
    .join(" ");

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string =>
  task?.optionen.find((o) => o.id === answer)?.text ?? answer;

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${props.frage} ${angaben(task)}`, solution: show(task.richtig, task) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: angaben(task) };
}

/** Je Eintrag von about.mistakes die Antwort, die dieser Fehler gibt. */
export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  return FEHLER.map((f) => {
    const a = f.antwort(task);
    return check(task, a) ? undefined : a;
  });
}

export const about = {
  task: "Vier Aufbauten mit Spule und Magnet: Windungen, Magnetstärke, Dauer des Durchgangs und der Pol, der voran fährt, stehen in der Zeichnung. Das Kind wählt den Aufbau, bei dem der Zeiger beim Hineinfahren am weitesten nach rechts ausschlägt.",
  answer: "Das Kind wählt einen Aufbau und drückt „Prüfen“.",
  correct:
    "Richtig ist der Aufbau mit dem größten Ausschlag nach rechts beim Hineinfahren: Nordpol voran, viele Windungen, starker Magnet, kurze Dauer. Südpol voran schlägt nach links, ein ruhender Magnet gibt null.",
  mistakes: FEHLER.map((f) => f.text),
};
