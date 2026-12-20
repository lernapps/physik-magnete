import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./MotorGenerator" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: MotorGenerator } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(MotorGenerator, props));
};

test("Motor: Batterie, Kräfte und die gewählten Knöpfe", async () => {
  const html = await render({ name: "Eine Schleife.", art: "motor", stellbar: ["start", "polung"], zeigeStrom: true });
  expect(html).toContain("Batterie");
  expect(html).toContain('class="kraft"');
  expect(html).toContain("Motor starten");
  expect(html).toContain("Batterie umpolen");
  expect(html).not.toContain("Schleifringe statt");
});

test("Generator: Zeigermessgerät mit Skala, keine Kräfte", async () => {
  const html = await render({
    name: "Eine Schleife.",
    art: "generator",
    stellbar: ["drehzahl", "umpoler"],
    stellung: 0,
  });
  expect(html).toContain("zeigerinstrument");
  expect(html).toContain("zum Messgerät");
  expect(html).not.toContain('class="kraft"');
  expect(html).toContain("Drehzahl: 0,5 Umdrehungen je Sekunde");
  expect(html).toContain("Schleifringe statt Kommutator");
});

test("Schleifringe zeichnen keine Halbringe des Kommutators", async () => {
  const a = await render({ name: "x", art: "motor", umpoler: "kommutator" });
  const b = await render({ name: "x", art: "motor", umpoler: "ringe" });
  expect(a).toContain("ring-blass");
  expect(b).not.toContain("ring-blass");
});
