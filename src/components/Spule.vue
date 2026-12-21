<script setup lang="ts">
// Der Elektromagnet: eine Spule an einer Batterie, mit oder ohne Eisenkern. Die Drähte zeigen die Stromrichtung, die
// Büroklammern zeigen die Stärke, die Kompassnadel zeigt das Feld. Pole: ausgefüllt „N“, umrandet „S“.
// Die Rechnung steht in Spule.ts, dieselbe, mit der SpuleAufgabe prüft.
import { computed, ref, useId } from "vue";
import { KERN_FAKTOR, KOMPASS, STROEME, WINDUNGEN, klammern, nadelWinkel, nordSeite } from "./Spule.ts";

type Stell = "strom" | "windungen" | "kern" | "umpolen";

const props = defineProps<{
  /** Was das Bild zeigt, für Bildschirmleser. */
  name: string;
  windungen?: 6 | 12 | 24;
  /** Stromstärke in A: 0, 1 oder 2. */
  strom?: 0 | 1 | 2;
  kern?: boolean;
  /** Der Plus-Pol der Batterie liegt links (1) oder rechts (−1). */
  richtung?: 1 | -1;
  /** Was Lernende ändern dürfen. */
  stellbar?: Stell[];
  /** Blendet die Büroklammern aus. */
  ohneKlammern?: boolean;
  /** Blendet die Kompassnadel aus. */
  ohneKompass?: boolean;
  /** Blendet „N“ und „S“ an den Enden der Spule aus. */
  ohnePole?: boolean;
  /** Zeigt die Zahl der Windungen und die Stromstärke als Beschriftung. */
  zeigeWerte?: boolean;
  /** Verdeckt, wie die Batterie gepolt ist: keine Vorzeichen, keine Pfeile in den Drähten. */
  ohneVorzeichen?: boolean;
  /** Ein Buchstabe oben links, wenn mehrere Spulen nebeneinander stehen. */
  marke?: string;
}>();
const st = (k: Stell) => (props.stellbar ?? []).includes(k);
const id = useId();

const n = ref<number>(props.windungen ?? 12);
const strom = ref<number>(props.strom ?? 1);
const kern = ref(props.kern === true);
const richtung = ref<1 | -1>(props.richtung ?? 1);

const W = 330;
const H = 246;
const E = 30;
const MITTE = 111;
const px = (x: number) => W / 2 + x * E;
const py = (y: number) => MITTE - y * E;
const CY = 0.6;

const aufbau = computed(() => ({ windungen: n.value, strom: strom.value, richtung: richtung.value, kern: kern.value }));
const anzahl = computed(() => klammern(aufbau.value));
const winkel = computed(() => nadelWinkel(aufbau.value));
const nord = computed(() => nordSeite(aufbau.value));

const halb = computed(() => 1.6);
const abstand = computed(() => (2 * (halb.value - 0.1)) / Math.max(1, n.value - 1));
const ringe = computed(() => Array.from({ length: n.value }, (_, k) => -halb.value + 0.1 + k * abstand.value));
const kernEnde = 2.15;
const ende = computed(() => (kern.value ? kernEnde : halb.value));
// Büroklammern: links und rechts eine Kette, gleich viele, rechts eine mehr bei ungerader Zahl
const links = computed(() => Math.floor(anzahl.value / 2));
const rechts = computed(() => anzahl.value - links.value);
// höchstens sieben Klammern je Seite passen ins Bild; mehr zeigt die Zahl unter der Kette
const PRO_SEITE = 7;
const kette = (k: number) =>
  Array.from({ length: Math.min(k, PRO_SEITE) }, (_, i) => ({ y: CY - 0.45 - i * 0.5, kipp: i % 2 === 0 ? -8 : 8 }));

const pfeilRunter = computed(() => richtung.value > 0);
const stromAn = computed(() => strom.value > 0);
const pfeile = computed(() => stromAn.value && props.ohneVorzeichen !== true);
const beschreibung = computed(
  () =>
    `${props.name} ${n.value} Windungen, ${strom.value} A, ${kern.value ? "mit" : "ohne"} Eisenkern. ${
      props.ohneKlammern === true
        ? ""
        : `Der Magnet hält ${anzahl.value} ${anzahl.value === 1 ? "Büroklammer" : "Büroklammern"}.`
    }`,
);
const chevron = (x: number, y: number, runter: boolean) =>
  `M${x - 4} ${y + (runter ? -3 : 3)}L${x} ${y + (runter ? 3 : -3)}L${x + 4} ${y + (runter ? -3 : 3)}`;
const NADEL_N = "M0 -5L21 0L0 5Z";
const NADEL_S = "M0 -5L-21 0L0 5Z";
</script>

<template>
  <div class="spule">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="beschreibung">
      <rect x="0" y="0" :width="W" :height="H" class="grund" />
      <text v-if="marke" x="10" y="22" class="marke">{{ marke }}</text>

      <!-- Batterie und Drähte -->
      <path
        :d="`M${px(-halb)} ${py(CY + 0.7)}V${py(2.6)}H${px(-0.7)}M${px(0.7)} ${py(2.6)}H${px(0.95)}M${px(1.4)} ${py(2.6)}H${px(halb)}V${py(CY + 0.7)}`"
        class="draht"
      />
      <!-- Schalter: zu, wenn Strom fließt; offen bei 0 A -->
      <circle :cx="px(0.95)" :cy="py(2.6)" r="2.5" class="kontakt" />
      <circle :cx="px(1.4)" :cy="py(2.6)" r="2.5" class="kontakt" />
      <path
        :d="
          stromAn ? `M${px(0.95)} ${py(2.6)}L${px(1.4)} ${py(2.6)}` : `M${px(0.95)} ${py(2.6)}L${px(1.33)} ${py(2.85)}`
        "
        class="draht"
      />
      <text :x="px(halb) + 7" :y="py(2.6) + 4" class="beschr">
        {{ stromAn ? "Schalter zu" : "Schalter offen" }}
      </text>
      <rect :x="px(-0.7)" :y="py(3)" :width="1.4 * E" :height="0.8 * E" class="batterie" />
      <text :x="px(-0.45)" :y="py(2.6) + 5" text-anchor="middle" class="vz">
        {{ ohneVorzeichen ? "?" : richtung > 0 ? "+" : "−" }}
      </text>
      <text :x="px(0.45)" :y="py(2.6) + 5" text-anchor="middle" class="vz">
        {{ ohneVorzeichen ? "?" : richtung > 0 ? "−" : "+" }}
      </text>
      <text :x="px(0)" :y="py(3) - 5" text-anchor="middle" class="beschr">Batterie</text>
      <path v-if="pfeile" :d="chevron(px(-halb), py(2.1), pfeilRunter)" class="pfeil" />
      <path v-if="pfeile" :d="chevron(px(halb), py(2.1), !pfeilRunter)" class="pfeil" />

      <!-- Eisenkern -->
      <rect
        v-if="kern"
        :x="px(-kernEnde)"
        :y="py(CY + 0.28)"
        :width="2 * kernEnde * E"
        :height="0.56 * E"
        class="kern"
      />
      <text v-if="kern" :x="W - 10" :y="H - 8" text-anchor="end" class="beschr">gestrichelt: Eisenkern</text>

      <!-- Windungen: die vordere Hälfte dick mit Pfeil, die hintere dünn -->
      <g v-for="(x, k) in ringe" :key="k">
        <path :d="`M${px(x)} ${py(CY + 0.7)}A${0.1 * E} ${0.7 * E} 0 0 0 ${px(x)} ${py(CY - 0.7)}`" class="rueck" />
        <path :d="`M${px(x)} ${py(CY + 0.7)}A${0.1 * E} ${0.7 * E} 0 0 1 ${px(x)} ${py(CY - 0.7)}`" class="vorn" />
        <path
          v-if="pfeile && (n <= 12 || k % 2 === 0)"
          :d="chevron(px(x) + 3, py(CY), pfeilRunter)"
          class="pfeil klein"
        />
      </g>

      <!-- Pole -->
      <g v-if="ohnePole !== true && nord !== 0">
        <text :x="px(nord * (ende + 0.7))" :y="py(CY) + 5" text-anchor="middle" class="buchstabe-n-aussen">N</text>
        <text :x="px(-nord * (ende + 0.7))" :y="py(CY) + 5" text-anchor="middle" class="buchstabe-s-aussen">S</text>
      </g>

      <!-- Büroklammern -->
      <g v-if="ohneKlammern !== true">
        <g
          v-for="(c, k) in kette(links)"
          :key="`l${k}`"
          :transform="`translate(${px(-ende)} ${py(c.y)}) rotate(${c.kipp})`"
        >
          <rect x="-5" y="-9" width="10" height="18" rx="5" class="klammer" />
        </g>
        <text
          v-if="links > PRO_SEITE"
          :x="px(-ende)"
          :y="py(CY - 0.45 - PRO_SEITE * 0.5) + 6"
          text-anchor="middle"
          class="beschr"
        >
          +{{ links - PRO_SEITE }}
        </text>
        <text
          v-if="rechts > PRO_SEITE"
          :x="px(ende)"
          :y="py(CY - 0.45 - PRO_SEITE * 0.5) + 6"
          text-anchor="middle"
          class="beschr"
        >
          +{{ rechts - PRO_SEITE }}
        </text>
        <g
          v-for="(c, k) in kette(rechts)"
          :key="`r${k}`"
          :transform="`translate(${px(ende)} ${py(c.y)}) rotate(${c.kipp})`"
        >
          <rect x="-5" y="-9" width="10" height="18" rx="5" class="klammer" />
        </g>
      </g>

      <!-- Kompass -->
      <g v-if="ohneKompass !== true" :transform="`translate(${px(KOMPASS.x)} ${py(KOMPASS.y)})`">
        <circle r="27" class="kompass-flaeche" />
        <path d="M0 -27V-37" class="norden" />
        <text x="0" y="-41" text-anchor="middle" class="beschr">Norden</text>
        <g :transform="`rotate(${-winkel})`">
          <path :id="`${id}-s`" :d="NADEL_S" class="s-teil" />
          <path :d="NADEL_N" class="n-teil" />
        </g>
      </g>

      <text v-if="zeigeWerte === true" x="12" :y="H - 8" class="beschr">{{ n }} Windungen, {{ strom }} A</text>
    </svg>

    <p v-if="ohneKlammern !== true" class="zeile" aria-live="polite">
      Der Magnet hält {{ anzahl }} {{ anzahl === 1 ? "Büroklammer" : "Büroklammern" }}.
    </p>

    <div v-if="stellbar && stellbar.length" class="regler">
      <div v-if="st('strom')" class="gruppe" role="group" aria-label="Stromstärke">
        <button v-for="s in STROEME" :key="s" type="button" :aria-pressed="strom === s" @click="strom = s">
          {{ s }} A
        </button>
      </div>
      <div v-if="st('windungen')" class="gruppe" role="group" aria-label="Windungen">
        <button v-for="w in WINDUNGEN" :key="w" type="button" :aria-pressed="n === w" @click="n = w">
          {{ w }} Windungen
        </button>
      </div>
      <button v-if="st('kern')" type="button" :aria-pressed="kern" @click="kern = !kern">
        Eisenkern {{ kern ? "entfernen" : `einsetzen (im Modell: Wirkung ×${KERN_FAKTOR})` }}
      </button>
      <button v-if="st('umpolen')" type="button" @click="richtung = richtung > 0 ? -1 : 1">Batterie umpolen</button>
    </div>
  </div>
</template>

<style scoped>
.spule {
  display: grid;
  gap: 0.5rem;
  max-width: 28rem;
}
svg {
  width: 100%;
  height: auto;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  display: block;
}
.marke {
  fill: var(--page-text);
  font:
    700 16px system-ui,
    sans-serif;
}
.kontakt {
  fill: var(--page-text);
}
.grund {
  fill: var(--page-background);
}
.draht {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2;
}
.batterie {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
}
.vz {
  fill: var(--page-text);
  font:
    700 18px system-ui,
    sans-serif;
}
.beschr {
  fill: var(--page-muted);
  font:
    12.6px system-ui,
    sans-serif;
}
.pfeil {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2;
}
.pfeil.klein {
  stroke-width: 1.6;
}
.kern {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
  stroke-dasharray: 5 3;
}
.vorn {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2.2;
}
.rueck {
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 1;
}
.buchstabe-n-aussen {
  fill: var(--page-text);
  font:
    700 15px system-ui,
    sans-serif;
  paint-order: stroke;
  stroke: var(--page-background);
  stroke-width: 4px;
}
.buchstabe-s-aussen {
  fill: var(--page-text);
  font:
    700 15px system-ui,
    sans-serif;
  paint-order: stroke;
  stroke: var(--page-background);
  stroke-width: 4px;
}
.klammer {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.6;
}
.kompass-flaeche {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.norden {
  stroke: var(--page-text);
  stroke-width: 1.5;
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
