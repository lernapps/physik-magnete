import { expect, test } from "vite-plus/test";
import { GEORDNET, STREICH_MS, durcheinander, ordnung, polAmAbheben, spitze, winkel } from "./Elementar.ts";

test("das Durcheinander ist je Nummer und Schütteln fest, und ein neues Schütteln ändert es", () => {
  expect(durcheinander(3, 0)).toBe(durcheinander(3, 0));
  expect(durcheinander(3, 1)).not.toBe(durcheinander(3, 0));
  for (let i = 0; i < 40; i++) {
    const w = durcheinander(i, 2);
    expect(w).toBeGreaterThanOrEqual(0);
    expect(w).toBeLessThan(360);
  }
});

test("Echtzeit: die Spitze braucht für den Weg genau STREICH_MS, die Hälfte der Zeit bringt die Hälfte des Weges", () => {
  const n = 10;
  expect(spitze(0, n)).toBe(-1);
  expect(spitze(STREICH_MS, n)).toBe(n);
  expect(spitze(STREICH_MS / 2, n)).toBeCloseTo((n - 1) / 2, 9);
  expect(spitze(STREICH_MS * 3, n)).toBe(n);
  expect(spitze(-5, n)).toBe(-1);
});

test("Streichen ordnet Spalte für Spalte: vorn noch Durcheinander, hinten alle in einer Richtung", () => {
  const n = 8;
  expect(winkel(5, 7, 0, undefined)).toBe(durcheinander(5, 0));
  // die Spitze steht in Spalte 4: Spalten 0 bis 2 sind geordnet, Spalte 7 noch nicht
  expect(winkel(0, 0, 0, 4)).toBeCloseTo(GEORDNET, 9);
  expect(winkel(2, 2, 0, 4)).toBeCloseTo(GEORDNET, 9);
  expect(winkel(7, 7, 0, 4)).toBeCloseTo(durcheinander(7, 0), 9);
  expect(ordnung(undefined, n)).toBe(0);
  expect(ordnung(4, n)).toBeCloseTo(0.5, 9);
  expect(ordnung(n + 1, n)).toBe(1);
});

test("mit dem Nordpol gestrichen entsteht am Ende, an dem man abhebt, ein Südpol", () => {
  expect(polAmAbheben("Nordpol")).toBe("Südpol");
  expect(polAmAbheben("Südpol")).toBe("Nordpol");
});
