import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Feldbild" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Feldbild } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Feldbild, props));
};

test("das Feldbild rendert Nadeln, Pole und die Zeichenerklärung", async () => {
  const html = await render({ name: "Ein Stabmagnet", quelle: "stab" });
  expect(html).toContain("<svg");
  expect(html).toContain(">N<");
  expect(html).toContain(">S<");
  expect(html).toContain("Spitze = Nordpol der Nadel");
});

test("stellbar bestimmt die Regler", async () => {
  const html = await render({ name: "Ein Stabmagnet", quelle: "stab", stellbar: ["darstellung", "umpolen"] });
  expect(html).toContain("Eisenfeilspäne");
  expect(html).toContain("Magnet umdrehen");
  expect(html).not.toContain("Hufeisenmagnet");
});

test("Eisenspäne und Feldlinien zeichnen Pfade", async () => {
  const spaene = await render({ name: "x", quelle: "hufeisen", darstellung: "spaene" });
  expect(spaene).toContain('class="spaene"');
  const linien = await render({ name: "x", quelle: "spule", darstellung: "linien", windungen: 6 });
  expect(linien).toContain('class="linien"');
});

test("abgedeckt: keine Buchstaben N und S", async () => {
  const html = await render({ name: "x", quelle: "stab", abdecken: true });
  expect(html).not.toContain(">N<");
  expect(html).toContain("?");
});
