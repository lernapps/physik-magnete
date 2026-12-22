<script setup lang="ts">
// Das Feldbild: Kompassnadeln, Eisenfeilspäne oder Feldlinien um einen Stabmagneten, einen Hufeisenmagneten, eine
// Spule, zwei Drähte oder die Erde. Es zeigt die Wirklichkeit des Modells, das Magnet.ts rechnet; dieselbe Rechnung
// prüft die Aufgaben. Pole: ausgefüllt und „N“ = Nordpol, nur umrandet und „S“ = Südpol (Form, nicht Farbe).
import { computed, onMounted, ref, useId } from "vue";
import { aufbau, betrag, bezug, feld, feldlinienBild, imKoerper, nadelWinkel, richtungVon, zufall } from "./Magnet.ts";
import type { Quelle, Rechteck, Vek } from "./Magnet.ts";

type Stell = "darstellung" | "umpolen" | "kompass" | "form" | "strom" | "schalter";
type Zeige = "nadeln" | "spaene" | "linien" | "keine";

const props = defineProps<{
  /** Was das Bild zeigt, für Bildschirmleser. */
  name: string;
  quelle: Quelle;
  /** Womit das Bild das Feld zeigt, am Anfang. */
  darstellung?: Zeige;
  /** Was Lernende ändern dürfen. */
  stellbar?: Stell[];
  /** Drehung des Magneten in Grad, gegen den Uhrzeigersinn. */
  winkel?: number;
  /** Verschiebung des Magneten aus der Mitte des Bildes. */
  mitteX?: number;
  mitteY?: number;
  /** Der Magnet liegt verkehrt herum (Nordpol und Südpol getauscht). */
  umgekehrt?: boolean;
  /** Windungen der Spule. */
  windungen?: number;
  /** Strom: bei der Spule 1 oder −1 (die Richtung), bei Drähten der Strom des rechten Drahtes. */
  strom?: number;
  /** Strom des linken Drahtes. */
  stromLinks?: number;
  /** Ein schwaches gleichmäßiges Feld nach oben, wie das der Erde. */
  hintergrund?: boolean;
  /** Eine graue Abdeckung über dem Magneten; keine Pole zu sehen. */
  abdecken?: boolean;
  /** Ein Punkt „P“ im Bild, an dem eine Nadel gefragt ist: x und y in Bildeinheiten. Ohne Wert: kein Punkt. */
  punktX?: number;
  punktY?: number;
  /** Lässt die Nadeln auf den Achsen durch die Mitte weg (x = 0 oder y = 0), damit die Seiten des Magneten nicht an den Nadeln auf der Achse abzulesen sind. */
  ohneAchsen?: boolean;
  /** Beschriftet die Pole „N“ und „S“. */
  ohnePole?: boolean;
  /** Die Drähte zeigen ihre Stromrichtung (Punkt oder Kreuz); sonst nur ihre Nummer. */
  drahtZeichen?: boolean;
  /** Zeigt den Kompass an dem Ort (kompassX, kompassY), ohne dass man ihn führen kann. */
  kompassFest?: boolean;
  /** Welche Ansichten die Knöpfe anbieten; ohne Wert alle drei. */
  darstellungen?: ("nadeln" | "spaene" | "linien")[];
  /** Der Kompass startet an diesem Ort (x, y). */
  kompassX?: number;
  kompassY?: number;
}>();

const id = useId();
const st = (k: Stell) => (props.stellbar ?? []).includes(k);

const darst = ref<Zeige>(props.darstellung ?? "nadeln");
const umgekehrt = ref(props.umgekehrt === true);
const form = ref<Quelle>(props.quelle);
const stromRichtung = ref(props.strom ?? 1);
const an = ref(true);
const kompass = ref<Vek>({ x: props.kompassX ?? 2.2, y: props.kompassY ?? 1.7 });
const zieht = ref(false);

// Bild: 11 mal 7,4 Einheiten, 30 Pixel je Einheit
const W = 330;
const H = 246;
const MITTE = 111;
const E = 30;
const px = (x: number) => W / 2 + x * E;
const py = (y: number) => MITTE - y * E;
const GRENZE: Vek = { x: 5.5, y: 3.4 };

const a = computed(() => {
  const q = form.value;
  const hinter = props.hintergrund === true ? { x: 0, y: 0.2 } : undefined;
  const basis =
    q === "leiter"
      ? aufbau("leiter", { strom: stromRichtung.value })
      : aufbau(q, {
          winkel: props.winkel ?? 0,
          x: props.mitteX ?? 0,
          y: props.mitteY ?? 0,
          umgekehrt: umgekehrt.value,
          windungen: props.windungen ?? 8,
          strom: stromRichtung.value,
        });
  // ein einzelner Draht steht in der Mitte; das Erdfeld ist so schwach, dass die Stelle, an der sich beide Felder
  // aufheben, außerhalb des Bildes liegt
  if (q === "leiter" && props.stromLinks === undefined)
    return {
      ...basis,
      draehte: [{ x: 0, y: 0, i: an.value ? stromRichtung.value : 0 }],
      hintergrund: hinter === undefined ? undefined : { x: 0, y: 0.17 },
    };
  if (q === "leiter")
    return {
      ...basis,
      draehte: [
        { x: -2, y: 0, i: props.stromLinks ?? 0 },
        { x: 2, y: 0, i: an.value ? stromRichtung.value : 0 },
      ],
      hintergrund: hinter,
    };
  return { ...basis, hintergrund: hinter };
});
const ref0 = computed(() => bezug(a.value));

// Nadeln auf einem Gitter, nicht im Magneten und nicht im Draht
const nadeln = computed(() => {
  const liste: { x: number; y: number; w: number }[] = [];
  const nahe = (x: number, y: number) => a.value.draehte.some((d) => Math.hypot(x - d.x, y - d.y) < 0.55);
  for (let ix = -5; ix <= 5; ix++)
    for (let iy = -3; iy <= 3; iy++) {
      const x = ix + (a.value.quelle === "spule" ? 0.5 * (iy % 2 === 0 ? 0 : 0) : 0);
      const y = iy;
      if (imKoerper(a.value, { x, y }, 0.3) || nahe(x, y)) continue;
      if (props.ohneAchsen === true && (x === 0 || y === 0)) continue;
      if (a.value.quelle === "spule" && Math.abs(y) < 0.95 && Math.abs(x) < 2.1) continue;
      if (a.value.quelle === "erde" && Math.hypot(x, y) < (a.value.kugel ?? 0) + 0.1) continue;
      // nicht auf die Beschriftungen der geografischen Pole
      if (a.value.quelle === "erde" && Math.abs(y) === 2 && Math.abs(x) <= 2) continue;
      liste.push({ x, y, w: nadelWinkel(a.value, { x, y }) });
    }
  return liste;
});

// Eisenfeilspäne: kurze Striche entlang des Feldes, ohne Richtung; je stärker das Feld, desto dichter und dunkler
const spaene = computed(() => {
  const next = zufall(7);
  const stufen: string[] = ["", "", ""];
  for (let ix = -18; ix <= 18; ix++)
    for (let iy = -12; iy <= 12; iy++) {
      const x = ix * 0.3 + (next() - 0.5) * 0.2;
      const y = iy * 0.3 + (next() - 0.5) * 0.2;
      if (Math.abs(x) > 5.4 || Math.abs(y) > 3.6) continue;
      if (imKoerper(a.value, { x, y }, 0.08)) continue;
      if (a.value.draehte.some((d) => Math.hypot(x - d.x, y - d.y) < 0.4)) continue;
      if (a.value.quelle === "erde" && Math.hypot(x, y) < (a.value.kugel ?? 0) - 0.05) continue;
      const b = feld(a.value, { x, y });
      const s = betrag(b) / ref0.value;
      const stufe = s > 0.45 ? 2 : s > 0.14 ? 1 : s > 0.04 ? 0 : -1;
      if (stufe < 0) continue;
      const l = betrag(b) || 1;
      const dx = (b.x / l) * 0.17;
      const dy = (b.y / l) * 0.17;
      stufen[stufe] +=
        `M${(px(x) - dx * E).toFixed(1)} ${(py(y) + dy * E).toFixed(1)}L${(px(x) + dx * E).toFixed(1)} ${(py(y) - dy * E).toFixed(1)}`;
    }
  return stufen;
});

// Feldlinien: Pfad und ein Pfeil in der Mitte
const linien = computed(() => {
  const liste: { d: string; pfeil: { x: number; y: number; w: number }[] }[] = [];
  for (const pkt of feldlinienBild(a.value, GRENZE)) {
    if (pkt.length < 3) continue;
    const d = pkt.map((p, k) => `${k === 0 ? "M" : "L"}${px(p.x).toFixed(1)} ${py(p.y).toFixed(1)}`).join("");
    const pfeil: { x: number; y: number; w: number }[] = [];
    // ein Pfeil etwa alle 4 Einheiten Weg
    let weg = 0;
    let naechster = 1.6;
    for (let k = 1; k < pkt.length; k++) {
      const p = pkt[k - 1] as Vek;
      const q = pkt[k] as Vek;
      weg += Math.hypot(q.x - p.x, q.y - p.y);
      if (weg >= naechster) {
        pfeil.push({ x: px(q.x), y: py(q.y), w: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI });
        naechster += 4.2;
      }
    }
    if (pfeil.length === 0) {
      const m = pkt[Math.floor(pkt.length / 2)] as Vek;
      const v = pkt[Math.floor(pkt.length / 2) - 1] as Vek;
      pfeil.push({ x: px(m.x), y: py(m.y), w: (Math.atan2(m.y - v.y, m.x - v.x) * 180) / Math.PI });
    }
    liste.push({ d, pfeil });
  }
  return liste;
});

// Magnetkörper: je zwei Hälften, N ausgefüllt, S umrandet
function koerperPfad(k: Rechteck): { s: string; n: string } {
  const eck = (l: number, q: number): string => {
    const x = k.x + l * k.nx - q * k.ny;
    const y = k.y + l * k.ny + q * k.nx;
    return `${px(x).toFixed(1)} ${py(y).toFixed(1)}`;
  };
  const grenze = -k.a + 2 * k.a * (1 - k.nord);
  const rechteck = (l0: number, l1: number) => `M${eck(l0, -k.b)}L${eck(l1, -k.b)}L${eck(l1, k.b)}L${eck(l0, k.b)}Z`;
  if (k.nord >= 1) return { s: "", n: rechteck(-k.a, k.a) };
  if (k.nord <= 0) return { s: rechteck(-k.a, k.a), n: "" };
  return { s: rechteck(-k.a, grenze), n: rechteck(grenze, k.a) };
}
const koerper = computed(() => a.value.koerper.map(koerperPfad));
const buchstaben = computed(() => {
  if (props.ohnePole === true || props.abdecken === true || a.value.quelle === "erde") return [];
  const liste: { t: string; x: number; y: number; n: boolean }[] = [];
  const n = a.value.nord;
  const s = a.value.sued;
  const nachInnen = (p: Vek, q: Vek, d: number): Vek => {
    const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return { x: p.x + ((q.x - p.x) / l) * d, y: p.y + ((q.y - p.y) / l) * d };
  };
  if (a.value.quelle === "spule") return liste;
  if (n !== undefined && s !== undefined) {
    if (a.value.quelle === "hufeisen") {
      // in den Schenkeln, vom Pol aus um 0,45 Einheiten nach innen
      const nl = a.value.koerper[2] as Rechteck;
      const sl = a.value.koerper[0] as Rechteck;
      liste.push(
        { t: "N", x: n.x - 0.45 * nl.nx, y: n.y - 0.45 * nl.ny, n: true },
        { t: "S", x: s.x + 0.45 * sl.nx, y: s.y + 0.45 * sl.ny, n: false },
      );
    } else liste.push({ t: "N", ...nachInnen(n, s, 0.5), n: true }, { t: "S", ...nachInnen(s, n, 0.5), n: false });
  }
  return liste;
});

// Kompass zum Führen
const kompassWinkel = computed(() => nadelWinkel(a.value, kompass.value));
const kompassText = computed(() => `Die Spitze der Nadel zeigt nach ${richtungVon(kompassWinkel.value)}.`);
// Der Kompass bleibt ganz im Bild und liegt nie auf dem Magneten, der Erde oder einem Draht
function setzeKompass(x: number, y: number): void {
  const p = { x: Math.max(-4.6, Math.min(4.6, x)), y: Math.max(-2.7, Math.min(2.8, y)) };
  const aa = a.value;
  if (imKoerper(aa, p, 0.85)) return;
  if (aa.quelle === "erde" && Math.hypot(p.x, p.y) < (aa.kugel ?? 0) + 0.85) return;
  if (aa.quelle === "spule" && Math.abs(p.y) < 1.6 && Math.abs(p.x) < 2.9) return;
  if (aa.draehte.some((d) => Math.hypot(p.x - d.x, p.y - d.y) < 0.95)) return;
  kompass.value = p;
}
const svg = ref<SVGSVGElement | null>(null);
function aufPunkt(e: PointerEvent): void {
  if (!zieht.value || svg.value === null) return;
  const r = svg.value.getBoundingClientRect();
  setzeKompass(
    (((e.clientX - r.left) / r.width) * W - W / 2) / E,
    -((((e.clientY - r.top) / r.height) * H - MITTE) / E),
  );
}
function taste(e: KeyboardEvent): void {
  const s = 0.25;
  const k = kompass.value;
  if (e.key === "ArrowLeft") setzeKompass(k.x - s, k.y);
  else if (e.key === "ArrowRight") setzeKompass(k.x + s, k.y);
  else if (e.key === "ArrowUp") setzeKompass(k.x, k.y + s);
  else if (e.key === "ArrowDown") setzeKompass(k.x, k.y - s);
  else return;
  e.preventDefault();
}
const NADEL = (l: number): { n: string; s: string } => {
  const w = l * 0.21;
  return {
    n: `M0 ${-w}L${l / 2} 0L0 ${w}Z`,
    s: `M0 ${-w}L${-l / 2} 0L0 ${w}Z`,
  };
};
const klein = NADEL(0.72 * E);
const gross = NADEL(1.5 * E);

// acht kurze Striche um den Punkt P: die Richtungen, aus denen man wählt
const strahl = (x: number, y: number, grad: number): string => {
  const w = (grad * Math.PI) / 180;
  const c = Math.cos(w);
  const s = Math.sin(w);
  return `M${px(x) + c * 0.55 * E} ${py(y) - s * 0.55 * E}L${px(x) + c * 0.95 * E} ${py(y) - s * 0.95 * E}`;
};

// Pfeil auf der vorderen Hälfte einer Windung: in der Achse der Windung nach unten (Strom positiv) oder oben
const spulenPfeil = (runter: boolean): string => `M-1 ${runter ? -3 : 3}L3 ${runter ? 3 : -3}L7 ${runter ? -3 : 3}`;
// N und S an den Enden der Spule, außerhalb, auf der Achse
const spulenPole = computed(() => {
  const n = a.value.nord;
  const s = a.value.sued;
  if (a.value.quelle !== "spule" || n === undefined || s === undefined || props.ohnePole === true) return [];
  const l = Math.hypot(n.x - s.x, n.y - s.y) || 1;
  const ux = (n.x - s.x) / l;
  const uy = (n.y - s.y) / l;
  return [
    { t: "N", x: n.x + 0.55 * ux, y: n.y + 0.55 * uy },
    { t: "S", x: s.x - 0.55 * ux, y: s.y - 0.55 * uy },
  ];
});

const mounted = ref(false);
onMounted(() => (mounted.value = true));
const beschreibung = computed(() => {
  const was =
    darst.value === "nadeln"
      ? " Dargestellt mit Kompassnadeln."
      : darst.value === "spaene"
        ? " Dargestellt mit Eisenfeilspänen."
        : darst.value === "linien"
          ? " Dargestellt mit Feldlinien."
          : "";
  const q =
    form.value === props.quelle
      ? ""
      : form.value === "hufeisen"
        ? " Jetzt ein Hufeisenmagnet."
        : " Jetzt ein Stabmagnet.";
  const um =
    umgekehrt.value !== (props.umgekehrt === true)
      ? " Der Magnet ist umgedreht: Nordpol und Südpol sind getauscht."
      : "";
  return `${props.name}${q}${um}${was}`;
});
const quellen: { q: Quelle; t: string }[] = [
  { q: "stab", t: "Stabmagnet" },
  { q: "hufeisen", t: "Hufeisenmagnet" },
];
const ansichten: { d: Zeige; t: string }[] = [
  { d: "nadeln", t: "Kompassnadeln" },
  { d: "spaene", t: "Eisenfeilspäne" },
  { d: "linien", t: "Feldlinien" },
];
const darstellungen = computed(() =>
  ansichten.filter((x) => props.darstellungen === undefined || (props.darstellungen as Zeige[]).includes(x.d)),
);
</script>

<template>
  <div class="feldbild">
    <svg
      ref="svg"
      :viewBox="`0 0 ${W} ${H}`"
      role="img"
      :aria-label="beschreibung"
      @pointermove="aufPunkt"
      @pointerup="zieht = false"
      @pointerleave="zieht = false"
    >
      <defs>
        <path :id="`${id}-n`" :d="klein.n" class="n-teil" />
        <path :id="`${id}-s`" :d="klein.s" class="s-teil" />
      </defs>
      <rect x="0" y="0" :width="W" :height="H" class="grund" />

      <!-- Feld -->
      <g v-if="darst === 'spaene'" class="spaene">
        <path :d="spaene[0]" opacity="0.28" />
        <path :d="spaene[1]" opacity="0.55" />
        <path :d="spaene[2]" opacity="0.95" />
      </g>
      <g v-if="darst === 'linien'" class="linien">
        <g v-for="(l, k) in linien" :key="k">
          <path :d="l.d" />
          <path
            v-for="(p, j) in l.pfeil"
            :key="j"
            d="M-5 -4L2 0L-5 4"
            :transform="`translate(${p.x} ${p.y}) rotate(${-p.w})`"
            class="pfeil"
          />
        </g>
      </g>
      <g v-if="darst === 'nadeln'" class="nadeln">
        <g v-for="(n, k) in nadeln" :key="k" :transform="`translate(${px(n.x)} ${py(n.y)}) rotate(${-n.w})`">
          <use :href="`#${id}-n`" />
          <use :href="`#${id}-s`" />
        </g>
      </g>

      <!-- Erdkugel mit dem Stabmagneten im Inneren (Modell) -->
      <g v-if="a.kugel !== undefined">
        <circle :cx="px(0)" :cy="py(0)" :r="a.kugel * E" class="kugel" />
        <path :d="`M${px(-a.kugel)} ${py(0)}H${px(a.kugel)}`" class="aequator" />
        <path :d="`M${px(-0.3)} ${py(0)}H${px(0.3)}V${py(-0.9)}H${px(-0.3)}Z`" class="n-koerper" />
        <path :d="`M${px(-0.3)} ${py(0.9)}H${px(0.3)}V${py(0)}H${px(-0.3)}Z`" class="s-koerper" />
        <text :x="px(0)" :y="py(0.45) + 5" text-anchor="middle" class="buchstabe-s">S</text>
        <text :x="px(0)" :y="py(-0.45) + 5" text-anchor="middle" class="buchstabe-n">N</text>
        <text :x="px(0)" :y="py(a.kugel) - 6" text-anchor="middle" class="beschr halo">geografischer Nordpol</text>
        <text :x="px(0)" :y="py(-a.kugel) + 15" text-anchor="middle" class="beschr halo">geografischer Südpol</text>
      </g>

      <!-- Spule: Windungen, vorn dick mit Pfeil in Stromrichtung -->
      <g v-if="a.quelle === 'spule' && abdecken !== true" class="spule">
        <g
          v-for="(r, k) in a.ringe"
          :key="k"
          :transform="`translate(${px(r.x)} ${py(r.y)}) rotate(${-(Math.atan2(r.ny, r.nx) * 180) / Math.PI})`"
        >
          <path :d="`M0 ${-0.7 * E}A${0.1 * E} ${0.7 * E} 0 0 0 0 ${0.7 * E}`" class="rueck" />
          <path :d="`M0 ${-0.7 * E}A${0.1 * E} ${0.7 * E} 0 0 1 0 ${0.7 * E}`" class="windung" />
          <path :d="spulenPfeil(r.i > 0)" class="spulenpfeil" />
        </g>
        <text v-for="(b, j) in spulenPole" :key="j" :x="px(b.x)" :y="py(b.y) + 5" text-anchor="middle" class="pol-text">
          {{ b.t }}
        </text>
      </g>

      <!-- Drähte -->
      <g v-if="a.quelle === 'leiter'">
        <g v-for="(d, k) in a.draehte" :key="k">
          <circle :cx="px(d.x)" :cy="py(d.y)" :r="0.42 * E" class="draht" />
          <template v-if="drahtZeichen === true">
            <circle v-if="d.i > 0" :cx="px(d.x)" :cy="py(d.y)" :r="0.1 * E" class="punkt" />
            <path
              v-else-if="d.i < 0"
              :d="`M${px(d.x) - 6} ${py(d.y) - 6}L${px(d.x) + 6} ${py(d.y) + 6}M${px(d.x) + 6} ${py(d.y) - 6}L${px(d.x) - 6} ${py(d.y) + 6}`"
              class="kreuz"
            />
          </template>
          <text v-else :x="px(d.x)" :y="py(d.y) + 4" text-anchor="middle" class="pol-text">{{ k + 1 }}</text>
        </g>
      </g>

      <!-- Körper des Magneten -->
      <g v-if="abdecken !== true">
        <template v-for="(k, j) in koerper" :key="j">
          <path v-if="k.n" :d="k.n" class="n-koerper" />
          <path v-if="k.s" :d="k.s" class="s-koerper" />
        </template>
        <text
          v-for="(b, j) in buchstaben"
          :key="j"
          :x="px(b.x)"
          :y="py(b.y) + 5"
          text-anchor="middle"
          :class="b.n ? 'buchstabe-n' : 'buchstabe-s'"
        >
          {{ b.t }}
        </text>
      </g>
      <g v-else>
        <rect :x="px(-2.5)" :y="py(2.5)" :width="5 * E" :height="5 * E" rx="10" class="abdeckung" />
        <text :x="px(0)" :y="py(0) + 8" text-anchor="middle" class="frage">?</text>
      </g>

      <!-- Punkt P -->
      <g v-if="punktX !== undefined && punktY !== undefined">
        <path v-for="k in 8" :key="k" :d="strahl(punktX, punktY, (k - 1) * 45)" class="strahl" />
        <circle :cx="px(punktX)" :cy="py(punktY)" :r="0.42 * E" class="punkt-p" />
        <text :x="px(punktX)" :y="py(punktY) + 5" text-anchor="middle" class="pol-text">P</text>
      </g>

      <!-- Kompass zum Führen -->
      <g
        v-if="st('kompass') || kompassFest === true"
        :transform="`translate(${px(kompass.x)} ${py(kompass.y)}) rotate(${-kompassWinkel})`"
        class="kompass"
        tabindex="0"
        role="img"
        :aria-label="`Kompass zum Führen. ${kompassText} Mit den Pfeiltasten verschieben.`"
        @pointerdown.prevent="zieht = st('kompass')"
        @keydown="taste"
      >
        <circle r="26" class="kompass-flaeche" />
        <path :d="gross.s" class="s-teil" />
        <path :d="gross.n" class="n-teil" />
      </g>

      <!-- Zeichenerklärung -->
      <g v-if="punktX !== undefined && punktY !== undefined" class="legende">
        <text x="12" :y="H - 9" class="beschr">Die acht Striche um P sind die acht Richtungen.</text>
      </g>
      <g v-else-if="darst === 'nadeln' || st('kompass')" class="legende">
        <g :transform="`translate(18 ${H - 13})`">
          <path :d="klein.s" class="s-teil" />
          <path :d="klein.n" class="n-teil" />
        </g>
        <text :x="38" :y="H - 9" class="beschr">ausgefüllte Spitze = Nordpol der Nadel</text>
      </g>
    </svg>

    <p v-if="a.quelle === 'leiter' && !an" class="zeile" role="status">
      Ohne Strom gibt es kein Feld um den Draht. Die Nadeln zeigen alle nach Norden, nach oben.
    </p>
    <p v-if="a.quelle === 'leiter' && darst === 'linien' && hintergrund === true" class="zeile">
      Die Feldlinien zeigen nur das Feld des Drahts, ohne das Feld der Erde.
    </p>
    <p v-if="st('kompass')" class="zeile" aria-live="polite">
      Kompass: {{ kompassText }} Zieh ihn mit der Maus oder dem Finger, oder nutze die Pfeiltasten.
    </p>

    <div v-if="st('darstellung') || st('umpolen') || st('form') || st('strom') || st('schalter')" class="regler">
      <div v-if="st('darstellung')" class="gruppe" role="group" aria-label="Darstellung">
        <button v-for="d in darstellungen" :key="d.d" type="button" :aria-pressed="darst === d.d" @click="darst = d.d">
          {{ d.t }}
        </button>
      </div>
      <div v-if="st('form')" class="gruppe" role="group" aria-label="Magnet">
        <button v-for="q in quellen" :key="q.q" type="button" :aria-pressed="form === q.q" @click="form = q.q">
          {{ q.t }}
        </button>
      </div>
      <button v-if="st('umpolen')" type="button" @click="umgekehrt = !umgekehrt">Magnet umdrehen</button>
      <button v-if="st('schalter')" type="button" @click="an = !an">
        Strom {{ an ? "ausschalten" : "einschalten" }}
      </button>
      <button v-if="st('strom')" type="button" @click="stromRichtung = -stromRichtung">Strom umkehren</button>
    </div>
  </div>
</template>

<style scoped>
.feldbild {
  display: grid;
  gap: 0.5rem;
  max-width: 28rem;
}
svg {
  width: 100%;
  height: auto;
  touch-action: none;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  display: block;
}
.grund {
  fill: var(--page-background);
}
.n-teil {
  fill: var(--page-text);
  stroke: var(--page-text);
  stroke-width: 1;
}
.s-teil {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 1.2;
}
.n-koerper {
  fill: var(--page-text);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.s-koerper {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.buchstabe-n {
  fill: var(--page-background);
  font:
    700 15px system-ui,
    sans-serif;
}
.buchstabe-s {
  fill: var(--page-text);
  font:
    700 15px system-ui,
    sans-serif;
}
.pol-text {
  paint-order: stroke;
  stroke: var(--page-background);
  stroke-width: 4px;
  fill: var(--page-text);
  font:
    700 14px system-ui,
    sans-serif;
}
.halo {
  paint-order: stroke;
  stroke: var(--page-background);
  stroke-width: 4px;
}
.aequator {
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 1;
  stroke-dasharray: 4 3;
}
.beschr {
  fill: var(--page-muted);
  font:
    12.6px system-ui,
    sans-serif;
}
.frage {
  fill: var(--page-text);
  font:
    700 32px system-ui,
    sans-serif;
}
.abdeckung {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
  stroke-dasharray: 6 4;
}
.kugel {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.spaene path {
  stroke: var(--page-text);
  stroke-width: 1.2;
  fill: none;
  stroke-linecap: round;
}
.linien path {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.4;
}
.linien .pfeil {
  stroke-width: 1.6;
}
.windung {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2.2;
}
.rueck {
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 1;
}
.spulenpfeil {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.8;
}
.draht {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
}
.punkt {
  fill: var(--page-text);
}
.kreuz {
  stroke: var(--page-text);
  stroke-width: 2.4;
}
.punkt-p {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 2;
  stroke-dasharray: 4 3;
}
.strahl {
  stroke: var(--page-muted);
  stroke-width: 1.4;
  fill: none;
}
.kompass {
  cursor: grab;
}
.kompass:focus {
  outline: none;
}
.kompass:focus-visible .kompass-flaeche {
  stroke-width: 3;
}
.kompass-flaeche {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.zeile {
  margin: 0;
  font-size: 0.9rem;
}
.regler {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.gruppe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
button {
  min-height: 2.75rem;
  padding: 0 0.9rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  cursor: pointer;
}
button[aria-pressed="true"] {
  background: var(--page-accent);
  color: var(--page-on-accent);
  border-color: var(--page-accent);
  font-weight: 700;
}
</style>
