// Die Logik von SpuleAufgabe.vue: Elektromagnete lesen und vergleichen. Rein und deterministisch: gleicher Seed,
// gleiche Aufgabe. Die Zahlen stehen in der Zeichnung (Windungen, Ampere, Kern), nicht im Aufgabentext.
import { wahl, zufall } from "./Magnet.ts";
import { KERN_FAKTOR, STROEME, WINDUNGEN, klammern, nadelWinkel, nordSeite, staerke } from "./Spule.ts";
import type { Aufbau } from "./Spule.ts";

export type Art = "pol" | "elektromagnet" | "ablesen";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** pol: die Nummern der gewählten Spulen, aufsteigend, mit Komma („0,2“); sonst die Id der Option. */
export type Answer = string;

/** Eine kleine Spule der Zeichnung (pol): Zahl der Windungen und Richtung des Stroms in den vorderen Drähten. */
export interface MiniSpule {
  windungen: number;
  /** Der Strom fließt vorn nach unten (1) oder nach oben (−1). */
  vorn: 1 | -1;
}

export interface Task {
  art: Art;
  /** pol: vier kleine Spulen. */
  minis: MiniSpule[];
  /** elektromagnet: vier Aufbauten. */
  aufbauten: Aufbau[];
  /** ablesen: der Aufbau mit der Kompassnadel. */
  aufbau: Aufbau | undefined;
  optionen: { id: string; text: string }[];
  richtig: string;
  naiv: string;
  daten: Record<string, number | string>;
}

const leer = (): Pick<Task, "minis" | "aufbauten" | "aufbau"> => ({ minis: [], aufbauten: [], aufbau: undefined });

const mischen = <T>(next: () => number, liste: readonly T[]): T[] => {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j] as T, kopie[i] as T];
  }
  return kopie;
};

const BUCHSTABEN = ["A", "B", "C", "D"] as const;

// ---------------------------------------------------------------------------------------------------------------
// pol: vier Spulen, der Strom fließt vorn nach unten oder oben; bei welchen liegt der Nordpol rechts?

/** Bei Strom vorn nach unten liegt der Nordpol rechts (Rechte-Hand-Regel, Spule waagerecht). */
export const nordRechts = (m: MiniSpule): boolean => m.vorn === 1;

/** Alle Teilmengen aus {0, 1, 2} außer der leeren und der vollen, als Schlüssel „0,2“. */
const TEILMENGEN = ["0", "1", "2", "0,1", "0,2", "1,2"] as const;
const mengeText = (schluessel: string): string =>
  `Nordpol rechts bei ${schluessel
    .split(",")
    .map((i) => BUCHSTABEN[Number(i)])
    .join(" und ")}`;

function pol(seed: number): Task {
  const next = zufall(seed);
  const minis: MiniSpule[] = [];
  for (let k = 0; k < 40 && minis.length === 0; k++) {
    const kandidat = Array.from({ length: 3 }, (): MiniSpule => ({
      windungen: 4 + Math.floor(next() * 4),
      vorn: next() < 0.5 ? 1 : -1,
    }));
    const rechts = kandidat.filter(nordRechts).length;
    if (rechts >= 1 && rechts <= 2) minis.push(...kandidat);
  }
  if (minis.length === 0) minis.push(...[1, -1, 1].map((v): MiniSpule => ({ windungen: 5, vorn: v as 1 | -1 })));
  const richtig = minis.flatMap((m, i) => (nordRechts(m) ? [i] : [])).join(",");
  // naiv: die Regel mit der falschen Hand, also genau die anderen Spulen
  const naiv = minis.flatMap((m, i) => (nordRechts(m) ? [] : [i])).join(",");
  const uebrig = TEILMENGEN.filter((t) => t !== richtig && t !== naiv);
  const vier = new Set<string>([richtig, naiv]);
  while (vier.size < 4) vier.add(wahl(next, uebrig));
  return {
    art: "pol",
    ...leer(),
    minis,
    optionen: mischen(next, [...vier]).map((t) => ({ id: t, text: mengeText(t) })),
    richtig,
    naiv,
    daten: {},
  };
}

// ---------------------------------------------------------------------------------------------------------------
// elektromagnet: vier Aufbauten; welcher hält die meisten Büroklammern?

const ALLE: Aufbau[] = WINDUNGEN.flatMap((windungen) =>
  STROEME.filter((s) => s > 0).flatMap((strom) =>
    [false, true].map((kern): Aufbau => ({ windungen, strom, richtung: 1, kern })),
  ),
);

function elektromagnet(seed: number): Task {
  const next = zufall(seed);
  for (let versuch = 0; versuch < 200; versuch++) {
    const vier = mischen(next, ALLE).slice(0, 4);
    const st = vier.map(staerke);
    const hoechst = Math.max(...st);
    if (st.filter((x) => x === hoechst).length !== 1) continue;
    const mehr = Math.max(...vier.map((a) => a.windungen));
    const meisteWindungen = vier.map((a, i) => (a.windungen === mehr ? i : -1)).filter((i) => i >= 0);
    // naiv: der Aufbau mit den meisten Windungen, bei Gleichstand der erste
    const naiv = meisteWindungen[0] as number;
    const richtig = st.indexOf(hoechst);
    if (naiv === richtig) continue;
    // auch „der Aufbau, der bei den meisten der drei Größen vorn liegt“ führt in die Irre, und der Stärkste ist nirgends überall vorn
    const maxW = Math.max(...vier.map((a) => a.windungen));
    const maxS = Math.max(...vier.map((a) => a.strom));
    const punkte = vier.map((a) => (a.windungen === maxW ? 1 : 0) + (a.strom === maxS ? 1 : 0) + (a.kern ? 1 : 0));
    const meiste = punkte.indexOf(Math.max(...punkte));
    if (meiste === richtig) continue;
    // die Klammern der Spitze und der zweiten unterscheiden sich, damit „genauer hinsehen“ lohnt
    const sortiert = [...st].sort((a, b) => b - a);
    if (klammern(vier[richtig] as Aufbau) === klammern(vier[st.indexOf(sortiert[1] as number)] as Aufbau)) continue;
    // die Lösung gleichmäßig auf die vier Plätze verteilen: die Aufbauten werden im Kreis verschoben
    const ziel = Math.floor(next() * 4);
    const schub = (ziel - richtig + 4) % 4;
    const verschoben = vier.map((_, i) => vier[(i - schub + 4) % 4] as Aufbau);
    return {
      art: "elektromagnet",
      ...leer(),
      aufbauten: verschoben,
      optionen: verschoben.map((_, i) => ({ id: String(i), text: `Elektromagnet ${BUCHSTABEN[i]}` })),
      richtig: String(ziel),
      naiv: String((naiv + schub) % 4),
      daten: {},
    };
  }
  // sollte nicht vorkommen: ein fester Fall
  const fest: Aufbau[] = [
    { windungen: 24, strom: 1, richtung: 1, kern: false },
    { windungen: 12, strom: 2, richtung: 1, kern: true },
    { windungen: 6, strom: 1, richtung: 1, kern: true },
    { windungen: 12, strom: 1, richtung: 1, kern: false },
  ];
  return {
    art: "elektromagnet",
    ...leer(),
    aufbauten: fest,
    optionen: fest.map((_, i) => ({ id: String(i), text: `Elektromagnet ${BUCHSTABEN[i]}` })),
    richtig: "1",
    naiv: "0",
    daten: {},
  };
}

// ---------------------------------------------------------------------------------------------------------------
// ablesen: die Nadel neben der Spule schlägt aus; wo liegt der Nordpol der Spule?

const OPTIONEN_ABLESEN = [
  { id: "links", text: "Der Nordpol der Spule liegt links." },
  { id: "rechts", text: "Der Nordpol der Spule liegt rechts." },
  { id: "keiner", text: "Die Spule hat keinen Pol, sie ist ohne Strom." },
] as const;

function ablesen(seed: number): Task {
  const next = zufall(seed);
  const strom = seed % 5 === 0 ? 0 : wahl(next, [1, 2]);
  const aufbau: Aufbau = {
    windungen: wahl(next, WINDUNGEN),
    strom,
    richtung: next() < 0.5 ? 1 : -1,
    kern: next() < 0.5,
  };
  const seite = nordSeite(aufbau);
  const richtig = seite === 0 ? "keiner" : seite > 0 ? "rechts" : "links";
  // naiv: die Nadelspitze zeigt zum Nordpol der Spule
  const winkel = nadelWinkel(aufbau);
  const ausschlag = Math.round(winkel - 90);
  const naiv = ausschlag === 0 ? "keiner" : ausschlag > 0 ? "links" : "rechts";
  return {
    art: "ablesen",
    ...leer(),
    aufbau,
    optionen: mischen(next, OPTIONEN_ABLESEN).map((o) => ({ id: o.id, text: o.text })),
    richtig,
    naiv,
    daten: { ausschlag },
  };
}

// ---------------------------------------------------------------------------------------------------------------

/** Die Aufgabe zu einer Nummer. */
export function generate(seed: number, props?: Props): Task {
  switch (props?.art ?? "pol") {
    case "elektromagnet":
      return elektromagnet(seed);
    case "ablesen":
      return ablesen(seed);
    default:
      return pol(seed);
  }
}

export const check = (task: Task, answer: Answer): boolean => answer === task.richtig;
export const solution = (task: Task): Answer => task.richtig;
export const wrong = (task: Task): Answer =>
  task.naiv !== task.richtig ? task.naiv : task.art === "ablesen" ? "links" : (task.optionen[0]?.id ?? "0");
/** Der Mensch ohne die Seite: die falsche Hand, die meisten Windungen, die Nadelspitze zeigt zum Nordpol. */
export const naiv = (task: Task): Answer => task.naiv;

interface Fehler {
  art: Art;
  text: string;
  antwort: (t: Task) => string | undefined;
}
const FEHLER: Fehler[] = [
  {
    art: "pol",
    text: "Die Rechte-Hand-Regel mit der falschen Hand oder in der falschen Richtung angewendet: genau die anderen Spulen gewählt.",
    antwort: (t) => t.naiv,
  },
  {
    art: "elektromagnet",
    text: "Nur auf die Windungen geachtet und Strom und Eisenkern übersehen.",
    antwort: (t) => t.naiv,
  },
  {
    art: "ablesen",
    text: "Die Nadelspitze zeigt zum Nordpol der Spule angenommen, statt zu ihrem Südpol.",
    antwort: (t) => t.naiv,
  },
];

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const treffer = FEHLER.some((f) => f.art === task.art && f.antwort(task) === answer);
  switch (task.art) {
    case "pol":
      return treffer
        ? "Du hast genau die Spulen gewählt, bei denen es umgekehrt ist. Fasse die Spule mit der rechten Hand so, dass die Finger in Richtung des Stroms zeigen. Dann zeigt der Daumen zum Nordpol. Der Strom fließt vorn, auf der dir zugewandten Seite."
        : "Prüfe jede Spule einzeln mit der Rechten-Hand-Regel: Finger in Stromrichtung auf der dir zugewandten Seite, der Daumen zeigt zum Nordpol. Schau, ob der Daumen nach rechts zeigt.";
    case "elektromagnet":
      return treffer
        ? "Du hast auf die Windungen geachtet. Die Stärke hängt auch vom Strom ab und davon, ob ein Eisenkern drin steckt. Alles zusammen entscheidet."
        : "Vergleiche die drei Dinge zusammen: Windungen, Stromstärke und Eisenkern. Mehr von jedem macht den Elektromagneten stärker. Wie viel der Kern bringt, steht auf der Seite.";
    default:
      return treffer
        ? "Du hast die Nadelspitze zum Nordpol der Spule gedreht gedacht. Die Spitze ist aber der Nordpol der Nadel, und der wird vom Südpol der Spule angezogen. Unter der Spule läuft das Feld außen vom Nordpol zum Südpol."
        : task.richtig === "keiner"
          ? "Sieh dir die Nadel an: Wohin zeigt sie? Ohne Strom steht sie so wie ohne die Spule."
          : "Sieh dir an, wohin die Nadelspitze aus ihrer Ruhelage schlägt. Sie zeigt zum Südpol der Spule. Welcher Pol liegt dann auf der anderen Seite?";
  }
}

/** Die Zahlen der Aufgabe als Text, für alle ohne die Zeichnung (und für den Tutor). */
export const angaben = (task: Task): string => {
  switch (task.art) {
    case "pol":
      return task.minis
        .map((m, i) => `${BUCHSTABEN[i]}: ${m.windungen} Windungen, Strom vorn ${m.vorn > 0 ? "unten" : "oben"}.`)
        .join(" ");
    case "elektromagnet":
      return task.aufbauten
        .map((a, i) => `${BUCHSTABEN[i]}: ${a.windungen} Wdg., ${a.strom} A, ${a.kern ? "Kern" : "kein Kern"}.`)
        .join(" ");
    default: {
      const a = task.aufbau as Aufbau;
      const ausschlag = Number(task.daten["ausschlag"]);
      return `Eine Spule mit ${a.windungen} Windungen ${a.kern ? "mit" : "ohne"} Eisenkern. Die Nadel unter der Spule ${
        ausschlag === 0
          ? "bleibt in Ruhelage und zeigt nach Norden"
          : `schlägt nach ${ausschlag > 0 ? "links" : "rechts"} aus`
      }.`;
    }
  }
};

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (task?.art === "pol")
    return answer === ""
      ? "keine"
      : answer
          .split(",")
          .map((i) => BUCHSTABEN[Number(i)])
          .join(", ");
  return task?.optionen.find((o) => o.id === answer)?.text ?? answer;
};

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
    return a === undefined || check(task, a) ? undefined : a;
  });
}

const ABOUT: Record<Art, string> = {
  pol: "Vier kleine Spulen, bei jeder zeigen Pfeile, ob der Strom vorn nach unten oder oben fließt. Das Kind wählt alle Spulen, bei denen der Nordpol rechts liegt (Rechte-Hand-Regel).",
  elektromagnet: `Vier Elektromagnete mit Windungen, Ampere und Eisenkern in der Zeichnung. Das Kind wählt den, der die meisten Büroklammern hält (Windungen mal Strom, mal ${KERN_FAKTOR} mit Eisenkern).`,
  ablesen:
    "Eine Spule, deren Batteriepolung verdeckt ist, und eine Kompassnadel darunter. Das Kind liest am Ausschlag der Nadel ab, wo der Nordpol der Spule liegt (oder dass kein Strom fließt).",
};

export const about = {
  task: Object.values(ABOUT).join(" Oder: "),
  answer: "pol: Kästchen der gewählten Spulen; sonst eine Option; danach „Prüfen“.",
  correct:
    "Richtig ist, was die Rechnung von Spule.ts ergibt: Strom vorn nach unten heißt Nordpol rechts; die Stärke ist Windungen mal Stromstärke, bei Eisenkern mal 3; die Nadelspitze zeigt zum Südpol der Spule.",
  mistakes: FEHLER.map((f) => f.text),
};
