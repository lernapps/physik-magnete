import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { ABKLINGEN, BEREICHE, STOSS_ENDE, bereichFuer, sekundaer, sekundaerBei, skala, strom2 } from "./Trafo.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Trafo" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Trafo } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Trafo, props));
};

test("U₂ = U₁ · n₂ : n₁, und bei gleicher Leistung wächst der Strom, wenn die Spannung sinkt", () => {
  expect(sekundaer(12, 200, 400)).toBe(24);
  expect(sekundaer(12, 400, 100)).toBe(3);
  expect(sekundaer(6, 100, 100)).toBe(6);
  // 12 V · 2 A = 24 W; bei 24 V sind es 1 A, bei 3 V sind es 8 A
  expect(strom2(12, 2, 200, 400)).toBeCloseTo(1, 9);
  expect(strom2(12, 2, 400, 100)).toBeCloseTo(8, 9);
});

test("Messbereiche: der kleinste, der die Spannung zeigt", () => {
  expect(bereichFuer(3)).toBe(6);
  expect(bereichFuer(6)).toBe(6);
  expect(bereichFuer(7)).toBe(12);
  expect(bereichFuer(24)).toBe(24);
  expect(bereichFuer(25)).toBe(48);
  expect(bereichFuer(500)).toBe(96);
  for (const b of BEREICHE) expect(skala(b).teilung * 12).toBeCloseTo(b, 9);
});

test("Wechselspannung: gleichbleibend; Gleichspannung: nur ein Stoß nach dem Einschalten, der in Echtzeit abklingt", () => {
  expect(sekundaerBei("wechsel", 12, 200, 400, 0)).toBe(24);
  expect(sekundaerBei("wechsel", 12, 200, 400, 5)).toBe(24);
  expect(sekundaerBei("gleich", 12, 200, 400, 0)).toBe(24);
  expect(sekundaerBei("gleich", 12, 200, 400, ABKLINGEN)).toBeCloseTo(24 / Math.E, 9);
  expect(sekundaerBei("gleich", 12, 200, 400, STOSS_ENDE)).toBeLessThan(0.02 * 24);
  expect(sekundaerBei("gleich", 12, 200, 400, 5)).toBeLessThan(1e-9);
  expect(sekundaerBei("gleich", 12, 200, 400, -1)).toBe(0);
});

test("der Trafo rendert zwei Zeigergeräte, keine Zahl für U₂ und nur die gewählten Knöpfe", async () => {
  const html = await render({
    name: "Ein Trafo.",
    windungen1: 200,
    windungen2: 400,
    spannung: 12,
    stellbar: ["n2", "messbereich"],
  });
  expect(html.match(/zeigerinstrument/g)?.length).toBe(2);
  expect(html).toContain("Sekundär 800");
  expect(html).not.toContain("Primär 100");
  expect(html).not.toContain("Gleichspannung (Batterie)");
  expect(html).toContain("Messbereich 24 V");
  // der Messbereich 24 V reicht für U₂ = 24 V: kein Anschlag
  expect(html).not.toContain("Anschlag");
});

test("zu kleiner Messbereich: der Zeiger steht am Anschlag, und das sagt die Seite", async () => {
  const html = await render({ name: "Ein Trafo.", windungen1: 100, windungen2: 800, spannung: 12, messbereich: 24 });
  expect(html).toContain("Anschlag");
});
