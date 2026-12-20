import { expect, test } from "vite-plus/test";
import {
  about,
  angaben,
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
} from "./InduktionAufgabe.ts";
import { beimHineinfahren } from "./Induktion.ts";

const seeds = Array.from({ length: 67 }, (_, i) => i + 1);
const props = { art: "ausschlag" as const, frage: "Frage?" };
const gen = (seed: number) => generate(seed, props);

test("die Lösung besteht, die falsche Antwort fällt durch, jede Aufgabe steht fest", () => {
  for (const seed of seeds) {
    const task = gen(seed);
    expect(gen(seed)).toEqual(task);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(check(task, "gibt-es-nicht")).toBe(false);
    expect(task.laeufe).toHaveLength(4);
  }
});

test("der naive Löser liegt auf den meisten Aufgaben falsch", () => {
  const falsch = seeds.filter((seed) => !check(gen(seed), naiv(gen(seed)))).length;
  expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
});

test("der Beste nach rechts ist eindeutig und deutlich; die Falle hat Südpol voran und den größten Betrag", () => {
  for (const seed of seeds) {
    const t = gen(seed);
    const rechts = t.laeufe.map((l) => beimHineinfahren(l).rechts);
    const beste = Number(t.richtig);
    expect(rechts[beste]).toBe(Math.max(...rechts));
    expect(rechts.filter((x) => x > (rechts[beste] as number) * 0.9).length).toBe(1);
    const falle = t.laeufe[Number(t.naiv)];
    expect(falle?.voran).toBe("Südpol");
    const betraege = t.laeufe.map((l) => Math.max(beimHineinfahren(l).rechts, -beimHineinfahren(l).links));
    expect(betraege[Number(t.naiv)]).toBe(Math.max(...betraege));
  }
  // alle vier Plätze kommen als Lösung vor
  expect(new Set(seeds.map((s) => gen(s).richtig)).size).toBe(4);
});

test("Rückmeldung nennt die Lösung nicht, Tutor-Tabelle passt zur Prüfung", () => {
  for (const seed of seeds) {
    const task = gen(seed);
    expect(reason(task, solution(task), props)).toBeUndefined();
    for (const o of task.optionen) {
      if (o.id === task.richtig) continue;
      const grund = reason(task, o.id, props);
      expect(grund).toBeTruthy();
      expect(grund).not.toContain(show(task.richtig, task));
    }
    for (const platz of template(props, "de").match(/\{(\w+)\}/g) ?? [])
      expect(params(task, props, "de")).toHaveProperty(platz.slice(1, -1));
    const m = mistakes(task, props);
    expect(m).toHaveLength(about.mistakes.length);
    expect(m.some((a) => a !== undefined)).toBe(true);
    for (const answer of m) if (answer !== undefined) expect(check(task, answer)).toBe(false);
    expect(describe(task, props, "de").task).toContain(angaben(task));
  }
});
