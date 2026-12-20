<script setup lang="ts">
// Das Modell der Elementarmagnete: ein Eisenstück aus vielen kleinen Magneten. Streichen mit dem Nordpol eines Magneten
// ordnet sie Spalte für Spalte (in Echtzeit, 4 Sekunden), Schütteln bringt sie durcheinander, Durchbrechen teilt das
// geordnete Stück. Pole: ausgefüllt = Nordseite, umrandet = Südseite. Die Rechnung steht in Elementar.ts.
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";
import { STREICH_MS, ordnung, spitze, winkel } from "./Elementar.ts";

type Stell = "streichen" | "schuetteln" | "teilen";

const props = defineProps<{
  /** Was das Bild zeigt, für Bildschirmleser. */
  name: string;
  /** Was Lernende tun dürfen. */
  stellbar?: Stell[];
  /** Das Stück beginnt schon geordnet (ein fertiger Magnet). */
  geordnet?: boolean;
}>();
const st = (k: Stell) => (props.stellbar ?? []).includes(k);
const id = useId();

const SPALTEN = 8;
const ZEILEN = 3;
const W = 330;
const H = 192;
const X0 = 45;
const DX = 30;
const Y0 = 74;
const DY = 27;

const schuettel = ref(0);
// undefined: noch nicht gestrichen; sonst die Spitze des streichenden Magneten in Spalten (Echtzeit)
const front = ref<number | undefined>(props.geordnet === true ? SPALTEN + 1 : undefined);
const geteilt = ref(false);
const laeuft = ref(false);
let uhr: ReturnType<typeof setInterval> | undefined;
let ruhig = false;
const stoppen = () => {
  if (uhr !== undefined) clearInterval(uhr);
  uhr = undefined;
  laeuft.value = false;
};
function streichen(): void {
  stoppen();
  geteilt.value = false;
  if (ruhig) {
    front.value = SPALTEN + 1;
    return;
  }
  laeuft.value = true;
  // die Zeit kommt von der Uhr, nicht vom Zählen der Bilder: das Streichen läuft in Echtzeit
  const start = performance.now();
  front.value = spitze(0, SPALTEN);
  uhr = setInterval(() => {
    const ms = performance.now() - start;
    front.value = spitze(ms, SPALTEN) + (ms >= STREICH_MS ? 1 : 0);
    if (ms >= STREICH_MS) stoppen();
  }, 16);
}
function schuetteln(): void {
  stoppen();
  geteilt.value = false;
  front.value = undefined;
  schuettel.value += 1;
}
onMounted(() => {
  ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
onBeforeUnmount(stoppen);

const stueck = computed(() =>
  Array.from({ length: ZEILEN * SPALTEN }, (_, i) => {
    const spalte = i % SPALTEN;
    const zeile = Math.floor(i / SPALTEN);
    return {
      x: X0 + spalte * DX + (geteilt.value && spalte >= SPALTEN / 2 ? 16 : 0),
      y: Y0 + zeile * DY,
      w: winkel(i, spalte, schuettel.value, front.value),
    };
  }),
);
const geordnetAnteil = computed(() => ordnung(front.value, SPALTEN));
const fertig = computed(() => geordnetAnteil.value >= 1 && !laeuft.value);

const links = X0 - DX / 2 - 3;
const rechts = X0 + (SPALTEN - 1) * DX + DX / 2 + 3;
const oben = Y0 - DY / 2 - 3;
const unten = Y0 + (ZEILEN - 1) * DY + DY / 2 + 3;
const mitte = (links + rechts) / 2;
const stab = computed(() => {
  // der streichende Magnet (Nordpol vorn rechts) läuft über das Stück
  const f = front.value;
  if (f === undefined || !laeuft.value) return undefined;
  return X0 + f * DX;
});
const beschreibung = computed(() => {
  const w = geordnetAnteil.value;
  const zustand = fertig.value
    ? geteilt.value
      ? "Das Stück ist durchgebrochen, beide Teile haben links einen Nordpol und rechts einen Südpol."
      : "Alle kleinen Magnete zeigen mit dem Nordpol nach links. Links liegt ein Nordpol, rechts ein Südpol."
    : w > 0
      ? "Ein Teil der kleinen Magnete ist schon geordnet."
      : "Die kleinen Magnete zeigen in alle Richtungen.";
  return `${props.name} ${zustand}`;
});
const NORD = "M0 -3.2L9 0L0 3.2Z";
</script>

<template>
  <div class="elementar">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="beschreibung">
      <defs>
        <path :id="`${id}-s`" d="M0 -3.2L-9 0L0 3.2Z" class="s-teil" />
        <path :id="`${id}-n`" :d="NORD" class="n-teil" />
      </defs>
      <rect x="0" y="0" :width="W" :height="H" class="grund" />
      <!-- das Eisenstück: einmal ganz, oder in zwei Teilen -->
      <template v-if="!geteilt">
        <rect :x="links" :y="oben" :width="rechts - links" :height="unten - oben" rx="4" class="stueck" />
      </template>
      <template v-else>
        <rect :x="links" :y="oben" :width="mitte - links + 3" :height="unten - oben" rx="4" class="stueck" />
        <rect :x="mitte + 13" :y="oben" :width="rechts - mitte + 3" :height="unten - oben" rx="4" class="stueck" />
      </template>

      <g v-for="(m, k) in stueck" :key="k" :transform="`translate(${m.x} ${m.y}) rotate(${-m.w})`">
        <use :href="`#${id}-s`" />
        <use :href="`#${id}-n`" />
      </g>

      <!-- Pole des geordneten Stücks -->
      <g v-if="fertig" class="pole">
        <template v-if="!geteilt">
          <rect :x="links - 2" :y="oben" width="9" :height="unten - oben" rx="3" class="n-kappe" />
          <rect :x="rechts - 7" :y="oben" width="9" :height="unten - oben" rx="3" class="s-kappe" />
          <text :x="links + 3" :y="oben - 6" text-anchor="middle" class="pol-text">N</text>
          <text :x="rechts - 3" :y="oben - 6" text-anchor="middle" class="pol-text">S</text>
        </template>
        <template v-else>
          <rect :x="links - 2" :y="oben" width="9" :height="unten - oben" rx="3" class="n-kappe" />
          <rect :x="mitte - 6" :y="oben" width="9" :height="unten - oben" rx="3" class="s-kappe" />
          <rect :x="mitte + 13" :y="oben" width="9" :height="unten - oben" rx="3" class="n-kappe" />
          <rect :x="rechts - 7" :y="oben" width="9" :height="unten - oben" rx="3" class="s-kappe" />
          <text :x="links + 3" :y="oben - 6" text-anchor="middle" class="pol-text">N</text>
          <text :x="mitte - 8" :y="oben - 6" text-anchor="middle" class="pol-text">S</text>
          <text :x="mitte + 20" :y="oben - 6" text-anchor="middle" class="pol-text">N</text>
          <text :x="rechts - 3" :y="oben - 6" text-anchor="middle" class="pol-text">S</text>
        </template>
      </g>

      <!-- der streichende Magnet -->
      <g v-if="stab !== undefined" :transform="`translate(${stab} ${oben - 22})`">
        <rect x="-30" y="-9" width="30" height="18" class="s-koerper" />
        <rect x="0" y="-9" width="30" height="18" class="n-koerper" />
        <text x="-15" y="5" text-anchor="middle" class="buchstabe-s">S</text>
        <text x="15" y="5" text-anchor="middle" class="buchstabe-n">N</text>
      </g>

      <g class="legende">
        <g :transform="`translate(18 ${H - 30})`">
          <use :href="`#${id}-s`" />
          <use :href="`#${id}-n`" />
        </g>
        <text x="36" :y="H - 26" class="beschr">Ausgefüllte Hälfte = Nordpol</text>
        <text v-if="fertig" x="12" :y="H - 8" class="beschr">Stück: grau = Nordpol, gestrichelt = Südpol</text>
      </g>
    </svg>
    <div v-if="stellbar && stellbar.length" class="regler">
      <button v-if="st('streichen')" type="button" :disabled="laeuft" @click="streichen">
        Mit dem Nordpol streichen
      </button>
      <button v-if="st('schuetteln')" type="button" @click="schuetteln">Schütteln</button>
      <button v-if="st('teilen')" type="button" :disabled="!fertig || geteilt" @click="geteilt = true">
        In der Mitte durchbrechen
      </button>
    </div>
  </div>
</template>

<style scoped>
.elementar {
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
.grund {
  fill: var(--page-background);
}
.stueck {
  fill: var(--page-surface);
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
.n-kappe {
  fill: var(--page-text);
  fill-opacity: 0.25;
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.s-kappe {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.5;
  stroke-dasharray: 4 3;
}
.n-koerper {
  fill: var(--page-text);
  stroke: var(--page-text);
}
.s-koerper {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.buchstabe-n {
  fill: var(--page-background);
  font:
    700 13px system-ui,
    sans-serif;
}
.buchstabe-s {
  fill: var(--page-text);
  font:
    700 13px system-ui,
    sans-serif;
}
.pol-text {
  fill: var(--page-text);
  font:
    700 14px system-ui,
    sans-serif;
}
.beschr {
  fill: var(--page-muted);
  font:
    12.6px system-ui,
    sans-serif;
}
.regler {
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
button:disabled {
  opacity: 0.55;
  cursor: default;
}
</style>
