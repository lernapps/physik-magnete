import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { KERN_FAKTOR, STROEME, WINDUNGEN, klammern, nadelWinkel, nordSeite, staerke } from "./Spule.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Spule" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Spule } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Spule, props));
};
const aufbau = (windungen: number, strom: number, kern = false, richtung: 1 | -1 = 1) => ({
  windungen,
  strom,
  kern,
  richtung,
});

test("Büroklammern: mehr Windungen, mehr Strom und der Eisenkern halten mehr; ohne Strom hält nichts", () => {
  expect(klammern(aufbau(12, 0))).toBe(0);
  expect(klammern(aufbau(12, 1))).toBe(2);
  expect(klammern(aufbau(24, 1))).toBe(4);
  expect(klammern(aufbau(12, 2))).toBe(4);
  expect(klammern(aufbau(6, 1))).toBe(1);
  expect(klammern(aufbau(12, 1, true))).toBe(2 * KERN_FAKTOR);
  expect(klammern(aufbau(24, 2, true))).toBe(24);
  for (const n of WINDUNGEN)
    for (const i of STROEME) expect(klammern(aufbau(n, i, true))).toBeGreaterThanOrEqual(klammern(aufbau(n, i)));
  expect(staerke(aufbau(24, 2, true))).toBe(24 * 2 * KERN_FAKTOR);
});

test("die Nadel unter der Spule: ohne Strom nach Norden, mit Strom zur Seite, andere Polung zur anderen Seite", () => {
  expect(nadelWinkel(aufbau(12, 0))).toBeCloseTo(90, 6);
  expect(nadelWinkel(aufbau(12, 1, false, 1))).toBeGreaterThan(90);
  expect(nadelWinkel(aufbau(12, 1, false, -1))).toBeLessThan(90);
  // spiegelbildlich
  expect(nadelWinkel(aufbau(12, 1, false, 1)) - 90).toBeCloseTo(90 - nadelWinkel(aufbau(12, 1, false, -1)), 6);
  // mehr Strom, größerer Ausschlag
  expect(nadelWinkel(aufbau(12, 2))).toBeGreaterThan(nadelWinkel(aufbau(12, 1)));
  expect(nordSeite(aufbau(12, 1, false, 1))).toBe(1);
  expect(nordSeite(aufbau(12, 1, false, -1))).toBe(-1);
  expect(nordSeite(aufbau(12, 0))).toBe(0);
});

test("die Spule rendert Batterie, Windungen, Klammern und nur die gewählten Knöpfe", async () => {
  const html = await render({ name: "Eine Spule.", windungen: 12, strom: 2, stellbar: ["strom", "kern"] });
  expect(html).toContain("Batterie");
  expect(html).toContain("Der Magnet hält 4 Büroklammern.");
  expect(html).toContain("Eisenkern einsetzen");
  expect(html).not.toContain("umpolen");
});

test("verdeckt: Fragezeichen statt Vorzeichen, keine Klammerzahl", async () => {
  const html = await render({ name: "Eine Spule.", ohneVorzeichen: true, ohneKlammern: true, ohnePole: true });
  expect(html).toContain(">?<");
  expect(html).not.toContain("Büroklammern.");
});
