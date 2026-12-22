import { expect, test } from "vite-plus/test";
import {
  about,
  angaben,
  aufbauDerAufgabe,
  check,
  describe,
  generate,
  mistakes,
  naiv,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./FeldAufgabe.ts";
import type { Art } from "./FeldAufgabe.ts";
import { abstandZurMitte, nadelWinkel, richtungVon } from "./Magnet.ts";

const ARTEN: Art[] = ["pol", "nadel", "strom", "erde"];
const seeds = Array.from({ length: 67 }, (_, i) => i + 1);
const props = (art: Art) => ({ art, frage: "Frage?" });
const gen = (art: Art, seed: number) => generate(seed, props(art));

for (const art of ARTEN) {
  test(`${art}: die Lösung besteht, die falsche Antwort fällt durch, jede Aufgabe steht fest`, () => {
    for (const seed of seeds) {
      const task = gen(art, seed);
      expect(gen(art, seed)).toEqual(task);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(check(task, "gibt-es-nicht")).toBe(false);
      expect(task.optionen.some((o) => o.id === task.richtig)).toBe(true);
      expect(task.optionen.some((o) => o.id === task.naiv)).toBe(true);
    }
  });

  test(`${art}: der naive Löser liegt auf den meisten Aufgaben falsch`, () => {
    const falsch = seeds.filter((seed) => !check(gen(art, seed), naiv(gen(art, seed)))).length;
    expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
  });

  test(`${art}: die Richtige steht nicht immer an derselben Stelle, Optionen sind ähnlich lang`, () => {
    const plaetze = new Set(seeds.map((s) => gen(art, s).optionen.findIndex((o) => o.id === gen(art, s).richtig)));
    expect(plaetze.size).toBeGreaterThanOrEqual(art === "pol" ? 3 : 2);
    for (const seed of seeds) {
      const l = gen(art, seed).optionen.map((o) => o.text.length);
      expect(Math.max(...l) - Math.min(...l)).toBeLessThanOrEqual(12);
    }
  });

  test(`${art}: Rückmeldung nennt die Lösung nicht, Tutor-Tabelle passt zur Prüfung`, () => {
    for (const seed of seeds) {
      const task = gen(art, seed);
      expect(reason(task, solution(task), props(art))).toBeUndefined();
      for (const o of task.optionen) {
        if (o.id === task.richtig) continue;
        const grund = reason(task, o.id, props(art));
        expect(grund).toBeTruthy();
        // die Rückmeldung nennt die Option der Lösung nicht
        expect(grund).not.toContain(show(task.richtig, task));
      }
      for (const platz of template(props(art), "de").match(/\{(\w+)\}/g) ?? [])
        expect(params(task, props(art), "de")).toHaveProperty(platz.slice(1, -1));
      const m = mistakes(task, props(art));
      expect(m).toHaveLength(about.mistakes.length);
      expect(m.some((a) => a !== undefined)).toBe(true);
      for (const answer of m) if (answer !== undefined) expect(check(task, answer)).toBe(false);
      expect(describe(task, props(art), "de").task).toContain("Frage?");
      expect(describe(task, props(art), "de").task).toContain(angaben(task));
    }
  });

  test(`${art}: der Aufgabentext nennt die Lösung nicht`, () => {
    for (const seed of seeds) {
      const task = gen(art, seed);
      const text = describe(task, props(art), "de").task;
      if (art === "pol") expect(text).not.toContain("Nordpol liegt");
      if (art === "strom") expect(text).not.toContain("aus dem Bild");
    }
  });
}

test("pol: alle vier Seiten kommen vor; der Nordpol liegt dort, wo die Nadelspitzen vom Magneten wegzeigen", () => {
  const seiten = new Set(seeds.map((s) => gen("pol", s).richtig));
  expect(seiten).toEqual(new Set(["oben", "rechts", "unten", "links"]));
  // die Nadel neben der Seite des Nordpols zeigt vom Magneten weg, die neben der Seite des Südpols zu ihm hin
  const seite: Record<string, [number, number]> = { oben: [1, 3], rechts: [3, -1], unten: [-1, -3], links: [-3, 1] };
  for (const seed of seeds) {
    const t = gen("pol", seed);
    const a = aufbauDerAufgabe(t);
    const [x, y] = seite[t.richtig] as [number, number];
    const w = (nadelWinkel(a, { x, y }) * Math.PI) / 180;
    const nord = a.nord as { x: number; y: number };
    expect(Math.cos(w) * (x - nord.x) + Math.sin(w) * (y - nord.y)).toBeGreaterThan(0);
  }
});

test("nadel: die Antwort folgt der Feldlinie; der Nordpol-Fehler und der Umkehr-Fehler kommen vor", () => {
  const formen = new Set(seeds.map((s) => gen("nadel", s).bild.quelle));
  expect(formen).toEqual(new Set(["stab", "hufeisen"]));
  for (const seed of seeds) {
    const t = gen("nadel", seed);
    expect(t.richtig).not.toBe(t.naiv);
    expect(t.optionen).toHaveLength(4);
    expect(t.bild.punktX).toBeDefined();
    expect(t.optionen.some((o) => o.id === String(t.daten["gegen"]))).toBe(true);
  }
  const t = gen("nadel", 3);
  expect(reason(t, t.naiv)).toContain("Nordpol des Magneten");
});

test("erde: Punkte rund um die Erde, die Nadel folgt der Feldlinie, „nach oben“ ist der Fehler des Alltags", () => {
  for (const seed of seeds) {
    const t = gen("erde", seed);
    expect(t.naiv).toBe("oben");
    expect(t.richtig).not.toBe("oben");
    expect(t.bild.quelle).toBe("erde");
    expect(t.optionen).toHaveLength(4);
  }
  const richtungen = new Set(seeds.map((s) => gen("erde", s).richtig));
  expect(richtungen.size).toBeGreaterThanOrEqual(4);
});

test("strom: acht Fälle (aus, in, ohne Strom je Draht) kommen vor; der naive Fehler kehrt jeden Draht mit Strom um", () => {
  const k = new Set(seeds.map((s) => gen("strom", s).richtig));
  expect(k).toEqual(new Set(["++", "+-", "-+", "--", "+0", "-0", "0+", "0-"]));
  for (const seed of seeds) {
    const t = gen("strom", seed);
    expect(t.bild.hintergrund).toBe(true);
    expect(naiv(t)).toBe(t.richtig.replace(/[+-]/g, (c) => (c === "+" ? "-" : "+")));
    expect(t.optionen).toHaveLength(4);
    expect(new Set(t.optionen.map((o) => o.id)).size).toBe(4);
  }
});

test("nadel und erde: die Lösung ist die Feldrichtung am Punkt P, eindeutig, für 200 Nummern, mit Stab, Hufeisen und Erde", () => {
  const formen = new Set<string>();
  for (const art of ["nadel", "erde"] as const) {
    for (let seed = 1; seed <= 200; seed++) {
      const t = gen(art, seed);
      formen.add(t.bild.quelle);
      const a = aufbauDerAufgabe(t);
      const w = nadelWinkel(a, { x: Number(t.bild.punktX), y: Number(t.bild.punktY) });
      expect(t.richtig).toBe(richtungVon(w));
      expect(abstandZurMitte(w)).toBeLessThanOrEqual(11);
      expect(t.richtig).not.toBe(t.naiv);
    }
  }
  expect(formen).toEqual(new Set(["stab", "hufeisen", "erde"]));
});
