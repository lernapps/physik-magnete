import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { WEG, ausschlaege, ort, spannungBei, tempo, verlauf } from "./Induktion.ts";
import type { Lauf } from "./Induktion.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Induktion" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Induktion } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Induktion, props));
};
const lauf = (teil: Partial<Lauf> = {}): Lauf => ({ windungen: 600, staerke: 1, dauer: 2, voran: "Nordpol", ...teil });

test("Echtzeit: der Magnet braucht für den Weg genau so lange, wie die Dauer sagt", () => {
  expect(ort(-WEG, WEG, 2, 0)).toBe(-WEG);
  expect(ort(-WEG, WEG, 2, 1000)).toBeCloseTo(0, 9);
  expect(ort(-WEG, WEG, 2, 2000)).toBe(WEG);
  expect(ort(-WEG, WEG, 2, 9000)).toBe(WEG);
  expect(ort(-WEG, WEG, 4, 1000)).toBeCloseTo(-WEG / 2, 9);
  expect(verlauf(lauf({ dauer: 2 }))).toHaveLength(200);
  expect(tempo(lauf({ dauer: 2 }))).toBe(12);
});

test("Nordpol voran schlägt nach rechts aus, beim Herausfahren nach links, Südpol voran umgekehrt", () => {
  const a = ausschlaege(lauf());
  expect(a.rechts).toBeGreaterThan(0.5);
  expect(a.links).toBeLessThan(-0.5);
  // der erste Ausschlag ist beim Hineinfahren rechts, der spätere beim Herausfahren links
  const v = verlauf(lauf());
  expect(v[30]?.u).toBeGreaterThan(0);
  expect(v[170]?.u).toBeLessThan(0);
  const s = verlauf(lauf({ voran: "Südpol" }));
  expect(s[30]?.u).toBeLessThan(0);
  expect(s[170]?.u).toBeGreaterThan(0);
});

test("schneller, mehr Windungen und ein stärkerer Magnet geben mehr Spannung; ein ruhender Magnet gibt keine", () => {
  const grund = ausschlaege(lauf()).rechts;
  expect(ausschlaege(lauf({ dauer: 1 })).rechts).toBeGreaterThan(1.6 * grund);
  expect(ausschlaege(lauf({ windungen: 1200 })).rechts).toBeCloseTo(2 * grund, 6);
  expect(ausschlaege(lauf({ staerke: 2 })).rechts).toBeCloseTo(2 * grund, 6);
  expect(ausschlaege(lauf({ dauer: 0 })).rechts).toBe(0);
  expect(spannungBei(lauf({ dauer: 0 }), 0.5)).toBe(0);
  // in der Mitte der Spule ändert sich der Fluss kaum: dort ist die Spannung null
  expect(Math.abs(spannungBei(lauf(), 1))).toBeLessThan(0.05 * grund);
});

test("die Anzeige: Zeigermessgerät, Magnet mit Polen, Knöpfe nach stellbar", async () => {
  const html = await render({ name: "Eine Spule.", stellbar: ["tempo", "windungen", "umdrehen"] });
  expect(html).toContain("zeigerinstrument");
  expect(html).toContain("Langsam hindurchführen (4 s)");
  expect(html).toContain("Schnell hindurchführen (1,5 s)");
  expect(html).toContain("300 Windungen");
  expect(html).toContain("Magnet umdrehen");
  expect(html).not.toContain("starker Magnet");
  const still = await render({ name: "Eine Spule.", ohneKnopf: true });
  expect(still).not.toContain("hindurchführen");
});
