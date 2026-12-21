// Die Logik von FeldAufgabe.vue: Magnetfelder lesen. Rein und deterministisch: gleicher Seed, gleiche Aufgabe.
// Die Zeichnung zeigt, was gegeben ist (Nadeln, Magnet unter der Abdeckung, Punkt, Drähte); der Aufgabentext nennt es nicht.
import {
  RICHTUNGEN,
  abstandZurMitte,
  aufbau,
  betrag,
  draehte,
  feld,
  imKoerper,
  nadelWinkel,
  richtungVon,
  wahl,
  zufall,
} from "./Magnet.ts";
import type { Aufbau, Richtung, Vek } from "./Magnet.ts";

export type Art = "pol" | "nadel" | "strom" | "erde";

export interface Props {
  art: Art;
  /** Unter der Abdeckung liegt nie eine Spule (Kapitel 1). */
  ohneSpule?: boolean;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** Die Id der gewählten Option. */
export type Answer = string;

/** Die Zeichnung der Aufgabe: die Props von Feldbild.vue. */
export interface Bild {
  name: string;
  quelle: "stab" | "hufeisen" | "leiter" | "erde" | "spule";
  winkel: number;
  umgekehrt: boolean;
  mitteX?: number;
  mitteY?: number;
  darstellung: "nadeln" | "keine";
  abdecken: boolean;
  ohneAchsen?: boolean;
  punktX?: number;
  punktY?: number;
  strom?: number;
  stromLinks?: number;
  hintergrund: boolean;
}

export interface Task {
  art: Art;
  bild: Bild;
  optionen: { id: string; text: string }[];
  richtig: string;
  naiv: string;
  /** Die Zahlen der Aufgabe für den Tutor und die Rückmeldung. */
  daten: Record<string, number | string>;
}

const aufbauVon = (b: Bild): Aufbau => {
  if (b.quelle === "erde") return aufbau("erde");
  if (b.quelle === "spule")
    return aufbau("spule", { winkel: b.winkel, windungen: 8, strom: b.strom ?? 1, x: b.mitteX ?? 0, y: b.mitteY ?? 0 });
  if (b.quelle === "leiter")
    return { ...draehte(b.stromLinks ?? 0, b.strom ?? 0), hintergrund: b.hintergrund ? { x: 0, y: 0.2 } : undefined };
  return aufbau(b.quelle, { winkel: b.winkel, umgekehrt: b.umgekehrt, x: b.mitteX ?? 0, y: b.mitteY ?? 0 });
};

/** Das Feld, das die Zeichnung der Aufgabe zeigt. */
export const aufbauDerAufgabe = (t: Task): Aufbau => aufbauVon(t.bild);

const mischen = <T>(next: () => number, liste: readonly T[]): T[] => {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j] as T, kopie[i] as T];
  }
  return kopie;
};

// die Nadeln, an denen man die Seiten abliest: nicht auf den Achsen, sondern daneben
const SEITEN: { id: Richtung; x: number; y: number; text: string }[] = [
  { id: "oben", x: 1, y: 3, text: "oben" },
  { id: "rechts", x: 3, y: -1, text: "rechts" },
  { id: "unten", x: -1, y: -3, text: "unten" },
  { id: "links", x: -3, y: 1, text: "links" },
];

/** Naiver Löser für pol: die Seite, zu der die Nadelspitze am deutlichsten hinzeigt, ist der Nordpol. */
function naivPol(a: Aufbau): Richtung {
  let beste = SEITEN[0] as (typeof SEITEN)[number];
  let bestWert = -Infinity;
  for (const s of SEITEN) {
    const w = (nadelWinkel(a, s) * Math.PI) / 180;
    const nach = -(Math.cos(w) * s.x + Math.sin(w) * s.y); // Spitze zeigt zur Mitte
    if (nach > bestWert) {
      bestWert = nach;
      beste = s;
    }
  }
  return beste.id;
}

// ---------------------------------------------------------------------------------------------------------------
// pol: ein Magnet unter einer Abdeckung, rundherum Nadeln; auf welcher Seite liegt der Nordpol?

function pol(seed: number, ohneSpule = false): Task {
  const next = zufall(seed);
  const n0 = seed - 1;
  // der Nordpol liegt gleich oft auf jeder Seite (rechts, oben, links, unten), nach der Nummer verteilt
  const seite = (n0 + Math.floor(n0 / 4) + Math.floor(n0 / 16)) % 4;
  const umgekehrt = next() < 0.5;
  const winkel = (90 * seite + (umgekehrt ? 180 : 0)) % 360;
  const verschiebung = [-0.4, 0, 0.4];
  // gut jede dritte Aufgabe versteckt eine Spule mit Strom statt eines Stabmagneten
  const wuerfel = next();
  const spule = !ohneSpule && wuerfel < 0.35;
  const bild: Bild = {
    name: "Unter einer grauen Abdeckung liegt ein Stabmagnet oder eine Spule mit Strom. Rundherum stehen Kompassnadeln.",
    quelle: spule ? "spule" : "stab",
    winkel,
    umgekehrt: spule ? false : umgekehrt,
    ...(spule ? { strom: umgekehrt ? -1 : 1 } : {}),
    mitteX: wahl(next, verschiebung),
    mitteY: wahl(next, verschiebung),
    darstellung: "nadeln",
    abdecken: true,
    ohneAchsen: true,
    hintergrund: false,
  };
  const a = aufbauVon(bild);
  const n = a.nord as Vek;
  const richtig = richtungVon((Math.atan2(n.y - (bild.mitteY ?? 0), n.x - (bild.mitteX ?? 0)) * 180) / Math.PI);

  return {
    art: "pol",
    bild,
    optionen: SEITEN.map((s) => ({ id: s.id, text: `Der Nordpol liegt ${s.text}.` })),
    richtig,
    naiv: naivPol(a),
    daten: Object.fromEntries(SEITEN.map((s) => [s.id, richtungVon(nadelWinkel(a, s))])),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// nadel: ein beschrifteter Magnet und ein Punkt; wohin zeigt die Spitze einer Nadel dort?

function nadel(seed: number, planet = false): Task {
  const next = zufall(seed);
  const hufeisen = !planet && next() < 0.4;
  const winkel = planet ? 0 : 45 * Math.floor(next() * 8);
  const umgekehrt = planet ? false : next() < 0.5;
  const bild: Bild = {
    name: planet
      ? "Die Erde als Modell: ein Stabmagnet im Inneren, rundherum ein Punkt P."
      : hufeisen
        ? "Ein beschrifteter Hufeisenmagnet und ein Punkt P."
        : "Ein beschrifteter Stabmagnet und ein Punkt P.",
    quelle: planet ? "erde" : hufeisen ? "hufeisen" : "stab",
    winkel,
    umgekehrt,
    darstellung: "keine",
    abdecken: false,
    hintergrund: false,
  };
  const a = aufbauVon(bild);
  const n = a.nord as Vek;
  // Bezug: die Stärke des Feldes zwei Einheiten hinter dem Nordpol (die Ringe selbst liegen zu nah an den Polen)
  const sued = a.sued ?? { x: -n.x, y: -n.y };
  const lang = Math.hypot(n.x - sued.x, n.y - sued.y) || 1;
  const bez = planet
    ? betrag(feld(a, { x: 2.5, y: 0 }))
    : betrag(feld(a, { x: n.x + (2 * (n.x - sued.x)) / lang, y: n.y + (2 * (n.y - sued.y)) / lang }));
  let p: Vek = { x: 3, y: 2 };
  let richtig: Richtung = "rechts";
  let naiv: Richtung = "links";
  // alle Stellen sammeln, die taugen; auf der Erde danach eine Richtung je Nummer reihum wählen, damit jede gleich oft
  // vorkommt
  const kandidaten: { q: Vek; r: Richtung; z: Richtung }[] = [];
  // die Erde ist immer gleich: ihre Stellen kommen aus einem festen Raster (einmal gerechnet), die Magnete aus Zufall
  const raster: Vek[] = [];
  if (planet) for (let ix = -9; ix <= 9; ix++) for (let iy = -5; iy <= 5; iy++) raster.push({ x: ix / 2, y: iy / 2 });
  for (let versuch = 0; versuch < (planet ? raster.length : 400); versuch++) {
    const q = planet
      ? (raster[versuch] as Vek)
      : { x: Math.round((next() * 9 - 4.5) * 2) / 2, y: Math.round((next() * 5.4 - 2.7) * 2) / 2 };
    if (planet ? Math.hypot(q.x, q.y) < (a.kugel ?? 0) + 0.8 : imKoerper(a, q, 0.9)) continue;
    if (betrag(feld(a, q)) < 0.05 * bez) continue;
    // auf der Erde: weder genau am Äquator (dort zeigt die Nadel nach oben) noch auf den Beschriftungen der Pole
    if (planet && (Math.abs(q.y) < 1 || (Math.abs(q.x) < 3.3 && Math.abs(q.y) > 0.8 && Math.abs(q.y) < 2.4))) continue;
    const w = nadelWinkel(a, q);
    if (abstandZurMitte(w) > 11) continue;
    const r = richtungVon(w);
    // Mensch ohne die Seite: am Magneten zeigt die Spitze zum Nordpol, auf der Erde nach Norden (oben)
    const z: Richtung = planet ? "oben" : richtungVon((Math.atan2(n.y - q.y, n.x - q.x) * 180) / Math.PI);
    if (r === z) continue;
    kandidaten.push({ q, r, z });
    if (!planet) break;
  }
  const gruppen = [...new Set(kandidaten.map((c) => c.r))].sort();
  const n0 = seed - 1;
  const gruppe = kandidaten.filter((c) => c.r === gruppen[(n0 + Math.floor(n0 / 5)) % Math.max(1, gruppen.length)]);
  const gewaehlt = planet ? gruppe[Math.floor(next() * gruppe.length)] : kandidaten[0];
  if (gewaehlt !== undefined) {
    p = gewaehlt.q;
    richtig = gewaehlt.r;
    naiv = gewaehlt.z;
  }
  // Rückfall, falls keine Stelle taugte: der Schlüssel kommt trotzdem aus der Rechnung
  richtig = richtungVon(nadelWinkel(a, p));
  const k = RICHTUNGEN.indexOf(richtig);
  const gegen = RICHTUNGEN[(k + 4) % 8] as Richtung;
  const uebrig = RICHTUNGEN.filter((r) => r !== richtig && r !== naiv && r !== gegen);
  const vier = new Set<Richtung>([richtig, naiv, gegen]);
  while (vier.size < 4) vier.add(wahl(next, uebrig));
  // die Lösung gleich oft auf jedem Platz
  const platz = (n0 + Math.floor(n0 / 4)) % 4;
  const falsche = mischen(
    next,
    [...vier].filter((r) => r !== richtig),
  );
  const optionen = [...falsche.slice(0, platz), richtig, ...falsche.slice(platz)].map((r) => ({
    id: r,
    text: `Nach ${r}`,
  }));
  return {
    art: planet ? "erde" : "nadel",
    bild: { ...bild, punktX: p.x, punktY: p.y },
    optionen,
    richtig,
    naiv,
    daten: { px: p.x, py: p.y, gegen },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// strom: zwei Drähte senkrecht zum Bild, rundherum Nadeln; wie fließt der Strom in jedem?

// Je Draht: aus dem Bild (+), in das Bild (−) oder kein Strom (0); nie beide ohne Strom
const DRAHT_TEXT: Record<string, string> = { "+": "aus dem Bild", "-": "in das Bild", "0": "kein Strom" };
const STROM_FAELLE = ["+-", "0+", "--", "+0", "-+", "0-", "++", "-0"] as const;
const stromText = (id: string): string =>
  `Draht 1 ${DRAHT_TEXT[id[0] as string] as string}, Draht 2 ${DRAHT_TEXT[id[1] as string] as string}`.replace(
    /Draht (\d) kein Strom/g,
    "Draht $1 ohne Strom",
  );
const vzVon = (c: string | undefined): number => (c === "+" ? 1 : c === "-" ? -1 : 0);
/** Die Stelle, an der die Nadel über Draht 1 und über Draht 2 steht. */
const UEBER = [
  { x: -2, y: 1 },
  { x: 2, y: 1 },
];

/** Der Mensch ohne die Seite: Laufen die Nadeln über dem Draht nach rechts (im Uhrzeigersinn), kommt der Strom aus dem Bild. */
const stromNaiv = (a: Aufbau): string =>
  UEBER.map((p, k) => {
    const d = a.draehte[k];
    // ohne Strom laufen die Nadeln nicht um den Draht; das sieht man
    if (d === undefined || d.i === 0) return "0";
    const w = nadelWinkel(a, p);
    return Math.cos((w * Math.PI) / 180) > 0 ? "+" : "-";
  }).join("");

function strom(seed: number): Task {
  const next = zufall(seed);
  const n = seed - 1;
  const richtig = STROM_FAELLE[(n + Math.floor(n / 8) * 3) % 8] as string;
  const bild: Bild = {
    name: "Zwei Drähte stehen senkrecht zum Bild, Draht 1 links und Draht 2 rechts. Rundherum stehen Kompassnadeln.",
    quelle: "leiter",
    winkel: 0,
    umgekehrt: false,
    darstellung: "nadeln",
    abdecken: false,
    stromLinks: vzVon(richtig[0]),
    strom: vzVon(richtig[1]),
    hintergrund: true,
  };
  const a = aufbauVon(bild);
  const naiv = stromNaiv(a);
  // vier Optionen: die Lösung, der naive Fehler und zwei weitere Fälle; die Lösung an wechselnder Stelle
  const andere = mischen(
    next,
    STROM_FAELLE.filter((f) => f !== richtig && f !== naiv),
  );
  const drei = [naiv, ...andere].filter((f, k, l) => f !== richtig && l.indexOf(f) === k).slice(0, 3);
  const platz = (n + Math.floor(n / 4)) % 4;
  const ids = [...drei.slice(0, platz), richtig, ...drei.slice(platz)];
  return {
    art: "strom",
    bild,
    optionen: ids.map((id) => ({ id, text: stromText(id) })),
    richtig,
    naiv,
    daten: Object.fromEntries(UEBER.map((p, k) => [`oben${k + 1}`, richtungVon(nadelWinkel(a, p))])),
  };
}

// ---------------------------------------------------------------------------------------------------------------

/** Die Aufgabe zu einer Nummer. */
export function generate(seed: number, props?: Props): Task {
  switch (props?.art ?? "pol") {
    case "nadel":
      return nadel(seed);
    case "erde":
      return nadel(seed, true);
    case "strom":
      return strom(seed);
    default:
      return pol(seed, props?.ohneSpule === true);
  }
}

export const check = (task: Task, answer: Answer): boolean => answer === task.richtig;
export const solution = (task: Task): Answer => task.richtig;

/** Eine falsche Antwort: die des naiven Lösers. */
export const wrong = (task: Task): Answer => task.naiv;

/**
 * Die Antwort eines Menschen mit einer Alltagsregel, ohne die Seite, nur aus der Zeichnung: pol, die Nadelspitzen
 * zeigen zum Nordpol; nadel, die Spitze zeigt zum Nordpol des Magneten; erde, die Spitze zeigt nach Norden (oben);
 * strom, laufen die Nadeln über dem Draht nach rechts, kommt der Strom aus dem Bild.
 */
export function naiv(task: Task): Answer {
  const a = aufbauDerAufgabe(task);
  if (task.art === "strom") return stromNaiv(a);
  if (task.art === "pol") return naivPol(a);
  if (task.art === "erde") return "oben";
  const n = a.nord as Vek;
  const px = task.bild.punktX ?? 0;
  const py = task.bild.punktY ?? 0;
  return richtungVon((Math.atan2(n.y - py, n.x - px) * 180) / Math.PI);
}

interface Fehler {
  art: Art;
  text: string;
  antwort: (t: Task) => string | undefined;
}
const FEHLER: Fehler[] = [
  {
    art: "pol",
    text: "Die Seite genommen, zu der die Nadelspitzen hinzeigen. Die Spitze ist aber der Nordpol der Nadel und wird vom Südpol des Magneten angezogen.",
    antwort: (t) => t.naiv,
  },
  {
    art: "nadel",
    text: "Die Nadelspitze zum Nordpol des Magneten gerichtet, statt der Feldlinie zu folgen.",
    antwort: (t) => t.naiv,
  },
  {
    art: "nadel",
    text: "Die Richtung der Feldlinie umgekehrt gelesen: vom Südpol zum Nordpol statt vom Nordpol zum Südpol.",
    antwort: (t) => String(t.daten["gegen"]),
  },
  {
    art: "erde",
    text: "Die Spitze nach oben gerichtet, so wie ein Kompass am Äquator nach Norden zeigt, statt der Feldlinie am Ort zu folgen.",
    antwort: (t) => t.naiv,
  },
  {
    art: "erde",
    text: "Die Richtung der Feldlinie umgekehrt gelesen: vom Nordpol zum Südpol der Erde statt umgekehrt.",
    antwort: (t) => String(t.daten["gegen"]),
  },
  {
    art: "strom",
    text: "Den Umlaufsinn der Nadeln falsch herum mit der Stromrichtung verbunden (Uhrzeigersinn für „aus dem Bild“).",
    antwort: (t) => t.naiv,
  },
];

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const treffer = FEHLER.filter((f) => f.art === task.art).findIndex((f) => f.antwort(task) === answer);
  switch (task.art) {
    case "pol":
      return treffer >= 0
        ? "Du hast die Seite gewählt, zu der die Nadelspitzen zeigen. Die Spitze ist der Nordpol der Nadel, und der wird vom Südpol des Magneten angezogen. Sieh dir an, auf welcher Seite die Spitzen vom Magneten wegzeigen."
        : "Sieh dir die Nadeln an den vier Seiten an: Zeigen die Spitzen zum Magneten hin oder von ihm weg? Daraus folgt, welcher Pol dort liegt.";
    case "erde":
      return treffer === 0
        ? "Du hast die Nadel nach oben gerichtet. Das gilt nur genau am Äquator. Die Nadel folgt der Feldlinie an ihrem Ort, und diese Linien laufen um die Erde herum, wie bei einem Stabmagneten."
        : treffer === 1
          ? "Du hast die Linie in der falschen Richtung gelesen. Außen laufen die Feldlinien vom Nordpol zum Südpol des Erdmagneten, und die Spitze zeigt mit."
          : "Verfolge die Feldlinie, die durch den Punkt P läuft: Sie verläuft außen vom Nordpol des Erdmagneten zu seinem Südpol. Die Spitze zeigt in diese Richtung.";
    case "nadel":
      return treffer === 0
        ? "Du hast die Spitze zum Nordpol des Magneten gerichtet. Die Nadel folgt aber der Feldlinie an ihrem Ort, und die Feldlinien laufen außen vom Nordpol zum Südpol. Verfolge die Linie durch den Punkt."
        : treffer === 1
          ? "Du hast die Linie in der falschen Richtung gelesen. Außerhalb des Magneten laufen die Feldlinien vom Nordpol zum Südpol, und die Spitze zeigt mit."
          : "Zeichne die Feldlinie, die durch den Punkt P läuft: Sie verläuft außen vom Nordpol zum Südpol. Die Spitze zeigt in die Richtung, in die sich die Linie dort bewegt.";
    default:
      return treffer === 0
        ? "Du hast den Umlauf der Nadeln falsch herum mit der Stromrichtung verbunden. Lege den Daumen der rechten Hand in die Stromrichtung: Die gekrümmten Finger zeigen, wie die Nadelspitzen umlaufen. Prüfe so jeden Draht mit Strom."
        : "Prüfe jeden Draht einzeln. Laufen die Nadeln nicht im Kreis um einen Draht, fließt dort kein Strom; sie folgen dann nur dem anderen Draht und der Erde. Sonst: Laufen die Nadelspitzen im Uhrzeigersinn oder dagegen? Die Rechte-Hand-Regel verbindet den Umlauf mit der Stromrichtung.";
  }
}

/** Die Zahlen der Aufgabe als Text, für alle ohne die Zeichnung (und für den Tutor). */
export const angaben = (task: Task): string => {
  const d = task.daten;
  switch (task.art) {
    case "pol":
      return `Unter einer Abdeckung liegt ein Stabmagnet oder eine Spule mit Strom. Die Spitze der Nadel zeigt in der Nähe der oberen Seite nach ${String(d["oben"])}, in der Nähe der rechten Seite nach ${String(d["rechts"])}, in der Nähe der unteren Seite nach ${String(d["unten"])} und in der Nähe der linken Seite nach ${String(d["links"])}.`;
    case "erde": {
      const g = (v: unknown) => String(Math.round(Number(v) * 10) / 10).replace(".", ",");
      return `Die Erde ist ein Stabmagnet: sein Südpol liegt im Norden, sein Nordpol im Süden. Die Erde liegt in der Mitte bei (0 | 0), oben ist Norden. Der Punkt P liegt bei (${g(d["px"])} | ${g(d["py"])}).`;
    }
    case "nadel": {
      const a = aufbauDerAufgabe(task);
      const n = a.nord as Vek;
      const s = a.sued as Vek;
      const f = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");
      return `Der ${task.bild.quelle === "stab" ? "Stabmagnet" : "Hufeisenmagnet"} hat den Nordpol bei (${f(n.x)} | ${f(n.y)}) und den Südpol bei (${f(s.x)} | ${f(s.y)}). Der Punkt P liegt bei (${f(Number(d["px"]))} | ${f(Number(d["py"]))}).`;
    }
    default:
      return `Die Spitze der Nadel zeigt oberhalb von Draht 1 nach ${String(d["oben1"])} und oberhalb von Draht 2 nach ${String(d["oben2"])}.`;
  }
};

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
    return a === undefined || check(task, a) || !task.optionen.some((o) => o.id === a) ? undefined : a;
  });
}

const ABOUT: Record<Art, string> = {
  pol: "Ein Stabmagnet liegt unter einer Abdeckung, rundherum stehen Kompassnadeln. Das Kind wählt die Seite, auf der der Nordpol liegt (oben, rechts, unten, links).",
  erde: "Die Erde als Modell mit einem Stabmagneten im Inneren und ein Punkt P. Das Kind wählt, in welche von vier Richtungen die Spitze einer Nadel in P zeigt.",
  nadel:
    "Ein beschrifteter Stab- oder Hufeisenmagnet und ein Punkt P. Das Kind wählt, in welche von vier Richtungen die Spitze einer Nadel in P zeigt.",
  strom:
    "Zwei Drähte stehen senkrecht zum Bild, rundherum Nadeln. Das Kind wählt für jeden Draht, ob der Strom aus dem Bild, in das Bild oder gar nicht fließt.",
};

export const about = {
  task: Object.values(ABOUT).join(" Oder: "),
  answer: "Das Kind wählt eine Option und drückt „Prüfen“.",
  correct:
    "Richtig ist die Option, die das Feld der Zeichnung beschreibt, so wie es die Rechnung von Magnet.ts zeigt: Feldlinien laufen außen vom Nordpol zum Südpol, die Nadelspitze zeigt mit; ein Südpol zieht die Nadelspitze an; um einen Draht laufen die Nadeln nach der Rechte-Hand-Regel.",
  mistakes: FEHLER.map((f) => f.text),
};
