import { expect, test } from "vite-plus/test";
import {
  about,
  angaben,
  check,
  describe,
  generate,
  kraftRichtung,
  kurvenWert,
  mistakes,
  naiv,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./MotorAufgabe.ts";
import type { Art } from "./MotorAufgabe.ts";

const ARTEN: Art[] = ["kraft", "kurve"];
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

  test(`${art}: Rückmeldung nennt die Lösung nicht, Tutor-Tabelle passt zur Prüfung`, () => {
    for (const seed of seeds) {
      const task = gen(art, seed);
      expect(reason(task, solution(task), props(art))).toBeUndefined();
      for (const o of task.optionen) {
        if (o.id === task.richtig) continue;
        const grund = reason(task, o.id, props(art));
        expect(grund).toBeTruthy();
        expect(grund).not.toContain(show(task.richtig, task));
      }
      for (const platz of template(props(art), "de").match(/\{(\w+)\}/g) ?? [])
        expect(params(task, props(art), "de")).toHaveProperty(platz.slice(1, -1));
      const m = mistakes(task, props(art));
      expect(m).toHaveLength(about.mistakes.length);
      for (const answer of m) if (answer !== undefined) expect(check(task, answer)).toBe(false);
      expect(describe(task, props(art), "de").task).toContain(angaben(task));
    }
  });
}

test("kraft: Drei-Finger-Regel an bekannten Fällen", () => {
  // Strom aus dem Bild, Nordpol links: B zeigt nach rechts, die Kraft nach oben
  expect(kraftRichtung(1, "links")).toBe("oben");
  expect(kraftRichtung(-1, "links")).toBe("unten");
  expect(kraftRichtung(1, "rechts")).toBe("unten");
  expect(kraftRichtung(1, "oben")).toBe("rechts");
  expect(kraftRichtung(1, "unten")).toBe("links");
  const seiten = new Set(seeds.map((s) => gen("kraft", s).richtig));
  expect(seiten).toEqual(new Set(["oben", "rechts", "unten", "links"]));
});

test("kurve: bei Schleifringen dauert die Umdrehung so lang wie die Periode, beim Kommutator doppelt so lang", () => {
  for (const seed of seeds) {
    const t = gen("kurve", seed);
    const p = t.periode;
    const umdrehung = t.umpoler === "ringe" ? p : 2 * p;
    expect(Number(t.richtig)).toBe(t.groesse === "dauer" ? umdrehung : 1 / umdrehung);
    // die Lösung steht unter den Optionen, die Zeitachse zeigt zwei bis acht Wiederholungen
    expect(t.optionen.some((o) => o.id === t.richtig)).toBe(true);
    expect(t.dauer / p).toBeGreaterThanOrEqual(2);
    expect(t.dauer / p).toBeLessThanOrEqual(8);
    // die Kurve wiederholt sich nach genau einer Periode (Kommutator) beziehungsweise sie ist nach einer halben negativ (Ringe)
    expect(kurvenWert(t, 0.2)).toBeCloseTo(kurvenWert(t, 0.2 + (t.umpoler === "ringe" ? p : p)), 9);
    if (t.umpoler === "kommutator") for (let z = 0; z < 2; z += 0.1) expect(kurvenWert(t, z)).toBeGreaterThanOrEqual(0);
    else expect(kurvenWert(t, 0.75 * p)).toBeLessThan(0);
  }
  const umpoler = new Set(seeds.map((s) => gen("kurve", s).umpoler));
  expect(umpoler).toEqual(new Set(["ringe", "kommutator"]));
  const groessen = new Set(seeds.map((s) => gen("kurve", s).groesse));
  expect(groessen).toEqual(new Set(["dauer", "drehzahl"]));
});
