// Die Logik von SpuleAufgabe.vue: Elektromagnete lesen und vergleichen. Rein und deterministisch: gleicher Seed,
// gleiche Aufgabe. Die Zahlen stehen in der Zeichnung (Windungen, Ampere, Kern), nicht im Aufgabentext.
import { wahl, zufall } from "./Magnet.ts";
import { KERN_FAKTOR, WINDUNGEN, klammern, nadelWinkel, nordSeite, staerke } from "./Spule.ts";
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

// Die Aufgabe nimmt feinere Werte als die Knöpfe der Spule, damit keine Faustregel („mit Kern zuerst“) trägt
const W_AUFGABE = [6, 12, 18, 24] as const;
const I_AUFGABE = [0.5, 1, 1.5, 2] as const;
const ALLE: Aufbau[] = W_AUFGABE.flatMap((windungen) =>
  I_AUFGABE.flatMap((strom) => [false, true].map((kern): Aufbau => ({ windungen, strom, richtung: 1, kern }))),
);

function elektromagnet(seed: number): Task {
  const next = zufall(seed);
  for (let versuch = 0; versuch < 5000; versuch++) {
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
    // weitere Alltagsregeln führen nicht zum Stärksten: „mit Kern zuerst, dann Windungen“ (oder Strom),
    // „Windungen mal Strom“ ohne den Kern, „der meiste Strom“
    // (bei Gleichstand zählen alle Besten: wer rät, kann jeden von ihnen nehmen)
    const besten = (f: (a: Aufbau) => number): number[] => {
      const v = vier.map(f);
      const m = Math.max(...v);
      return v.flatMap((x, i) => (x === m ? [i] : []));
    };
    const regeln = [
      besten((a) => a.windungen),
      besten((a) => (a.kern ? 1000 : 0) + a.windungen),
      besten((a) => (a.kern ? 1000 : 0) + a.strom),
      besten((a) => a.windungen * a.strom),
      besten((a) => a.strom),
    ];
    if (regeln.some((r) => r.includes(richtig))) continue;
    // die Klammern der Spitze und der zweiten unterscheiden sich, damit „genauer hinsehen“ lohnt
    const sortiert = [...st].sort((a, b) => b - a);
    if (klammern(vier[richtig] as Aufbau) === klammern(vier[st.indexOf(sortiert[1] as number)] as Aufbau)) continue;
    // die Lösung gleichmäßig auf die vier Plätze verteilen: die Aufbauten werden im Kreis verschoben
    // die Lösung gleich oft auf jedem Platz, nach der Nummer verteilt
    const ziel = (seed * 3 + Math.floor(seed / 4)) % 4;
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
// ablesen: zwei Spulen A und B, je eine Nadel darunter; wo liegt bei jeder der Nordpol, oder hat sie keinen?

export type Seite = "links" | "rechts" | "keiner";
const SEITEN_ABLESEN: readonly Seite[] = ["links", "rechts", "keiner"];
const SEITE_TEXT: Record<Seite, string> = { links: "Nordpol links", rechts: "Nordpol rechts", keiner: "kein Pol" };

/** Wo der Nordpol einer Spule liegt. */
export const seiteVon = (a: Aufbau): Seite => {
  const n = nordSeite(a);
  return n === 0 ? "keiner" : n > 0 ? "rechts" : "links";
};
/** Wohin die Nadel unter der Spule ausschlägt, in Grad aus der Ruhelage (positiv: nach links). */
export const ausschlagVon = (a: Aufbau): number => Math.round(nadelWinkel(a) - 90);
/** Der Mensch ohne die Seite: Die Nadelspitze zeigt zum Nordpol der Spule. */
const seiteNaiv = (a: Aufbau): Seite => {
  const aus = ausschlagVon(a);
  return aus === 0 ? "keiner" : aus > 0 ? "links" : "rechts";
};
const paar = (a: Seite, b: Seite): string => `${a}|${b}`;
const paarText = (id: string): string => {
  const [a, b] = id.split("|") as [Seite, Seite];
  return `A: ${SEITE_TEXT[a]}, B: ${SEITE_TEXT[b]}`;
};

function ablesen(seed: number): Task {
  const next = zufall(seed);
  const spule = (): Aufbau => ({
    windungen: wahl(next, WINDUNGEN),
    strom: next() < 0.22 ? 0 : wahl(next, [1, 2]),
    richtung: next() < 0.5 ? 1 : -1,
    kern: next() < 0.5,
  });
  let zwei: Aufbau[] = [spule(), spule()];
  for (let k = 0; k < 20 && zwei.every((a) => a.strom === 0); k++) zwei = [spule(), spule()];
  if (zwei.every((a) => a.strom === 0)) zwei[0] = { ...(zwei[0] as Aufbau), strom: 1 };
  const [a, b] = zwei as [Aufbau, Aufbau];
  const richtig = paar(seiteVon(a), seiteVon(b));
  const naiv = paar(seiteNaiv(a), seiteNaiv(b));
  const alle = SEITEN_ABLESEN.flatMap((x) => SEITEN_ABLESEN.map((y) => paar(x, y))).filter(
    (id) => id !== "keiner|keiner",
  );
  const vier = new Set<string>([richtig, naiv]);
  const rest = mischen(
    next,
    alle.filter((id) => !vier.has(id)),
  );
  for (const id of rest) if (vier.size < 4) vier.add(id);
  return {
    art: "ablesen",
    ...leer(),
    aufbauten: zwei,
    optionen: (() => {
      // die Lösung gleich oft auf jedem Platz
      const n = seed - 1;
      const platz = (n + Math.floor(n / 4)) % 4;
      const falsche = [...vier].filter((id) => id !== richtig);
      return [...falsche.slice(0, platz), richtig, ...falsche.slice(platz)].map((id) => ({ id, text: paarText(id) }));
    })(),
    richtig,
    naiv,
    daten: { ausschlagA: ausschlagVon(a), ausschlagB: ausschlagVon(b) },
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
  task.naiv !== task.richtig ? task.naiv : (task.optionen.find((o) => o.id !== task.richtig)?.id ?? "0");

/**
 * Der Mensch ohne die Seite, nur aus dem, was die Zeichnung zeigt: pol, die linke Hand (Strom vorn nach oben heißt
 * Nordpol rechts); elektromagnet, die meisten Windungen; ablesen, die Nadelspitze zeigt zum Nordpol der Spule.
 */
export function naiv(task: Task): Answer {
  if (task.art === "pol") return task.minis.flatMap((m, i) => (m.vorn === -1 ? [i] : [])).join(",");
  if (task.art === "elektromagnet") {
    const w = task.aufbauten.map((a) => a.windungen);
    return String(w.indexOf(Math.max(...w)));
  }
  const [a, b] = task.aufbauten as [Aufbau, Aufbau];
  return paar(seiteNaiv(a), seiteNaiv(b));
}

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
    case "elektromagnet": {
      const g = task.aufbauten[Number(answer)];
      const max = (f: (a: Aufbau) => number): number => Math.max(...task.aufbauten.map(f));
      if (g !== undefined && g.windungen === max((a) => a.windungen))
        return "Du hast vor allem auf die Windungen geachtet. Die Stärke hängt genauso vom Strom ab und davon, ob ein Eisenkern drin steckt. Rechne für jeden Aufbau alle drei zusammen.";
      if (g !== undefined && g.strom === max((a) => a.strom))
        return "Du hast vor allem auf die Stromstärke geachtet. Die Stärke hängt genauso von den Windungen ab und davon, ob ein Eisenkern drin steckt. Rechne für jeden Aufbau alle drei zusammen.";
      if (g?.kern === true)
        return "Ein Eisenkern macht den Magneten stärker, aber nicht beliebig: Wie oft er die Wirkung vervielfacht, steht auf der Seite. Rechne für jeden Aufbau Windungen, Strom und Kern zusammen.";
      return "Vergleiche die drei Dinge zusammen: Windungen, Stromstärke und Eisenkern. Wie sie zusammenwirken und wie viel der Kern bringt, steht auf der Seite.";
    }
    default:
      return treffer
        ? "Du hast angenommen, die Nadelspitze zeige zum Nordpol der Spule. Die Spitze ist aber der Nordpol der Nadel. Welcher Pol der Spule zieht einen Nordpol an? Prüfe so jede Spule einzeln."
        : "Prüfe jede Spule einzeln. Ist der Schalter offen, fließt kein Strom, und die Nadel bleibt in Ruhelage (nach Norden). Sonst schlägt die Spitze aus: Sie wird vom Südpol der Spule angezogen.";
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
        .map(
          (a, i) =>
            `${BUCHSTABEN[i]}: ${a.windungen} Wdg., ${String(a.strom).replace(".", ",")} A, ${a.kern ? "Kern" : "kein Kern"}.`,
        )
        .join(" ");
    default:
      return task.aufbauten
        .map((a, i) => {
          const aus = ausschlagVon(a);
          return `Spule ${BUCHSTABEN[i]}: ${a.windungen} Windungen, ${a.kern ? "mit" : "ohne"} Eisenkern, Schalter ${
            a.strom === 0 ? "offen" : "zu"
          }; die Nadel darunter ${aus === 0 ? "bleibt in Ruhelage und zeigt nach Norden" : `schlägt nach ${aus > 0 ? "links" : "rechts"} aus`}.`;
        })
        .join(" ");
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
    "Zwei Spulen A und B, deren Batteriepolung verdeckt ist, je mit einem Schalter und einer Kompassnadel darunter. Das Kind liest für jede Spule am Ausschlag der Nadel ab, wo ihr Nordpol liegt oder dass sie keinen hat (Schalter offen).",
};

export const about = {
  task: Object.values(ABOUT).join(" Oder: "),
  answer: "pol: Kästchen der gewählten Spulen; sonst eine Option; danach „Prüfen“.",
  correct:
    "Richtig ist, was die Rechnung von Spule.ts ergibt: Strom vorn nach unten heißt Nordpol rechts; die Stärke ist Windungen mal Stromstärke, bei Eisenkern mal 3; die Nadelspitze zeigt zum Südpol der Spule.",
  mistakes: FEHLER.map((f) => f.text),
};
