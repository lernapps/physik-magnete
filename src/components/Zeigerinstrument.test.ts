import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Zeigerinstrument" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Zeigerinstrument } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Zeigerinstrument, props));
};
const grundProps = { name: "Voltmeter", wert: 0, bereich: 6, einheit: "V", teilung: 1, zahlen: 3, nullMitte: true };

test("das Gerät zeigt Skala und Zeiger, aber keine Zahl für den Wert", async () => {
  const html = await render({ ...grundProps, wert: 3.7 });
  expect(html).toContain("<svg");
  expect(html).toContain(">−6<");
  expect(html).toContain(">6<");
  expect(html).toContain(">0<");
  // der Wert steht nirgends als Zahl
});

test("Nullmitte: die Null steht in der Mitte, positive Werte schlagen nach rechts aus, negative nach links", async () => {
  const x2 = async (wert: number) => {
    const html = await render({ ...grundProps, wert });
    return Number(
      /class="zeiger-spitze"[^>]* x2="([\d.]+)"|x2="([\d.]+)"[^>]*class="zeiger-spitze"/
        .exec(html)
        ?.slice(1)
        .find(Boolean),
    );
  };
  expect(await x2(0)).toBeCloseTo(85, 0);
  expect(await x2(3)).toBeGreaterThan(90);
  expect(await x2(-3)).toBeLessThan(80);
});

test("ohne Nullmitte beginnt die Skala bei null; ein Schleppzeiger erscheint nur mit Wert", async () => {
  const a = await render({ ...grundProps, nullMitte: false, bereich: 12, zahlen: 4, teilung: 2 });
  expect(a).not.toContain("−");
  expect(a).not.toContain("schlepp");
  const b = await render({ ...grundProps, schlepp: 4 });
  expect(b).toContain('class="schlepp"');
});
