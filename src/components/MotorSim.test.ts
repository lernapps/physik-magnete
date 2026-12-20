import { expect, test } from "vite-plus/test";
import {
  DT,
  SPITZE,
  drehmoment,
  generatorWinkel,
  lauf,
  schritt,
  spannung,
  start,
  stromSeiteA,
  umdrehungen,
} from "./MotorSim.ts";

test("Echtzeit: eine Sekunde der Uhr sind 500 Schritte, und die Rechnung zählt genau eine Sekunde", () => {
  const z = lauf("kommutator", 1, 1000);
  expect(z.t).toBeCloseTo(1, 9);
  expect(Math.round(z.t / DT)).toBe(500);
  expect(lauf("kommutator", 1, 2000).t).toBeCloseTo(2, 9);
  // der Generator dreht mit der Uhr: bei einer Umdrehung je Sekunde ist nach 0,25 s ein Viertel gedreht
  expect(generatorWinkel(0.25, 1)).toBeCloseTo(90, 9);
  expect(generatorWinkel(2, 0.5)).toBeCloseTo(360, 9);
});

test("lauf ist dasselbe wie einzelne Schritte, und gleiche Eingaben geben gleiche Zustände", () => {
  let z = start(30);
  for (let k = 0; k < 250; k++) z = schritt(z, "ringe", 1);
  expect(lauf("ringe", 1, 500)).toEqual(z);
  expect(lauf("ringe", 1, 500)).toEqual(lauf("ringe", 1, 500));
});

test("Motor mit Kommutator dreht sich weiter und erreicht etwa 1,2 Umdrehungen je Sekunde", () => {
  const z = lauf("kommutator", 1, 6000);
  expect(z.winkel).toBeGreaterThan(360 * 4);
  expect(umdrehungen(z)).toBeGreaterThan(1);
  expect(umdrehungen(z)).toBeLessThan(1.5);
});

test("Kehrt man die Batterie um, dreht der Motor andersherum", () => {
  const z = lauf("kommutator", -1, 4000);
  expect(z.winkel).toBeLessThan(-360 * 2);
});

test("Motor mit Schleifringen schwingt und bleibt in der senkrechten Stellung stehen", () => {
  const z = lauf("ringe", 1, 12000);
  expect(Math.abs(z.winkel - 90)).toBeLessThan(2);
  expect(Math.abs(umdrehungen(z))).toBeLessThan(0.02);
  // er ist dabei ein Stück über die Senkrechte hinaus geschwungen
  const mitte = lauf("ringe", 1, 1000);
  expect(mitte.winkel).toBeGreaterThan(90);
});

test("Drehmoment: waagerecht am größten, senkrecht null; mit Kommutator nie gegen die Drehrichtung", () => {
  expect(drehmoment("kommutator", 0, 1)).toBeCloseTo(1, 9);
  expect(drehmoment("kommutator", 90, 1)).toBeCloseTo(0, 9);
  for (let w = 0; w < 360; w += 10) expect(drehmoment("kommutator", w, 1)).toBeGreaterThanOrEqual(-1e-12);
  // mit Schleifringen kehrt sich das Drehmoment um, wenn Seite A in die linke Hälfte kommt
  expect(drehmoment("ringe", 0, 1)).toBeGreaterThan(0);
  expect(drehmoment("ringe", 180, 1)).toBeLessThan(0);
  expect(stromSeiteA("kommutator", 180, 1)).toBe(-1);
  expect(stromSeiteA("ringe", 180, 1)).toBe(1);
});

test("Generator: Schleifringe geben Wechselspannung, der Kommutator Gleichspannung mit Schwankung; mehr Drehzahl, mehr Spannung", () => {
  expect(spannung("ringe", 0, 1)).toBeCloseTo(SPITZE, 9);
  expect(spannung("ringe", 90, 1)).toBeCloseTo(0, 9);
  expect(spannung("ringe", 180, 1)).toBeCloseTo(-SPITZE, 9);
  for (let w = 0; w < 360; w += 15) expect(spannung("kommutator", w, 1)).toBeGreaterThanOrEqual(0);
  expect(spannung("ringe", 0, 0.5)).toBeCloseTo(SPITZE / 2, 9);
  expect(spannung("ringe", 0, 1.5)).toBeCloseTo(1.5 * SPITZE, 9);
});
