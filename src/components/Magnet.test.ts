import { expect, test } from "vite-plus/test";
import {
  abstandZurMitte,
  aufbau,
  betrag,
  draehte,
  erde,
  feld,
  feldlinie,
  feldlinienBild,
  flussBei,
  hufeisen,
  induktion,
  nadelWinkel,
  richtungVon,
  spule,
  stab,
  zufall,
} from "./Magnet.ts";

test("beim Stabmagneten zeigt das Feld außen vom Nordpol weg und zum Südpol hin", () => {
  const a = stab();
  expect(a.nord).toEqual({ x: 2, y: 0 });
  expect(feld(a, { x: 3, y: 0 }).x).toBeGreaterThan(0);
  expect(feld(a, { x: -3, y: 0 }).x).toBeGreaterThan(0);
  // neben dem Magneten läuft das Feld vom Nordpol zum Südpol, also nach links
  expect(feld(a, { x: 0, y: 1.2 }).x).toBeLessThan(0);
  // umgekehrt: alles spiegelt sich
  expect(feld(stab({ umgekehrt: true }), { x: 3, y: 0 }).x).toBeLessThan(0);
});

test("eine Nadel zeigt mit ihrer Spitze zum Südpol des Magneten", () => {
  const a = stab();
  expect(richtungVon(nadelWinkel(a, { x: -3, y: 0 }))).toBe("rechts");
  expect(richtungVon(nadelWinkel(a, { x: 3, y: 0 }))).toBe("rechts");
  expect(richtungVon(nadelWinkel(a, { x: 0, y: 1.5 }))).toBe("links");
  expect(abstandZurMitte(2)).toBeCloseTo(2, 9);
  expect(abstandZurMitte(43)).toBeCloseTo(2, 9);
});

test("die Spule hat ihren Nordpol dort, wo das Feld in ihr hinzeigt; Umkehren des Stroms vertauscht die Pole", () => {
  const rechts = spule({ windungen: 8, strom: 1 });
  expect(feld(rechts, { x: 0, y: 0 }).x).toBeGreaterThan(0);
  expect(rechts.nord?.x).toBeGreaterThan(0);
  const links = spule({ windungen: 8, strom: -1 });
  expect(feld(links, { x: 0, y: 0 }).x).toBeLessThan(0);
  expect(links.nord?.x).toBeLessThan(0);
  // außen verläuft das Feld wie beim Stabmagneten: von Nord nach Süd, also über der Spule nach links
  expect(feld(rechts, { x: 0, y: 1.5 }).x).toBeLessThan(0);
});

test("um einen Draht, der aus dem Bild kommt, laufen die Feldlinien gegen den Uhrzeigersinn (Rechte-Hand-Regel)", () => {
  const a = draehte(0, 1);
  // über dem Draht bei x = 2 zeigt das Feld nach links, links davon nach unten
  expect(feld(a, { x: 2, y: 1 }).x).toBeLessThan(0);
  expect(feld(a, { x: 1, y: 0 }).y).toBeLessThan(0);
  expect(feld(draehte(0, -1), { x: 2, y: 1 }).x).toBeGreaterThan(0);
});

test("das Hufeisen: zwischen den Schenkeln läuft das Feld vom Nordpol zum Südpol", () => {
  const a = hufeisen();
  expect(a.nord).toEqual({ x: 0.8, y: 1.3 });
  expect(feld(a, { x: 0, y: 1 }).x).toBeLessThan(0);
  expect(betrag(feld(a, { x: 0, y: 1 }))).toBeGreaterThan(betrag(feld(a, { x: 0, y: 3 })));
});

test("die Erde: oben liegt der magnetische Südpol, die Nadel zeigt dort hin", () => {
  const a = erde();
  expect(a.sued?.y).toBeGreaterThan(0);
  // am Äquator zeigt das Feld nach oben, zum geografischen Nordpol: dort liegt der magnetische Südpol, den die Nadelspitze sucht
  expect(feld(a, { x: 3, y: 0 }).y).toBeGreaterThan(0);
  // über dem geografischen Nordpol zeigt das Feld in die Erde hinein
  expect(feld(a, { x: 0, y: 3 }).y).toBeLessThan(0);
  expect(aufbau("erde").quelle).toBe("erde");
});

test("Feldlinien beginnen am Startpunkt, laufen mit dem Feld und enden am Magneten oder schließen sich", () => {
  const a = stab();
  const l = feldlinie(a, { x: 0, y: 1.4 }, { x: 5.5, y: 3.7 });
  expect(l.length).toBeGreaterThan(20);
  // die Linie läuft über dem Magneten nach links
  expect((l[l.length - 1] as { x: number }).x).toBeLessThan((l[0] as { x: number }).x + 5);
  const s = spule({ windungen: 8, strom: 1 });
  const k = feldlinie(s, { x: 0, y: 0.2 }, { x: 5.5, y: 3.7 });
  expect(k.length).toBeGreaterThan(30);
});

test("der Fluss ist am größten, wenn der Magnet mitten in der Spule liegt, und fällt nach außen auf null", () => {
  expect(flussBei(0)).toBeCloseTo(1, 2);
  expect(flussBei(10)).toBeLessThan(0.02);
  expect(flussBei(-10)).toBeLessThan(0.02);
  expect(flussBei(2)).toBeCloseTo(flussBei(-2), 2);
});

test("Induktion: Ruhe gibt null, schneller gibt mehr, Herausziehen kehrt das Vorzeichen um, mehr Windungen mehr", () => {
  // Nordpol voran hinein: der Fluss wächst, der Zeiger schlägt nach rechts aus
  const rein = induktion(600, 1, -4, -3.8, 0.01);
  const raus = induktion(600, 1, 3.8, 4, 0.01);
  expect(rein).toBeGreaterThan(0);
  expect(raus).toBeLessThan(0);
  expect(induktion(600, 1, 0, 0, 0.01)).toBe(0);
  expect(induktion(600, 1, -4, -3.8, 0.005)).toBeCloseTo(2 * rein, 6);
  expect(induktion(1200, 1, -4, -3.8, 0.01)).toBeCloseTo(2 * rein, 6);
  expect(induktion(600, 2, -4, -3.8, 0.01)).toBeCloseTo(2 * rein, 6);
});

test("der Zufall ist je Nummer fest", () => {
  const a = zufall(5);
  const b = zufall(5);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
});

test("feldlinienBild: Linien laufen außen vom Nordpol weg und in Richtung des Feldes; Drähte zeigen Kreise", () => {
  const G = { x: 5.5, y: 3.4 };
  for (const a of [aufbau("stab"), aufbau("hufeisen"), aufbau("erde"), aufbau("spule", { windungen: 8, strom: 1 })]) {
    const linien = feldlinienBild(a, G);
    expect(linien.length).toBeGreaterThanOrEqual(4);
    for (const l of linien) {
      // jeder Schritt außerhalb des Körpers zeigt in Richtung des Feldes
      for (let k = 2; k < Math.min(l.length, 40); k++) {
        const p = l[k - 1] as { x: number; y: number };
        const q = l[k] as { x: number; y: number };
        const b = feld(a, p);
        expect((q.x - p.x) * b.x + (q.y - p.y) * b.y).toBeGreaterThan(0);
      }
    }
  }
  // Stab: mindestens vier Linien kehren im Bild zum Südpol zurück
  const stabLinien = feldlinienBild(aufbau("stab"), G);
  const zurueck = stabLinien.filter((l) => {
    const e = l[l.length - 1] as { x: number; y: number };
    return Math.abs(e.x) < G.x && Math.abs(e.y) < G.y && e.x < 0;
  });
  expect(zurueck.length).toBeGreaterThanOrEqual(4);
  // Draht: Kreise um den Draht, gegen den Uhrzeigersinn bei Strom aus dem Bild
  const kreise = feldlinienBild({ ...draehte(0, 1), hintergrund: { x: 0, y: 0.2 } }, G);
  expect(kreise.length).toBe(3);
  for (const k of kreise) {
    const r = k.map((p) => Math.hypot(p.x - 2, p.y));
    expect(Math.max(...r) - Math.min(...r)).toBeLessThan(1e-9);
    const a0 = k[0] as { x: number; y: number };
    const a1 = k[1] as { x: number; y: number };
    expect(a1.y - a0.y).toBeGreaterThan(0);
  }
});
