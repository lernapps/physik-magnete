// Rechenkern der Magnet-Komponenten: ohne Zufall, ohne Uhr. Anzeige und Prüfung rechnen mit diesem Code.
// Ein Magnet, eine Spule und ein Hufeisen sind Stapel von Kreisströmen; das Feld kommt aus dem Gesetz von
// Biot und Savart, numerisch summiert. Die Ebene des Bildes ist die x-y-Ebene, y zeigt im Bild nach oben.
// Längen sind Bildeinheiten (eine Einheit sind 30 Pixel); Spannungen und Zeiten sind in V und s.

export interface Vek {
  x: number;
  y: number;
}

/** Ein Kreisstrom: Mitte, Achse (Einheitsvektor in der Bildebene), Radius und Strom. Positiver Strom: das Feld zeigt in der Mitte entlang der Achse. */
export interface Ring {
  x: number;
  y: number;
  nx: number;
  ny: number;
  r: number;
  i: number;
}

export type Quelle = "stab" | "hufeisen" | "spule" | "leiter" | "erde";

/** Ein Rechteck des Körpers (für Zeichnung und Innenraum), um seine Mitte gedreht. */
export interface Rechteck {
  x: number;
  y: number;
  /** halbe Länge entlang der Achse und halbe Breite */
  a: number;
  b: number;
  nx: number;
  ny: number;
  /** Anteil des Körpers, der Nordpol ist: 0 = ganz Südpol, 1 = ganz Nordpol, 0,5 = die Hälfte in Richtung der Achse. */
  nord: number;
}

/** Ein Aufbau: Ringe, Körper, Pole und was dazugehört. */
export interface Aufbau {
  quelle: Quelle;
  ringe: Ring[];
  /** Drähte senkrecht zur Bildebene: Ort und Strom (positiv: aus dem Bild heraus). */
  draehte: { x: number; y: number; i: number }[];
  koerper: Rechteck[];
  nord?: Vek | undefined;
  sued?: Vek | undefined;
  /** Gleichmäßiges Hintergrundfeld (Erdfeld), in denselben Einheiten wie das Feld der Ringe. */
  hintergrund?: Vek | undefined;
  /** Startpunkte für Feldlinien, die jeweils in beide Richtungen verfolgt werden. */
  saat: Vek[];
  /** Radius der Erdkugel, wenn eine gezeichnet wird. */
  kugel?: number;
}

const WEICH = 0.04;
const SCHRITTE = 28;

/** Die Flussdichte aller Ringe und Drähte am Punkt p, in Bildeinheiten, ohne Einheit (Ströme zählen 1). */
export function feld(a: Aufbau, p: Vek): Vek {
  let bx = a.hintergrund?.x ?? 0;
  let by = a.hintergrund?.y ?? 0;
  for (const d of a.draehte) {
    const dx = p.x - d.x;
    const dy = p.y - d.y;
    const q = dx * dx + dy * dy + WEICH;
    bx += (-d.i * dy) / q;
    by += (d.i * dx) / q;
  }
  for (const g of a.ringe) {
    // Ring: Punkte C + r (cos φ · u + sin φ · w), u = (−ny, nx, 0), w = (0, 0, 1)
    const ux = -g.ny;
    const uy = g.nx;
    for (let k = 0; k < SCHRITTE; k++) {
      const phi = ((k + 0.5) / SCHRITTE) * 2 * Math.PI;
      const c = Math.cos(phi);
      const s = Math.sin(phi);
      const qx = g.x + g.r * c * ux;
      const qy = g.y + g.r * c * uy;
      const qz = g.r * s;
      // Länge des Wegstücks: r dφ (−sin φ · u + cos φ · w)
      const tx = -s * ux;
      const ty = -s * uy;
      const tz = c;
      const rx = p.x - qx;
      const ry = p.y - qy;
      const rz = -qz;
      const n3 = (rx * rx + ry * ry + rz * rz + WEICH * WEICH) ** 1.5;
      const f = (g.i * g.r * ((2 * Math.PI) / SCHRITTE)) / n3;
      bx += f * (ty * rz - tz * ry);
      by += f * (tz * rx - tx * rz);
    }
  }
  return { x: bx, y: by };
}

/** Der Betrag des Feldes. */
export const betrag = (v: Vek): number => Math.hypot(v.x, v.y);

const drehe = (v: Vek, grad: number): Vek => {
  const w = (grad * Math.PI) / 180;
  return { x: v.x * Math.cos(w) - v.y * Math.sin(w), y: v.x * Math.sin(w) + v.y * Math.cos(w) };
};

/** Ein Stapel Ringe entlang einer Strecke von (x0, y0) nach (x1, y1). */
function stapel(x0: number, y0: number, x1: number, y1: number, anzahl: number, r: number, i: number): Ring[] {
  const l = Math.hypot(x1 - x0, y1 - y0);
  const nx = (x1 - x0) / l;
  const ny = (y1 - y0) / l;
  return Array.from({ length: anzahl }, (_, k) => {
    const t = anzahl === 1 ? 0.5 : k / (anzahl - 1);
    return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, nx, ny, r, i };
  });
}

export interface Optionen {
  /** Drehung des ganzen Aufbaus in Grad, gegen den Uhrzeigersinn. */
  winkel?: number;
  /** Magnet verkehrt herum (Nordpol und Südpol tauschen). */
  umgekehrt?: boolean;
  /** Mitte des Aufbaus. */
  x?: number;
  y?: number;
  /** Spule: Windungen, Strom (negativ: andere Richtung). */
  windungen?: number;
  strom?: number;
}

function ordne(a: Aufbau, o: Optionen): Aufbau {
  const w = o.winkel ?? 0;
  const cx = o.x ?? 0;
  const cy = o.y ?? 0;
  const f = (p: Vek): Vek => {
    const q = drehe(p, w);
    return { x: q.x + cx, y: q.y + cy };
  };
  return {
    ...a,
    ringe: a.ringe.map((g) => {
      const m = f(g);
      const n = drehe({ x: g.nx, y: g.ny }, w);
      return { ...g, x: m.x, y: m.y, nx: n.x, ny: n.y };
    }),
    koerper: a.koerper.map((k) => {
      const m = f(k);
      const n = drehe({ x: k.nx, y: k.ny }, w);
      return { ...k, x: m.x, y: m.y, nx: n.x, ny: n.y };
    }),
    saat: a.saat.map(f),
    nord: a.nord === undefined ? undefined : f(a.nord),
    sued: a.sued === undefined ? undefined : f(a.sued),
  };
}

/** Länge, Radius und Zahl der Ringe des Stabmagneten. */
export const STAB = { laenge: 4, halb: 0.45, ringe: 17 };

/** Ein Stabmagnet: der Nordpol liegt rechts, wenn nichts gedreht oder umgekehrt ist. */
export function stab(o: Optionen = {}): Aufbau {
  const s = o.umgekehrt === true ? -1 : 1;
  const h = STAB.laenge / 2;
  return ordne(
    {
      quelle: "stab",
      ringe: stapel(-h * s, 0, h * s, 0, STAB.ringe, STAB.halb, 1),
      draehte: [],
      koerper: [{ x: 0, y: 0, a: h, b: STAB.halb, nx: s, ny: 0, nord: 0.5 }],
      saat: [0.6, 0.9, 1.4, 2, 2.8, -0.6, -0.9, -1.4, -2, -2.8].map((y) => ({ x: 0, y })),
      nord: { x: h * s, y: 0 },
      sued: { x: -h * s, y: 0 },
    },
    o,
  );
}

/** Ein Hufeisenmagnet, offen nach oben: der Nordpol steht oben rechts, wenn nichts gedreht oder umgekehrt ist. */
export function hufeisen(o: Optionen = {}): Aufbau {
  const s = o.umgekehrt === true ? -1 : 1;
  const xl = -0.8 * s;
  const xr = 0.8 * s;
  const ringe = [
    ...stapel(xl, 1.3, xl, -0.95, 18, 0.3, 1),
    ...stapel(xl, -1.3, xr, -1.3, 13, 0.3, 1),
    ...stapel(xr, -0.95, xr, 1.3, 18, 0.3, 1),
  ];
  return ordne(
    {
      quelle: "hufeisen",
      ringe,
      draehte: [],
      koerper: [
        { x: xl, y: 0.175, a: 1.125, b: 0.35, nx: 0, ny: -1, nord: 0 },
        { x: 0, y: -1.3, a: 1.15, b: 0.35, nx: s, ny: 0, nord: 0.5 },
        { x: xr, y: 0.175, a: 1.125, b: 0.35, nx: 0, ny: 1, nord: 1 },
      ],
      saat: [-0.6, 0, 0.6, 1.2, 1.9, 2.6, 3.2].map((y) => ({ x: 0, y })),
      nord: { x: xr, y: 1.3 },
      sued: { x: xl, y: 1.3 },
    },
    o,
  );
}

/** Eine Spule (Achse waagerecht): positiver Strom heißt, das Feld zeigt nach rechts, der Nordpol liegt rechts. */
export function spule(o: Optionen = {}): Aufbau {
  const n = Math.max(1, Math.round(o.windungen ?? 8));
  const i = o.strom ?? 1;
  const l = Math.max(1.6, Math.min(4, n * 0.34));
  const rechts = i >= 0;
  return ordne(
    {
      quelle: "spule",
      ringe: stapel(-l / 2, 0, l / 2, 0, n, 0.7, i === 0 ? 0 : Math.sign(i)),
      draehte: [],
      koerper: [],
      saat: [0.15, 0.4, 2, 3, -0.15, -0.4, -2, -3].map((y) => ({ x: 0, y })),
      nord: i === 0 ? undefined : { x: (rechts ? 1 : -1) * (l / 2), y: 0 },
      sued: i === 0 ? undefined : { x: (rechts ? -1 : 1) * (l / 2), y: 0 },
    },
    o,
  );
}

/** Länge einer Spule mit n Windungen. */
export const spulenLaenge = (n: number): number => Math.max(1.6, Math.min(4, n * 0.34));

/** Zwei gerade Drähte senkrecht zum Bild, links und rechts; positiv: der Strom kommt aus dem Bild. */
export function draehte(links: number, rechts: number, hintergrund?: Vek): Aufbau {
  return {
    quelle: "leiter",
    ringe: [],
    draehte: [
      { x: -2, y: 0, i: links },
      { x: 2, y: 0, i: rechts },
    ],
    koerper: [],
    saat: [],
    hintergrund,
  };
}

/** Die Erde als Stabmagnet: oben liegt der geografische Nordpol, dort liegt der magnetische Südpol. */
export function erde(): Aufbau {
  return {
    quelle: "erde",
    ringe: stapel(0, 0.7, 0, -0.7, 9, 0.25, 1),
    draehte: [],
    koerper: [],
    saat: [1.7, 2.6, 4, -1.7, -2.6, -4].map((x) => ({ x, y: 0 })),
    kugel: 1.3,
    nord: { x: 0, y: -0.9 },
    sued: { x: 0, y: 0.9 },
  };
}

/** Der Aufbau zu einer Quelle. */
export function aufbau(q: Quelle, o: Optionen = {}): Aufbau {
  switch (q) {
    case "hufeisen":
      return hufeisen(o);
    case "spule":
      return spule(o);
    case "leiter":
      return draehte(0, o.strom ?? 1);
    case "erde":
      return erde();
    default:
      return stab(o);
  }
}

/** Ob der Punkt im Körper liegt (mit Rand `rand`). */
export function imKoerper(a: Aufbau, p: Vek, rand = 0): boolean {
  return a.koerper.some((k) => {
    const dx = p.x - k.x;
    const dy = p.y - k.y;
    const l = dx * k.nx + dy * k.ny;
    const q = -dx * k.ny + dy * k.nx;
    return Math.abs(l) <= k.a + rand && Math.abs(q) <= k.b + rand;
  });
}

/** Das Feld, das eine Kompassnadel am Punkt spürt: Richtung des Feldes. Winkel in Grad, 0 = nach rechts, gegen den Uhrzeigersinn. */
export function nadelWinkel(a: Aufbau, p: Vek): number {
  const b = feld(a, p);
  return (Math.atan2(b.y, b.x) * 180) / Math.PI;
}

/** Die acht Richtungen, in die man eine Nadel beschreiben kann. */
export const RICHTUNGEN = [
  "rechts",
  "rechts oben",
  "oben",
  "links oben",
  "links",
  "links unten",
  "unten",
  "rechts unten",
] as const;
export type Richtung = (typeof RICHTUNGEN)[number];

/** Die nächste der acht Richtungen. */
export function richtungVon(winkel: number): Richtung {
  const k = Math.round((((winkel % 360) + 360) % 360) / 45) % 8;
  return RICHTUNGEN[k] as Richtung;
}

/** Wie weit der Winkel von der Mitte seiner Richtung entfernt ist (0 bis 22,5 Grad). */
export function abstandZurMitte(winkel: number): number {
  const w = (((winkel % 360) + 360) % 360) % 45;
  return Math.min(w, 45 - w);
}

/** Der Betrag des Feldes am Pol als Bezug: 1 heißt „so stark wie am Rand des Magneten“. */
export function bezug(a: Aufbau): number {
  const p = a.nord ?? { x: 1, y: 0 };
  const q = { x: p.x * 1.15, y: p.y * 1.15 };
  const b = betrag(feld({ ...a, hintergrund: undefined }, q));
  return b > 0 ? b : 1;
}

/**
 * Eine Feldlinie durch den Startpunkt, in beide Richtungen verfolgt. Sie endet, wenn sie in einen Körper läuft, das
 * Bild verlässt, sich schließt oder zu lang wird. Die Punkte laufen in Richtung des Feldes.
 */
export function feldlinie(a: Aufbau, start: Vek, grenze: Vek, schritt = 0.12, max = 260): Vek[] {
  const richtung = (q: Vek, z: number): Vek => {
    const b = feld(a, q);
    const l = betrag(b) || 1;
    return { x: (z * b.x) / l, y: (z * b.y) / l };
  };
  let geschlossen = false;
  const lauf = (z: number): Vek[] => {
    const punkte: Vek[] = [];
    let p = start;
    for (let k = 0; k < max; k++) {
      const k1 = richtung(p, z);
      const k2 = richtung({ x: p.x + (k1.x * schritt) / 2, y: p.y + (k1.y * schritt) / 2 }, z);
      p = { x: p.x + k2.x * schritt, y: p.y + k2.y * schritt };
      if (Math.abs(p.x) > grenze.x || Math.abs(p.y) > grenze.y) break;
      if (imKoerper(a, p)) break;
      punkte.push(p);
      if (z > 0 && k > 12 && Math.hypot(p.x - start.x, p.y - start.y) < schritt * 0.9) {
        geschlossen = true;
        break;
      }
    }
    return punkte;
  };
  const vor = lauf(1);
  if (geschlossen) return [start, ...vor];
  return [...lauf(-1).reverse(), start, ...vor];
}

/** Eine Feldlinie nur in Richtung des Feldes, bis `stopp` sie beendet, sie das Bild verlässt oder zu lang wird. */
function vorwaerts(a: Aufbau, start: Vek, grenze: Vek, stopp: (p: Vek, k: number) => boolean, schritt = 0.08): Vek[] {
  const punkte: Vek[] = [start];
  let p = start;
  for (let k = 0; k < 400; k++) {
    const r = (q: Vek): Vek => {
      const b = feld(a, q);
      const l = betrag(b) || 1;
      return { x: b.x / l, y: b.y / l };
    };
    const k1 = r(p);
    const k2 = r({ x: p.x + (k1.x * schritt) / 2, y: p.y + (k1.y * schritt) / 2 });
    p = { x: p.x + k2.x * schritt, y: p.y + k2.y * schritt };
    if (Math.abs(p.x) > grenze.x || Math.abs(p.y) > grenze.y) {
      punkte.push(p);
      break;
    }
    if (stopp(p, k)) break;
    punkte.push(p);
  }
  return punkte;
}

/** Ein Kreis aus Punkten um (x, y); gegen den Uhrzeigersinn, wenn `links` wahr ist. */
const kreis = (x: number, y: number, r: number, links: boolean): Vek[] =>
  Array.from({ length: 49 }, (_, k) => {
    const w = ((links ? k : -k) / 48) * 2 * Math.PI;
    return { x: x + r * Math.cos(w), y: y + r * Math.sin(w) };
  });

/**
 * Die Feldlinien, die ein Bild zeigt, jede als Punktfolge in Richtung des Feldes:
 * Stab und Hufeisen: außen vom Nordpol zum Südpol, die Linien beginnen rund um den Nordpol und enden am Körper.
 * Spule: innen gerade vom Südpol zum Nordpol, außen vom Nordpol zurück zum Südpol. Erde: außen vom magnetischen
 * Nordpol (im Süden) zum magnetischen Südpol (im Norden), bis zur Oberfläche. Draht: Kreise, nur das Feld des Drahts,
 * ohne das Erdfeld (das Bild sagt es).
 */
export function feldlinienBild(a: Aufbau, grenze: Vek): Vek[][] {
  const ohneErde: Aufbau = { ...a, hintergrund: undefined };
  if (a.quelle === "leiter") {
    const liste: Vek[][] = [];
    for (const d of a.draehte)
      if (d.i !== 0)
        for (const r of [0.6, 1.1, 1.7])
          if (Math.abs(d.x) + r < grenze.x && Math.abs(d.y) + r < grenze.y) liste.push(kreis(d.x, d.y, r, d.i > 0));
    return liste;
  }
  const n = a.nord;
  const s = a.sued;
  if (n === undefined || s === undefined) return [];
  if (a.quelle === "erde") {
    const r = (a.kugel ?? 1.3) + 0.04;
    const innen = (p: Vek, k: number): boolean => k > 3 && Math.hypot(p.x, p.y) < r;
    // Startpunkte auf der Oberfläche um den magnetischen Nordpol (unten), links und rechts gleich
    return [22, 40, 58, 76].flatMap((g) =>
      [-1, 1].map((seite) => {
        const w = (g * Math.PI) / 180;
        return vorwaerts(ohneErde, { x: seite * r * Math.sin(w), y: -r * Math.cos(w) }, grenze, innen);
      }),
    );
  }
  const l = Math.hypot(n.x - s.x, n.y - s.y) || 1;
  const d = { x: (n.x - s.x) / l, y: (n.y - s.y) / l };
  const e = { x: -d.y, y: d.x };
  const nahSued = (p: Vek): boolean => Math.hypot(p.x - s.x, p.y - s.y) < 0.25;
  if (a.quelle === "spule") {
    const m = { x: (n.x + s.x) / 2, y: (n.y + s.y) / 2 };
    const h = l / 2;
    const r = (a.ringe[0]?.r ?? 0.7) + 0.08;
    const imRohr = (p: Vek): boolean => {
      const u = (p.x - m.x) * d.x + (p.y - m.y) * d.y;
      const v = (p.x - m.x) * e.x + (p.y - m.y) * e.y;
      return Math.abs(u) < h && Math.abs(v) < r;
    };
    const liste: Vek[][] = [];
    for (const o of [-0.6, -0.4, -0.2, 0.2, 0.4, 0.6]) {
      const a0 = { x: m.x - h * d.x + o * e.x, y: m.y - h * d.y + o * e.y };
      const a1 = { x: m.x + h * d.x + o * e.x, y: m.y + h * d.y + o * e.y };
      // innen gerade, dann außen vom Nordpol zurück zum Südpol
      const aussen = vorwaerts(ohneErde, a1, grenze, (p, k) => k > 3 && imRohr(p));
      const ende = aussen[aussen.length - 1] as Vek;
      // endet die Linie am Südpol-Ende der Spule, schließt sie sich dort
      const schliesst = Math.hypot(ende.x - a0.x, ende.y - a0.y) < 0.7;
      liste.push([a0, ...aussen, ...(schliesst ? [a0] : [])]);
      // verlässt die Linie das Bild, kommt ihr Gegenstück von außen zum Südpol-Ende zurück (Feld umgekehrt verfolgt)
      if (!schliesst) {
        const umgekehrt: Aufbau = { ...ohneErde, ringe: ohneErde.ringe.map((g) => ({ ...g, i: -g.i })) };
        liste.push(vorwaerts(umgekehrt, a0, grenze, (p, k) => k > 3 && imRohr(p)).reverse());
      }
    }
    return liste;
  }
  // Stab und Hufeisen: Startpunkte vor der Stirnseite des Nordpols und neben seinem Ende, außerhalb des Körpers
  const nk = a.koerper.find((k) => k.nord === 1);
  const aus = nk === undefined ? d : { x: nk.nx, y: nk.ny };
  const quer = { x: -aus.y, y: aus.x };
  const starts: Vek[] = [];
  for (const g of [-40, -12, 12, 40]) {
    const w = (g * Math.PI) / 180;
    starts.push({
      x: n.x + 0.5 * (Math.cos(w) * aus.x + Math.sin(w) * quer.x),
      y: n.y + 0.5 * (Math.cos(w) * aus.y + Math.sin(w) * quer.y),
    });
  }
  if (a.quelle === "hufeisen") {
    // neben dem Nordschenkel: innen (zur Lücke, quer) und außen
    for (const t of [0.45, 1.0, 1.55])
      starts.push({ x: n.x - t * aus.x + 0.5 * quer.x, y: n.y - t * aus.y + 0.5 * quer.y });
    for (const t of [0.45, 1.1]) starts.push({ x: n.x - t * aus.x - 0.5 * quer.x, y: n.y - t * aus.y - 0.5 * quer.y });
  } else {
    // neben der Nordhälfte des Stabs, auf beiden Seiten: diese Linien kehren im Bild zum Südpol zurück
    const k = a.koerper[0];
    const b = (k?.b ?? 0.45) + 0.3;
    const h = l / 2;
    const m = { x: (n.x + s.x) / 2, y: (n.y + s.y) / 2 };
    for (const t of [0.5, 0.75, 0.95])
      for (const seite of [-1, 1])
        starts.push({ x: m.x + t * h * d.x + seite * b * e.x, y: m.y + t * h * d.y + seite * b * e.y });
  }
  const liste: Vek[][] = [];
  for (const start of starts) {
    if (imKoerper(a, start, 0.02)) continue;
    liste.push(vorwaerts(ohneErde, start, grenze, (p) => imKoerper(a, p, 0.02) || nahSued(p)));
  }
  return liste;
}

// ---------------------------------------------------------------------------------------------------------------
// Zufall (deterministisch je Nummer)

export function zufall(seed: number): () => number {
  // die Nummer wird verwürfelt, sonst geben benachbarte Nummern fast gleiche erste Zahlen
  let state = Math.imul((seed ^ 0x9e3779b9) >>> 0, 0x85ebca6b) >>> 0;
  state = Math.imul(state ^ (state >>> 13), 0xc2b2ae35) >>> 0;
  const naechste = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // die ersten Zahlen verwerfen: sie hängen noch eng an der Nummer
  for (let k = 0; k < 6; k++) naechste();
  return naechste;
}

/** Ein Element aus einer Liste nach der Zufallsfolge. */
export const wahl = <T>(next: () => number, liste: readonly T[]): T => liste[Math.floor(next() * liste.length)] as T;

/** Eine Zahl mit Dezimalkomma, gerundet, ohne überflüssige Nullen. */
export function zahl(wert: number, stellen = 1): string {
  const f = 10 ** stellen;
  const gerundet = Math.round(wert * f) / f;
  return String(Object.is(gerundet, -0) ? 0 : gerundet).replace(".", ",");
}

// ---------------------------------------------------------------------------------------------------------------
// Induktion: ein Magnet auf der Achse einer Spule. Längen in cm, Zeiten in s, Spannungen in V.

/** Länge des Stabmagneten bei der Induktion in cm. */
export const MAGNET_CM = 6;
const FLUSS_GRENZE = 14;
const FLUSS_SCHRITT = 0.25;
let tafel: number[] | undefined;
let steilste = 1;

/** Der Fluss durch eine Windung (Radius 1 cm) bei der Lage d des Mittelpunkts des Magneten, ungenormt. */
function fluss(d: number): number {
  const h = MAGNET_CM / 2;
  // Die Windung (Radius 0,5 cm) liegt innerhalb der Ringe des Magneten (Radius 0,6 cm): so bleibt das Feld in ihrer
  // Ebene glatt, auch wenn ein Ring genau in der Ebene liegt.
  const magnet: Aufbau = {
    quelle: "stab",
    ringe: stapel(d - h, 0, d + h, 0, 21, 0.6, 1),
    draehte: [],
    koerper: [],
    saat: [],
  };
  const n = 16;
  let summe = 0;
  for (let k = 0; k < n; k++) {
    const rho = (0.5 * (k + 0.5)) / n;
    summe += feld(magnet, { x: 0, y: rho }).x * rho;
  }
  return summe / n;
}

function flusstafel(): number[] {
  if (tafel === undefined) {
    const roh: number[] = [];
    for (let d = -FLUSS_GRENZE; d <= FLUSS_GRENZE + 1e-9; d += FLUSS_SCHRITT) roh.push(fluss(d));
    // Die Ringe des Magneten liegen in Abständen und machen das Feld wellig. Ein gleitender Mittelwert über einen Ringabstand glättet das.
    const glatt = (liste: number[]): number[] =>
      liste.map((_, i) => {
        let summe = 0;
        let anzahl = 0;
        for (let j = Math.max(0, i - 2); j <= Math.min(liste.length - 1, i + 2); j++) {
          summe += liste[j] as number;
          anzahl++;
        }
        return summe / anzahl;
      });
    const glattRoh = glatt(glatt(roh));
    const hoechst = Math.max(...glattRoh.map(Math.abs));
    tafel = glattRoh.map((f) => f / hoechst);
    steilste = Math.max(...tafel.slice(1).map((f, k) => Math.abs(f - (tafel as number[])[k]!) / FLUSS_SCHRITT));
  }
  return tafel;
}

/** Der Fluss durch eine Windung bei der Lage d (cm) des Magnetmittelpunkts, auf den Höchstwert 1 bezogen. */
export function flussBei(d: number): number {
  const t = flusstafel();
  const x = (Math.max(-FLUSS_GRENZE, Math.min(FLUSS_GRENZE, d)) + FLUSS_GRENZE) / FLUSS_SCHRITT;
  const i = Math.min(t.length - 2, Math.floor(x));
  const r = x - i;
  return (t[i] as number) * (1 - r) + (t[i + 1] as number) * r;
}

/** Die steilste Änderung des Flusses je cm. */
export function steilsteAenderung(): number {
  flusstafel();
  return steilste;
}

/** Die Spannung in V, die 600 Windungen bei dem steilsten Anstieg und 20 cm/s bei Magnetstärke 1 zeigen. */
export const SPITZE_BEZUG = 3;

/**
 * Die Spannung einer Spule mit n Windungen, wenn ein Magnet der Stärke s sich von d0 nach d1 in dt Sekunden bewegt.
 * Der Nordpol liegt rechts. Wächst der Fluss, ist die Spannung positiv (Zeiger nach rechts).
 */
export function induktion(n: number, staerke: number, d0: number, d1: number, dt: number): number {
  const k = SPITZE_BEZUG / (600 * steilsteAenderung() * 20);
  return (n * staerke * (flussBei(d1) - flussBei(d0)) * k) / dt;
}
