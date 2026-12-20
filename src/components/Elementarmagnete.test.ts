import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Elementarmagnete" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Elementarmagnete } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Elementarmagnete, props));
};

test("ungeordnet: 24 kleine Magnete, keine Pole am Stück, nur die gewählten Knöpfe", async () => {
  const html = await render({ name: "Ein Eisenstück aus kleinen Magneten.", stellbar: ["streichen", "schuetteln"] });
  expect(html.match(/rotate\(/g)?.length).toBe(24);
  expect(html).toContain("Mit dem Nordpol streichen");
  expect(html).toContain("Schütteln");
  expect(html).not.toContain("durchbrechen");
  expect(html).not.toContain(">N</text>");
});

test("geordnet: Nordpol und Südpol an den Enden", async () => {
  const html = await render({ name: "Ein Magnet aus kleinen Magneten.", geordnet: true, stellbar: ["teilen"] });
  expect(html).toContain(">N</text>");
  expect(html).toContain(">S</text>");
  expect(html).toContain("In der Mitte durchbrechen");
});
