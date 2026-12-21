// Mehrere naive Löser je Aufgabenkomponente (Regel exercise-needs-the-page, Runde 2): Jeder Löser rechnet nur mit
// dem, was die Zeichnung zeigt, und liegt einzeln bei mindestens 70 % der Nummern 1 bis 67 falsch. Keine feste Antwort,
// kein fester Platz und nicht „die größte Zahl“ trifft bei mehr als 30 % der Nummern.
import { expect, test } from "vite-plus/test";

import * as Feld from "../src/components/FeldAufgabe.ts";
import * as Induktion from "../src/components/InduktionAufgabe.ts";
import * as Motor from "../src/components/MotorAufgabe.ts";
import * as Spule from "../src/components/SpuleAufgabe.ts";

const SEEDS = Array.from({ length: 67 }, (_, i) => i + 1);
const SCHWELLE_NAIV = 0.7;
const HOECHSTENS = 0.3;

interface Aufgabe {
  richtig: string;
  optionen: { id: string; text: string }[];
}
type Loeser<T> = (t: T) => string;

/** Die Löser, die für jede Auswahl gelten: jeder feste Platz, jede feste Antwort, die größte Zahl. */
function allgemein<T extends Aufgabe>(aufgaben: T[]): Record<string, Loeser<T>> {
  const l: Record<string, Loeser<T>> = {};
  for (const k of [0, 1, 2, 3])
    l[`immer Platz ${k + 1}`] = (t) => t.optionen[Math.min(k, t.optionen.length - 1)]?.id ?? "";
  for (const id of new Set(aufgaben.flatMap((t) => t.optionen.map((o) => o.id)))) l[`immer „${id}“`] = () => id;
  if (aufgaben.every((t) => t.optionen.every((o) => Number.isFinite(Number(o.id)) && o.text.match(/\d/) !== null)))
    l["die größte Zahl"] = (t) => [...t.optionen].sort((a, b) => Number(b.id) - Number(a.id))[0]?.id ?? "";
  return l;
}

function pruefe<T extends Aufgabe>(name: string, gen: (seed: number) => T, naive: Record<string, Loeser<T>>): void {
  const aufgaben = SEEDS.map(gen);
  const anteil = (f: Loeser<T>): number => aufgaben.filter((t) => f(t) === t.richtig).length / aufgaben.length;
  for (const [regel, f] of Object.entries(naive))
    test(`${name}: der naive Löser „${regel}“ liegt bei mindestens 70 % falsch`, () => {
      expect(1 - anteil(f)).toBeGreaterThanOrEqual(SCHWELLE_NAIV);
    });
  test(`${name}: keine feste Antwort, kein fester Platz, nicht die größte Zahl über 30 %`, () => {
    const treffer = Object.entries(allgemein(aufgaben))
      .map(([regel, f]) => [regel, anteil(f)] as const)
      .filter(([, a]) => a > HOECHSTENS);
    expect(treffer).toEqual([]);
  });
}

// --- FeldAufgabe --------------------------------------------------------------------------------------------------
for (const art of ["pol", "nadel", "erde", "strom"] as const)
  pruefe(`FeldAufgabe ${art}`, (s) => Feld.generate(s, { art, frage: "" }), { Alltagsregel: Feld.naiv });

// --- SpuleAufgabe -------------------------------------------------------------------------------------------------
type SpuleTask = ReturnType<typeof Spule.generate>;
const besterIndex =
  (f: (a: SpuleTask["aufbauten"][number]) => number): Loeser<SpuleTask> =>
  (t) => {
    const v = t.aufbauten.map(f);
    return String(v.indexOf(Math.max(...v)));
  };
pruefe("SpuleAufgabe pol", (s) => Spule.generate(s, { art: "pol", frage: "" }), { "die linke Hand": Spule.naiv });
pruefe("SpuleAufgabe elektromagnet", (s) => Spule.generate(s, { art: "elektromagnet", frage: "" }), {
  "die meisten Windungen": Spule.naiv,
  "der meiste Strom": besterIndex((a) => a.strom),
  "mit Kern zuerst, dann Windungen": besterIndex((a) => (a.kern ? 1000 : 0) + a.windungen),
  "mit Kern zuerst, dann Strom": besterIndex((a) => (a.kern ? 1000 : 0) + a.strom),
  "Windungen mal Strom, ohne den Kern": besterIndex((a) => a.windungen * a.strom),
});
pruefe("SpuleAufgabe ablesen", (s) => Spule.generate(s, { art: "ablesen", frage: "" }), {
  "die Spitze zeigt zum Nordpol": Spule.naiv,
});

// --- MotorAufgabe -------------------------------------------------------------------------------------------------
type MotorTask = ReturnType<typeof Motor.generate>;
pruefe("MotorAufgabe kraft", (s) => Motor.generate(s, { art: "kraft", frage: "" }), {
  "die Kraft zeigt zum Südpol (wie das Feld)": Motor.naiv,
  "die Kraft zeigt zum Nordpol": (t: MotorTask) => t.nordSeite,
});
pruefe("MotorAufgabe kurve", (s) => Motor.generate(s, { art: "kurve", frage: "" }), {
  "eine Wiederholung der Kurve ist eine Umdrehung": Motor.naiv,
});

// --- InduktionAufgabe ---------------------------------------------------------------------------------------------
type InduktionTask = ReturnType<typeof Induktion.generate>;
const besterLauf =
  (f: (l: InduktionTask["laeufe"][number]) => number): Loeser<InduktionTask> =>
  (t) => {
    const v = t.laeufe.map(f);
    return String(v.indexOf(Math.max(...v)));
  };
pruefe("InduktionAufgabe", (s) => Induktion.generate(s, { art: "ausschlag", frage: "" }), {
  "der größte Ausschlag, ob links oder rechts": Induktion.naiv,
  "die meisten Windungen": besterLauf((l) => l.windungen),
  "der stärkste Magnet": besterLauf((l) => l.staerke),
  "am schnellsten": besterLauf((l) => (l.dauer > 0 ? -l.dauer : -Infinity)),
  "Windungen mal Stärke durch Dauer, ohne den Pol": besterLauf((l) =>
    l.dauer > 0 ? (l.windungen * l.staerke) / l.dauer : -Infinity,
  ),
});
