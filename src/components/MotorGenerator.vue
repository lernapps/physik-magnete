<script setup lang="ts">
// Die Leiterschleife im Magnetfeld: als Motor an einer Batterie, als Generator mit einem Zeigermessgerät. Blick
// entlang der Drehachse, Nordpol links, Südpol rechts. Der Motor und der Generator laufen in Echtzeit mit der Uhr
// (eine Sekunde im Bild ist eine Sekunde), bei „weniger Bewegung“ steht ein Standbild, das man mit dem Regler
// „Stellung“ durchstellt. Die Rechnung steht in MotorSim.ts.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { DT, drehmoment, generatorWinkel, schritt, spannung, start, stromSeiteA, umdrehungen } from "./MotorSim.ts";
import type { Umpoler, Zustand } from "./MotorSim.ts";
import Zeigerinstrument from "./Zeigerinstrument.vue";

type Stell = "start" | "umpoler" | "polung" | "drehzahl" | "stellung";

const props = defineProps<{
  /** Was das Bild zeigt, für Bildschirmleser. */
  name: string;
  art: "motor" | "generator";
  umpoler?: Umpoler;
  /** Was Lernende ändern dürfen. */
  stellbar?: Stell[];
  /** Drehzahl des Generators in Umdrehungen je Sekunde. */
  drehzahl?: number;
  /** Anfangsstellung der Schleife in Grad. */
  stellung?: number;
  /** Blendet die Kräfte auf die Schleife aus (Motor). */
  ohneKraefte?: boolean;
  /** Zeigt die Stromrichtung in den Seiten der Schleife als Punkt oder Kreuz. */
  zeigeStrom?: boolean;
  /** Blendet das Messgerät beim Generator aus. */
  ohneMessgeraet?: boolean;
}>();
const st = (k: Stell) => (props.stellbar ?? []).includes(k);

const umpoler = ref<Umpoler>(props.umpoler ?? "kommutator");
const polung = ref<1 | -1>(1);
const drehzahl = ref(props.drehzahl ?? 0.5);
const winkel = ref(props.stellung ?? 30);
const zustand = ref<Zustand>(start(props.stellung ?? 30));
const laeuft = ref(false);
const ruhig = ref(false);
let uhr: ReturnType<typeof setInterval> | undefined;
let zuletzt = 0;
// Generator: die Spannung der letzten 2 Sekunden, für die Kurve unter dem Messgerät
const verlauf = ref<{ t: number; u: number }[]>([]);
const jetztZeit = ref(0);
let rest = 0;

function tick(): void {
  const jetzt = performance.now();
  // die Zeit kommt von der Uhr, nicht vom Zählen der Bilder: eine Sekunde im Bild ist eine Sekunde
  const dt = Math.min(0.1, (jetzt - zuletzt) / 1000);
  zuletzt = jetzt;
  if (props.art === "generator") {
    winkel.value = generatorWinkel(dt, drehzahl.value, winkel.value) % 360;
    jetztZeit.value += dt;
    const t = jetztZeit.value;
    verlauf.value = [
      ...verlauf.value.filter((p) => t - p.t <= 2),
      { t, u: spannung(umpoler.value, winkel.value, drehzahl.value) },
    ];
    return;
  }
  rest += dt;
  let z = zustand.value;
  while (rest >= DT) {
    z = schritt(z, umpoler.value, polung.value);
    rest -= DT;
  }
  zustand.value = z;
  winkel.value = z.winkel;
}
function stoppen(): void {
  if (uhr !== undefined) clearInterval(uhr);
  uhr = undefined;
  laeuft.value = false;
  zustand.value = { ...zustand.value, tempo: 0 };
}
function los(): void {
  stoppen();
  if (ruhig.value) return;
  if (props.art === "motor") {
    // aus der senkrechten Stellung kommt der Motor nicht heraus: ein kleiner Anstoß
    const c = Math.cos((winkel.value * Math.PI) / 180);
    zustand.value = start(Math.abs(c) < 0.15 ? winkel.value + 20 : winkel.value);
    rest = 0;
  }
  laeuft.value = true;
  zuletzt = performance.now();
  uhr = setInterval(tick, 16);
}
function umschalten(): void {
  if (laeuft.value) stoppen();
  else los();
}
function stellen(e: Event): void {
  stoppen();
  winkel.value = Number((e.target as HTMLInputElement).value);
  zustand.value = { winkel: winkel.value, tempo: 0, t: 0 };
}
function neuBeiAenderung(): void {
  if (laeuft.value && props.art === "motor") los();
}
function umpolerWechseln(): void {
  umpoler.value = umpoler.value === "kommutator" ? "ringe" : "kommutator";
  neuBeiAenderung();
}
function polungWechseln(): void {
  polung.value = polung.value > 0 ? -1 : 1;
  neuBeiAenderung();
}
onMounted(() => {
  ruhig.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
onBeforeUnmount(stoppen);

// Bild: 330 mal 246
const W = 330;
const H = 246;
const CX = 165;
const CY = 100;
const A = 54;
const rad = computed(() => (winkel.value * Math.PI) / 180);
const seiteA = computed(() => ({ x: CX + A * Math.cos(rad.value), y: CY - A * Math.sin(rad.value) }));
const seiteB = computed(() => ({ x: CX - A * Math.cos(rad.value), y: CY + A * Math.sin(rad.value) }));
const cosw = computed(() => Math.cos(rad.value));
// Strom in Seite A: +1 = aus dem Bild (Punkt), −1 = in das Bild (Kreuz)
const stromA = computed<1 | -1>(() => {
  if (props.art === "motor") return stromSeiteA(umpoler.value, winkel.value, polung.value);
  return cosw.value >= 0 ? -1 : 1;
});
// Steht die Schleife still, ändert sich das Feld in ihr nicht: keine Spannung, auch wenn man sie von Hand stellt
const u = computed(() => (laeuft.value ? spannung(umpoler.value, winkel.value, drehzahl.value) : 0));
// Kurve: 2 s auf 280 Pixeln, ±6 V auf ±40 Pixeln; rechts ist „jetzt“
const kurvePfad = computed(() =>
  verlauf.value
    .map(
      (p, k) =>
        `${k === 0 ? "M" : "L"}${(38 + (2 - (jetztZeit.value - p.t)) * 140).toFixed(1)} ${(58 - (p.u * 40) / 6).toFixed(1)}`,
    )
    .join(""),
);
const kraftA = computed(() => (props.art === "motor" ? stromA.value : 0));
const moment = computed(() => drehmoment(umpoler.value, winkel.value, polung.value));
const bogenA = computed(() => {
  // Halbring des Kommutators, an Seite A: von θ − 90° bis θ + 90°
  const r = 15;
  const w0 = rad.value - Math.PI / 2;
  const w1 = rad.value + Math.PI / 2;
  const p = (w: number) => `${(CX + r * Math.cos(w)).toFixed(1)} ${(CY - r * Math.sin(w)).toFixed(1)}`;
  return `M${p(w0)}A${r} ${r} 0 0 0 ${p(w1)}`;
});
const bogenB = computed(() => {
  const r = 15;
  const w0 = rad.value + Math.PI / 2;
  const w1 = rad.value + (3 * Math.PI) / 2;
  const p = (w: number) => `${(CX + r * Math.cos(w)).toFixed(1)} ${(CY - r * Math.sin(w)).toFixed(1)}`;
  return `M${p(w0)}A${r} ${r} 0 0 0 ${p(w1)}`;
});
// Schleifringe: der äußere Ring hat rechts eine Lücke, durch die der rechte Bürstendraht zum inneren Ring greift
const ringAussen = `M${CX + 16 * Math.cos(0.4)} ${CY - 16 * Math.sin(0.4)}A16 16 0 1 0 ${CX + 16 * Math.cos(0.4)} ${CY + 16 * Math.sin(0.4)}`;
const beschreibung = computed(
  () =>
    `${props.name} ${props.art === "motor" ? "Motor an einer Batterie" : "Generator mit Messgerät"}, ${
      umpoler.value === "kommutator" ? "mit Kommutator" : "mit Schleifringen"
    }.`,
);
const kreuz = (x: number, y: number): string =>
  `M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`;
const pfeilKopf = (x: number, y: number, hoch: boolean): string =>
  `M${x - 5} ${y + (hoch ? 7 : -7)}L${x} ${y}L${x + 5} ${y + (hoch ? 7 : -7)}`;
const drehzahlText = computed(() => String(drehzahl.value).replace(".", ","));
const umdrehung = computed(() => umdrehungen(zustand.value));
</script>

<template>
  <div class="motor">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="beschreibung">
      <rect x="0" y="0" :width="W" :height="H" class="grund" />

      <!-- Pole und Feld -->
      <rect x="8" y="50" width="50" height="100" class="n-koerper" />
      <text x="33" y="108" text-anchor="middle" class="buchstabe-n">N</text>
      <rect x="272" y="50" width="50" height="100" class="s-koerper" />
      <text x="297" y="108" text-anchor="middle" class="buchstabe-s">S</text>
      <path d="M62 75H92M62 100H92M62 125H92M238 75H268M238 100H268M238 125H268" class="feld" />
      <path
        d="M86 70L94 75L86 80M86 95L94 100L86 105M86 120L94 125L86 130M262 70L270 75L262 80M262 95L270 100L262 105M262 120L270 125L262 130"
        class="feld"
      />
      <text :x="CX" y="13" text-anchor="middle" class="beschr">Magnetfeld: vom Nordpol zum Südpol</text>

      <!-- Drähte zum Verbraucher -->
      <path
        :d="`M${CX - 21} ${CY}H${CX - 82}V212H${CX - 36}M${CX + 21} ${CY}H${CX + 82}V212H${CX + 36}`"
        class="draht"
      />
      <template v-if="art === 'motor'">
        <rect :x="CX - 36" y="198" width="72" height="28" class="batterie" />
        <text :x="CX - 22" y="218" text-anchor="middle" class="vz">{{ polung > 0 ? "+" : "−" }}</text>
        <text :x="CX + 22" y="218" text-anchor="middle" class="vz">{{ polung > 0 ? "−" : "+" }}</text>
        <text :x="CX" y="240" text-anchor="middle" class="beschr">Batterie</text>
      </template>
      <template v-else>
        <rect :x="CX - 36" y="198" width="72" height="28" class="batterie" />
        <text :x="CX" y="217" text-anchor="middle" class="vz">V</text>
        <text :x="CX" y="240" text-anchor="middle" class="beschr">zum Messgerät</text>
      </template>

      <!-- die Schleife -->
      <line :x1="seiteA.x" :y1="seiteA.y" :x2="seiteB.x" :y2="seiteB.y" class="schleife" />
      <!-- Kommutator oder Schleifringe -->
      <g v-if="umpoler === 'kommutator'">
        <circle :cx="CX" :cy="CY" r="15" class="ring-blass" />
        <path :d="bogenA" class="halb-a" />
        <path :d="bogenB" class="halb-b" />
        <rect :x="CX - 23" :y="CY - 4" width="8" height="8" class="buerste" />
        <rect :x="CX + 15" :y="CY - 4" width="8" height="8" class="buerste" />
      </g>
      <g v-else>
        <circle :cx="CX" :cy="CY" r="8" class="halb-a" />
        <path :d="ringAussen" class="halb-b-voll" />
        <rect :x="CX - 24" :y="CY - 4" width="8" height="8" class="buerste" />
        <rect :x="CX + 8" :y="CY - 4" width="14" height="8" class="buerste" />
      </g>
      <circle :cx="CX" :cy="CY" r="3" class="nabe" />

      <!-- Seiten der Schleife mit Strom -->
      <g v-for="(s, k) in [seiteA, seiteB]" :key="k">
        <circle :cx="s.x" :cy="s.y" r="10" class="seite" />
        <template v-if="zeigeStrom === true">
          <circle v-if="(k === 0 ? stromA : -stromA) > 0" :cx="s.x" :cy="s.y" r="3" class="punkt" />
          <path v-else :d="kreuz(s.x, s.y)" class="kreuz" />
        </template>
      </g>
      <text :x="seiteA.x - 19" :y="seiteA.y + 4" text-anchor="middle" class="beschr">A</text>
      <text :x="seiteB.x - 19" :y="seiteB.y + 4" text-anchor="middle" class="beschr">B</text>

      <!-- Kräfte -->
      <g v-if="art === 'motor' && ohneKraefte !== true">
        <template v-for="(s, k) in [seiteA, seiteB]" :key="k">
          <g v-if="kraftA !== 0">
            <path :d="`M${s.x + 17} ${s.y}V${s.y + ((k === 0 ? kraftA : -kraftA) > 0 ? -30 : 30)}`" class="kraft" />
            <path
              :d="
                pfeilKopf(
                  s.x + 17,
                  s.y + ((k === 0 ? kraftA : -kraftA) > 0 ? -30 : 30),
                  (k === 0 ? kraftA : -kraftA) > 0,
                )
              "
              class="kraft"
            />
            <text :x="s.x + 27" :y="s.y + ((k === 0 ? kraftA : -kraftA) > 0 ? -14 : 22)" class="beschr">F</text>
          </g>
        </template>
      </g>
    </svg>

    <div v-if="art === 'generator' && ohneMessgeraet !== true" class="messung">
      <Zeigerinstrument name="Voltmeter" :wert="u" :bereich="6" einheit="V" :teilung="1" :zahlen="3" null-mitte />
      <svg viewBox="0 0 330 124" role="img" aria-label="Kurve der Spannung in den letzten 2 Sekunden.">
        <rect x="0" y="0" width="330" height="124" class="grund" />
        <text x="44" y="14" class="beschr">Spannung in V</text>
        <path d="M38 58H324M38 16V100" class="achse" />
        <text x="32" y="22" text-anchor="end" class="beschr">6</text>
        <text x="32" y="62" text-anchor="end" class="beschr">0</text>
        <text x="32" y="102" text-anchor="end" class="beschr">−6</text>
        <text x="38" y="116" text-anchor="middle" class="beschr">−2</text>
        <text x="178" y="116" text-anchor="middle" class="beschr">−1</text>
        <text x="318" y="116" text-anchor="middle" class="beschr">0</text>
        <text x="248" y="116" text-anchor="middle" class="beschr">Zeit in s</text>
        <path :d="kurvePfad" class="verlauf" />
      </svg>
      <p class="zeile" aria-live="off">Drehzahl: {{ drehzahlText }} Umdrehungen je Sekunde.</p>
    </div>
    <p v-else-if="art === 'motor' && ohneKraefte !== true" class="zeile" aria-live="polite">
      {{
        Math.abs(moment) < 0.05
          ? "Schleife senkrecht zum Feld: kein Drehmoment."
          : moment > 0
            ? "Das Drehmoment dreht gegen den Uhrzeigersinn."
            : "Das Drehmoment dreht im Uhrzeigersinn."
      }}
      <template v-if="laeuft || zustand.t > 0">
        Drehzahl: {{ Math.abs(umdrehung).toFixed(1).replace(".", ",") }} Umdrehungen je Sekunde.</template
      >
    </p>

    <div class="regler">
      <button v-if="st('start') && !ruhig" type="button" @click="umschalten">
        {{ laeuft ? "Anhalten" : art === "motor" ? "Motor starten" : "Kurbel drehen" }}
      </button>
      <button v-if="st('umpoler')" type="button" @click="umpolerWechseln">
        {{ umpoler === "kommutator" ? "Schleifringe statt Kommutator" : "Kommutator statt Schleifringe" }}
      </button>
      <button v-if="st('polung') && art === 'motor'" type="button" @click="polungWechseln">Batterie umpolen</button>
      <label v-if="st('drehzahl') && art === 'generator'" class="schieber">
        <span>Drehzahl: {{ drehzahlText }} Umdrehungen je Sekunde</span>
        <input
          type="range"
          min="0.25"
          max="1.5"
          step="0.25"
          :value="drehzahl"
          @input="drehzahl = Number(($event.target as HTMLInputElement).value)"
        />
      </label>
      <label v-if="st('stellung')" class="schieber">
        <span>Stellung der Schleife: {{ Math.round(((winkel % 360) + 360) % 360) }} Grad</span>
        <input
          type="range"
          min="0"
          max="360"
          step="5"
          :value="Math.round(((winkel % 360) + 360) % 360)"
          @input="stellen"
        />
      </label>
    </div>
  </div>
</template>

<style scoped>
.verlauf {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2;
}
.achse {
  stroke: var(--page-muted);
  stroke-width: 1;
}

.motor {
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
}
.grund {
  fill: var(--page-background);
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
    700 18px system-ui,
    sans-serif;
}
.buchstabe-s {
  fill: var(--page-text);
  font:
    700 18px system-ui,
    sans-serif;
}
.feld {
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 1.4;
}
.beschr {
  fill: var(--page-muted);
  font:
    12.6px system-ui,
    sans-serif;
}
.draht {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.6;
}
.batterie {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
}
.vz {
  fill: var(--page-text);
  font:
    700 17px system-ui,
    sans-serif;
}
.schleife {
  stroke: var(--page-text);
  stroke-width: 3.5;
  stroke-linecap: round;
}
.seite {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
}
.punkt {
  fill: var(--page-text);
}
.kreuz {
  stroke: var(--page-text);
  stroke-width: 2.2;
}
.kraft {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.ring-blass {
  fill: var(--page-surface);
  stroke: var(--page-muted);
  stroke-width: 1;
}
.halb-a {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 5;
}
.halb-b {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 5;
  stroke-dasharray: 3 3;
}
.halb-b-voll {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 4;
  stroke-dasharray: 3 3;
}
.buerste {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.6;
}
.nabe {
  fill: var(--page-text);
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
  align-items: end;
}
.schieber {
  display: grid;
  gap: 0.25rem;
  min-width: 12rem;
}
.schieber input {
  min-height: 2.75rem;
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
</style>
