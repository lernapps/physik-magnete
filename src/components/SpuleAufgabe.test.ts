import { expect, test } from "vite-plus/test";
import {
  about,
  angaben,
  check,
  describe,
  generate,
  mistakes,
  naiv,
  nordRechts,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./SpuleAufgabe.ts";
import type { Art } from "./SpuleAufgabe.ts";
import { klammern, staerke } from "./Spule.ts";

const ARTEN: Art[] = ["pol", "elektromagnet", "ablesen"];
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
      const grund = reason(task, wrong(task), props(art));
      expect(grund).toBeTruthy();
      if (art !== "pol") expect(grund).not.toContain(show(task.richtig, task));
      for (const platz of template(props(art), "de").match(/\{(\w+)\}/g) ?? [])
        expect(params(task, props(art), "de")).toHaveProperty(platz.slice(1, -1));
      const m = mistakes(task, props(art));
      expect(m).toHaveLength(about.mistakes.length);
      if (task.naiv !== task.richtig) expect(m.some((a) => a !== undefined)).toBe(true);
      for (const answer of m) if (answer !== undefined) expect(check(task, answer)).toBe(false);
      expect(describe(task, props(art), "de").task).toContain(angaben(task));
    }
  });
}

test("pol: Strom vorn nach unten heißt Nordpol rechts; die richtige Menge ist nie leer und nie alle drei", () => {
  expect(nordRechts({ windungen: 5, vorn: 1 })).toBe(true);
  expect(nordRechts({ windungen: 5, vorn: -1 })).toBe(false);
  const mengen = new Set<string>();
  for (const seed of seeds) {
    const t = gen("pol", seed);
    const k = t.richtig.split(",");
    expect(k.length).toBeGreaterThanOrEqual(1);
    expect(k.length).toBeLessThanOrEqual(2);
    mengen.add(t.richtig);
    expect(t.minis).toHaveLength(3);
  }
  expect(mengen.size).toBeGreaterThanOrEqual(4);
});

test("elektromagnet: der Stärkste ist eindeutig, hält mehr Klammern als der Zweite und hat nicht die meisten Windungen", () => {
  for (const seed of seeds) {
    const t = gen("elektromagnet", seed);
    const st = t.aufbauten.map(staerke);
    const i = Number(t.richtig);
    expect(st.filter((x) => x === Math.max(...st))).toHaveLength(1);
    expect(st[i]).toBe(Math.max(...st));
    const zweite = [...st].sort((a, b) => b - a)[1] as number;
    expect(klammern(t.aufbauten[i]!)).toBeGreaterThan(klammern(t.aufbauten[st.indexOf(zweite)]!));
    expect(t.naiv).not.toBe(t.richtig);
  }
});

test("ablesen: je Spule schlägt die Nadel zur Seite des Südpols aus; ohne Strom bleibt sie in Ruhe", () => {
  const seiten = new Set(seeds.flatMap((s) => gen("ablesen", s).richtig.split("|")));
  expect(seiten).toEqual(new Set(["links", "rechts", "keiner"]));
  for (const seed of seeds) {
    const t = gen("ablesen", seed);
    expect(t.aufbauten).toHaveLength(2);
    expect(t.optionen).toHaveLength(4);
    t.richtig.split("|").forEach((seite, i) => {
      const aus = Number(t.daten[i === 0 ? "ausschlagA" : "ausschlagB"]);
      if (seite === "keiner") expect(aus).toBe(0);
      // Ausschlag nach links (positiv): der Südpol liegt links, der Nordpol rechts
      if (seite === "rechts") expect(aus).toBeGreaterThan(0);
      if (seite === "links") expect(aus).toBeLessThan(0);
    });
  }
});
