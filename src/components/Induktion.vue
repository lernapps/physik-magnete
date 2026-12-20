<script setup lang="ts">
// Die Induktion: ein Stabmagnet wird durch eine Spule geschoben, ein Zeigermessgerät zeigt die Spannung in Echtzeit.
// Man zieht den Magneten mit Maus oder Finger (oder mit den Pfeiltasten) oder lässt ihn mit einer Taste in 1,5 oder 4
// Sekunden hindurchfahren. Der Zeiger schlägt nach rechts aus, wenn der Nordpol voran in die Spule fährt. Der dünne
// gestrichelte Zeiger hält den größten Ausschlag fest. Die Rechnung steht in Magnet.ts und Induktion.ts.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { SKALA, WEG, beimHineinfahren, momentan, ort } from "./Induktion.ts";
import Zeigerinstrument from "./Zeigerinstrument.vue";

type Stell = "tempo" | "ruhe" | "windungen" | "staerke" | "umdrehen";

const props = defineProps<{
  /** Was das Bild zeigt, für Bildschirmleser. */
  name: string;
  windungen?: 300 | 600 | 1200;
  /** Stärke des Magneten: 1 oder 2. */
  staerke?: 1 | 2;
  /** Der Magnet liegt verkehrt herum (Südpol rechts). */
  umgedreht?: boolean;
  /** Was Lernende ändern dürfen. */
  stellbar?: Stell[];
  /** Zählt hoch, wenn ein langsamer Durchgang von links nach rechts abgespielt werden soll. */
  abspielen?: number;
  /** Blendet die Knöpfe zum Abspielen aus: Aufgaben spielen selbst ab. */
  ohneKnopf?: boolean;
}>();
const st = (k: Stell) => (props.stellbar ?? []).includes(k);

const n = ref<number>(props.windungen ?? 600);
const staerke = ref<number>(props.staerke ?? 1);
const umgedreht = ref(props.umgedreht === true);
const d = ref(-WEG);
const u = ref(0);
const schlepp = ref<number | undefined>(undefined);
const ruhig = ref(false);
const zieht = ref(false);
let lauf: { d0: number; d1: number; dauer: number; start: number } | undefined;
let uhr: ReturnType<typeof setInterval> | undefined;
let zuletzt = 0;
let letzterOrt = d.value;
let still = 0;

const faktor = computed(() => (umgedreht.value ? -1 : 1));

function tick(): void {
  const jetzt = performance.now();
  const dt = Math.max(0.001, Math.min(0.1, (jetzt - zuletzt) / 1000));
  zuletzt = jetzt;
  if (lauf !== undefined) {
    d.value = ort(lauf.d0, lauf.d1, lauf.dauer, jetzt - lauf.start);
    if (jetzt - lauf.start >= lauf.dauer * 1000) lauf = undefined;
  }
  // die Spannung kommt aus der Bewegung dieses Zeitschritts: ruht der Magnet, ist sie null
  const roh = faktor.value * momentan(n.value, staerke.value, letzterOrt, d.value, dt);
  letzterOrt = d.value;
  // ein Zeigermessgerät folgt mit einer kurzen Trägheit von etwa 50 Millisekunden
  u.value += (roh - u.value) * (1 - Math.exp(-dt / 0.05));
  if (schlepp.value === undefined || Math.abs(u.value) > Math.abs(schlepp.value)) schlepp.value = u.value;
  still = Math.abs(roh) < 0.001 && Math.abs(u.value) < 0.01 && lauf === undefined && !zieht.value ? still + dt : 0;
  if (still > 0.3) stoppen();
}
function anlassen(): void {
  if (uhr !== undefined) return;
  zuletzt = performance.now();
  letzterOrt = d.value;
  uhr = setInterval(tick, 16);
}
function stoppen(): void {
  if (uhr !== undefined) clearInterval(uhr);
  uhr = undefined;
  u.value = 0;
  still = 0;
}
function durchgang(dauer: number, nach?: number): void {
  const ziel = nach ?? (d.value > 0 ? -WEG : WEG);
  schlepp.value = undefined;
  if (ruhig.value) {
    // Standbild: der Magnet steht am Ziel, der Schleppzeiger zeigt den größten Ausschlag des Durchgangs
    const a = beimHineinfahren({ windungen: n.value, staerke: staerke.value, dauer, voran: "Nordpol" });
    const nordVoran = ziel > d.value !== umgedreht.value;
    d.value = ziel;
    schlepp.value = nordVoran ? a.rechts : -a.rechts;
    return;
  }
  lauf = { d0: d.value, d1: ziel, dauer, start: performance.now() };
  anlassen();
}
function aufPunkt(e: PointerEvent): void {
  if (!zieht.value) return;
  const svg = (e.currentTarget as SVGElement).closest("svg") as SVGSVGElement;
  const r = svg.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * W;
  lauf = undefined;
  d.value = Math.max(-WEG - 2, Math.min(WEG + 2, (x - CX) / E));
  anlassen();
}
function taste(e: KeyboardEvent): void {
  const s = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (s === 0) return;
  e.preventDefault();
  lauf = undefined;
  d.value = Math.max(-WEG - 2, Math.min(WEG + 2, d.value + s));
  anlassen();
}
function neuStart(): void {
  stoppen();
  lauf = undefined;
  d.value = -WEG;
  schlepp.value = undefined;
}
onMounted(() => {
  ruhig.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
onBeforeUnmount(stoppen);

// Bild: 330 mal 150, 11 Pixel je cm
const W = 330;
const H = 140;
const CX = 165;
const CY = 70;
const E = 11;
const mx = computed(() => CX + d.value * E);
const ringe = Array.from({ length: 8 }, (_, k) => CX - 20 + k * (40 / 7));
const tempoText = computed(() =>
  lauf === undefined
    ? "Der Magnet ruht oder du führst ihn selbst."
    : `Tempo des Magneten: ${Math.round(Math.abs(lauf.d1 - lauf.d0) / lauf.dauer)} cm je Sekunde.`,
);
const beschreibung = computed(
  () =>
    `${props.name} Spule mit ${n.value} Windungen, ${staerke.value === 2 ? "starker" : "schwacher"} Magnet, ${umgedreht.value ? "Südpol" : "Nordpol"} rechts.`,
);
const ZEIT = { langsam: 4, schnell: 1.5 };
const nordRechts = computed(() => !umgedreht.value);
</script>

<template>
  <div class="induktion">
    <svg
      :viewBox="`0 0 ${W} ${H}`"
      role="img"
      :aria-label="beschreibung"
      @pointermove="aufPunkt"
      @pointerup="zieht = false"
      @pointerleave="zieht = false"
    >
      <rect x="0" y="0" :width="W" :height="H" class="grund" />
      <!-- Skala der Orte -->
      <path :d="`M${CX - WEG * E} 128H${CX + WEG * E}`" class="achse" />
      <path v-for="k in 5" :key="k" :d="`M${CX + (k - 3) * 6 * E} 124V132`" class="achse" />
      <text :x="CX" y="127" text-anchor="middle" class="beschr" dy="-6">Mitte der Spule</text>
      <!-- Spule: hinten, Magnet, vorn -->
      <g v-for="(x, k) in ringe" :key="`r${k}`">
        <path :d="`M${x} ${CY - 26}A4 26 0 0 0 ${x} ${CY + 26}`" class="rueck" />
      </g>
      <g
        :transform="`translate(${mx} ${CY})`"
        class="magnet"
        tabindex="0"
        role="img"
        aria-label="Stabmagnet. Mit Maus oder Finger ziehen, oder mit den Pfeiltasten verschieben."
        @pointerdown.prevent="zieht = true"
        @keydown="taste"
      >
        <rect x="-33" y="-9" width="66" height="18" :class="nordRechts ? 's-koerper' : 'n-koerper'" />
        <rect x="0" y="-9" width="33" height="18" :class="nordRechts ? 'n-koerper' : 's-koerper'" />
        <rect x="-33" y="-9" width="66" height="18" class="umriss" />
        <text x="-16" y="5" text-anchor="middle" :class="nordRechts ? 'buchstabe-s' : 'buchstabe-n'">
          {{ nordRechts ? "S" : "N" }}
        </text>
        <text x="16" y="5" text-anchor="middle" :class="nordRechts ? 'buchstabe-n' : 'buchstabe-s'">
          {{ nordRechts ? "N" : "S" }}
        </text>
      </g>
      <g v-for="(x, k) in ringe" :key="`v${k}`">
        <path :d="`M${x} ${CY - 26}A4 26 0 0 1 ${x} ${CY + 26}`" class="vorn" />
      </g>
      <text :x="CX" y="22" text-anchor="middle" class="beschr">
        Spule mit {{ n }} Windungen · {{ staerke === 2 ? "starker" : "schwacher" }} Magnet
      </text>
      <text :x="CX" y="38" text-anchor="middle" class="beschr">Zeiger rechts: Nordpol fährt voran hinein</text>
    </svg>

    <div class="messung">
      <Zeigerinstrument
        name="Voltmeter"
        :wert="u"
        :bereich="SKALA"
        einheit="V"
        :teilung="1"
        :zahlen="3"
        null-mitte
        v-bind="schlepp === undefined ? {} : { schlepp }"
      />
      <p class="zeile" aria-live="off">{{ tempoText }}</p>
    </div>

    <div v-if="ohneKnopf !== true" class="regler">
      <button v-if="st('tempo')" type="button" @click="durchgang(ZEIT.langsam)">Langsam hindurchführen (4 s)</button>
      <button v-if="st('tempo')" type="button" @click="durchgang(ZEIT.schnell)">Schnell hindurchführen (1,5 s)</button>
      <button v-if="st('ruhe')" type="button" @click="durchgang(2, 0)">In die Spule schieben und anhalten</button>
      <button v-if="st('tempo') || st('ruhe')" type="button" @click="neuStart">Zurück an den Anfang</button>
      <div v-if="st('windungen')" class="gruppe" role="group" aria-label="Windungen">
        <button v-for="w in [300, 600, 1200]" :key="w" type="button" :aria-pressed="n === w" @click="n = w">
          {{ w }} Windungen
        </button>
      </div>
      <div v-if="st('staerke')" class="gruppe" role="group" aria-label="Stärke des Magneten">
        <button type="button" :aria-pressed="staerke === 1" @click="staerke = 1">schwacher Magnet</button>
        <button type="button" :aria-pressed="staerke === 2" @click="staerke = 2">starker Magnet</button>
      </div>
      <button v-if="st('umdrehen')" type="button" @click="umgedreht = !umgedreht">Magnet umdrehen</button>
    </div>
  </div>
</template>

<style scoped>
.induktion {
  display: grid;
  gap: 0.6rem;
  max-width: 28rem;
}
svg {
  width: 100%;
  height: auto;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  display: block;
  touch-action: none;
}
.grund {
  fill: var(--page-background);
}
.achse {
  stroke: var(--page-muted);
  stroke-width: 1.2;
  fill: none;
}
.beschr {
  fill: var(--page-muted);
  font:
    12.6px system-ui,
    sans-serif;
}
.rueck {
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 1.2;
}
.vorn {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2.2;
}
.magnet {
  cursor: grab;
}
.magnet:focus {
  outline: none;
}
.magnet:focus-visible .umriss {
  stroke-width: 3.5;
}
.n-koerper {
  fill: var(--page-text);
}
.s-koerper {
  fill: var(--page-background);
}
.umriss {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.8;
}
.buchstabe-n {
  fill: var(--page-background);
  font:
    700 14px system-ui,
    sans-serif;
}
.buchstabe-s {
  fill: var(--page-text);
  font:
    700 14px system-ui,
    sans-serif;
}
.messung {
  display: grid;
  justify-items: start;
  gap: 0.25rem;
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
