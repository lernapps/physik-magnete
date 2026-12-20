<script setup lang="ts">
// Der Transformator: zwei Spulen auf einem Eisenring. Man wählt die Windungen und die Spannung an der Primärspule und
// liest die Spannung an der Sekundärspule an einem Zeigermessgerät ab, dessen Messbereich man einstellt. Bei
// Gleichspannung gibt es nur beim Einschalten einen kurzen Zeigerausschlag (Echtzeit). Die Rechnung steht in Trafo.ts.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  BEREICHE,
  SPANNUNGEN,
  STOSS_ENDE,
  WINDUNGEN_1,
  WINDUNGEN_2,
  bereichFuer,
  sekundaer,
  sekundaerBei,
  skala,
} from "./Trafo.ts";
import type { Art } from "./Trafo.ts";
import Zeigerinstrument from "./Zeigerinstrument.vue";

type Stell = "n1" | "n2" | "u1" | "art" | "messbereich";

const props = defineProps<{
  /** Was das Bild zeigt, für Bildschirmleser. */
  name: string;
  windungen1?: 100 | 200 | 400;
  windungen2?: 100 | 200 | 400 | 800;
  /** Spannung an der Primärspule in V. */
  spannung?: 6 | 12 | 24;
  /** Wechselspannung oder Gleichspannung (Batterie). */
  art?: Art;
  /** Messbereich des Voltmeters an der Sekundärspule in V; ohne Wert: der passende. */
  messbereich?: 6 | 12 | 24 | 48 | 96;
  stellbar?: Stell[];
}>();
const st = (k: Stell) => (props.stellbar ?? []).includes(k);

const n1 = ref<number>(props.windungen1 ?? 200);
const n2 = ref<number>(props.windungen2 ?? 400);
const u1 = ref<number>(props.spannung ?? 12);
const art = ref<Art>(props.art ?? "wechsel");
const bereich = ref<number>(props.messbereich ?? 24);
const t = ref(Infinity);
const ruhig = ref(false);
let uhr: ReturnType<typeof setInterval> | undefined;

function einschalten(): void {
  if (uhr !== undefined) clearInterval(uhr);
  uhr = undefined;
  if (art.value === "wechsel" || ruhig.value) {
    t.value = Infinity;
    return;
  }
  // die Zeit kommt von der Uhr: der Stoß dauert in Wirklichkeit so lang, wie die Rechnung sagt
  const start = performance.now();
  t.value = 0;
  uhr = setInterval(() => {
    t.value = (performance.now() - start) / 1000;
    if (t.value > STOSS_ENDE && uhr !== undefined) {
      clearInterval(uhr);
      uhr = undefined;
    }
  }, 16);
}
function wechsle(was: "n1" | "n2" | "u1" | "art", wert: number | Art): void {
  if (was === "n1") n1.value = wert as number;
  else if (was === "n2") n2.value = wert as number;
  else if (was === "u1") u1.value = wert as number;
  else art.value = wert as Art;
  einschalten();
}
onMounted(() => {
  ruhig.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
onBeforeUnmount(() => {
  if (uhr !== undefined) clearInterval(uhr);
});

const u2 = computed(() =>
  sekundaerBei(art.value, u1.value, n1.value, n2.value, t.value === Infinity ? Infinity : t.value),
);
const u2Wert = computed(() =>
  art.value === "wechsel" ? sekundaer(u1.value, n1.value, n2.value) : t.value === Infinity ? 0 : u2.value,
);
const anschlag = computed(() => u2Wert.value > bereich.value + 1e-9);
const sk = computed(() => skala(bereich.value));
const spitzeGleich = computed(() =>
  art.value === "gleich" && ruhig.value ? sekundaer(u1.value, n1.value, n2.value) : undefined,
);
const passend = computed(() => bereichFuer(sekundaer(u1.value, n1.value, n2.value)));

// Bild: 330 mal 190. Der Eisenring in der Mitte, links die Primärspule, rechts die Sekundärspule
const W = 330;
const H = 176;
const ringe1 = computed(() => Math.max(3, Math.min(8, Math.round(n1.value / 50))));
const ringe2 = computed(() => Math.max(3, Math.min(8, Math.round(n2.value / 50))));
const reihe = (x0: number, k: number) => Array.from({ length: k }, (_, i) => x0 + i * 7);
const beschreibung = computed(
  () =>
    `${props.name} Primärspule mit ${n1.value} Windungen an ${art.value === "wechsel" ? "Wechselspannung" : "einer Batterie (Gleichspannung)"} von ${u1.value} V, Sekundärspule mit ${n2.value} Windungen.`,
);
</script>

<template>
  <div class="trafo">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="beschreibung">
      <rect x="0" y="0" :width="W" :height="H" class="grund" />
      <!-- Eisenring -->
      <rect x="85" y="34" width="160" height="104" rx="6" class="eisen" />
      <rect x="117" y="62" width="96" height="48" rx="3" class="loch" />
      <text x="165" y="90" text-anchor="middle" class="beschr">Eisenkern</text>
      <!-- Spulen auf den Schenkeln -->
      <g v-for="(x, k) in reihe(85 - (ringe1 * 7) / 2 + 16, ringe1)" :key="`a${k}`">
        <path :d="`M${x - 18} 46A5 20 0 0 1 ${x - 18} 126`" class="windung" />
      </g>
      <g v-for="(x, k) in reihe(245 - (ringe2 * 7) / 2 + 16, ringe2)" :key="`b${k}`">
        <path :d="`M${x - 18} 46A5 20 0 0 1 ${x - 18} 126`" class="windung" />
      </g>
      <text x="85" y="26" text-anchor="middle" class="werte">Primär: {{ n1 }} Windungen</text>
      <text x="245" y="26" text-anchor="middle" class="werte">Sekundär: {{ n2 }} Windungen</text>
      <!-- Quelle -->
      <path d="M62 56H34V120H62" class="draht" />
      <circle v-if="art === 'wechsel'" cx="34" cy="88" r="14" class="quelle" />
      <path v-if="art === 'wechsel'" d="M26 88C29 80 33 80 34 88C35 96 39 96 42 88" class="welle" />
      <g v-else>
        <rect x="22" y="76" width="24" height="24" class="quelle" />
        <text x="29" y="93" text-anchor="middle" class="vz">+</text>
        <text x="40" y="93" text-anchor="middle" class="vz">−</text>
      </g>
      <text x="34" y="144" text-anchor="middle" class="werte">{{ art === "wechsel" ? "Wechsel-" : "Gleich-" }}</text>
      <text x="34" y="158" text-anchor="middle" class="werte">spannung</text>
      <!-- Messgerät an der Sekundärspule -->
      <path d="M268 56H296V120H268" class="draht" />
      <circle cx="296" cy="88" r="14" class="quelle" />
      <text x="296" y="93" text-anchor="middle" class="vz">V</text>
      <text x="296" y="144" text-anchor="middle" class="werte">Voltmeter</text>
    </svg>

    <div class="geraete">
      <div class="geraet">
        <Zeigerinstrument
          name="Voltmeter an der Primärspule"
          :wert="u1"
          :bereich="24"
          einheit="V"
          :teilung="2"
          :zahlen="8"
        />
        <p class="zeile">Primär U₁ ({{ art === "wechsel" ? "Wechselspannung" : "Gleichspannung" }})</p>
      </div>
      <div class="geraet">
        <Zeigerinstrument
          name="Voltmeter an der Sekundärspule"
          :wert="Math.min(u2Wert, bereich)"
          :bereich="bereich"
          einheit="V"
          :teilung="sk.teilung"
          :zahlen="sk.zahlen"
          v-bind="spitzeGleich === undefined ? {} : { schlepp: Math.min(spitzeGleich, bereich) }"
        />
        <p class="zeile">Sekundär U₂, Messbereich {{ bereich }} V</p>
      </div>
    </div>
    <p v-if="anschlag" class="zeile" role="status">Der Zeiger steht am Anschlag: Der Messbereich ist zu klein.</p>
    <p v-else-if="st('messbereich') && bereich > 2 * passend" class="zeile" role="status">
      Der Zeiger schlägt nur wenig aus: Ein kleinerer Messbereich zeigt genauer.
    </p>

    <div v-if="stellbar && stellbar.length" class="regler">
      <div v-if="st('n1')" class="gruppe" role="group" aria-label="Windungen der Primärspule">
        <button v-for="w in WINDUNGEN_1" :key="w" type="button" :aria-pressed="n1 === w" @click="wechsle('n1', w)">
          Primär {{ w }}
        </button>
      </div>
      <div v-if="st('n2')" class="gruppe" role="group" aria-label="Windungen der Sekundärspule">
        <button v-for="w in WINDUNGEN_2" :key="w" type="button" :aria-pressed="n2 === w" @click="wechsle('n2', w)">
          Sekundär {{ w }}
        </button>
      </div>
      <div v-if="st('u1')" class="gruppe" role="group" aria-label="Spannung an der Primärspule">
        <button v-for="s in SPANNUNGEN" :key="s" type="button" :aria-pressed="u1 === s" @click="wechsle('u1', s)">
          U₁ = {{ s }} V
        </button>
      </div>
      <div v-if="st('art')" class="gruppe" role="group" aria-label="Art der Spannung">
        <button type="button" :aria-pressed="art === 'wechsel'" @click="wechsle('art', 'wechsel')">
          Wechselspannung
        </button>
        <button type="button" :aria-pressed="art === 'gleich'" @click="wechsle('art', 'gleich')">
          Gleichspannung (Batterie)
        </button>
      </div>
      <div v-if="st('messbereich')" class="gruppe" role="group" aria-label="Messbereich des Voltmeters">
        <button v-for="b in BEREICHE" :key="b" type="button" :aria-pressed="bereich === b" @click="bereich = b">
          Bereich {{ b }} V
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trafo {
  display: grid;
  gap: 0.6rem;
  max-width: 30rem;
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
.eisen {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
}
.loch {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 1.5;
  stroke-dasharray: 4 3;
}
.windung {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2.4;
}
.draht {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.8;
}
.quelle {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
}
.welle {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.8;
}
.vz {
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
.werte {
  fill: var(--page-text);
  font:
    12px system-ui,
    sans-serif;
}
.geraete {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 0.75rem;
}
.geraet {
  display: grid;
  gap: 0.25rem;
  justify-items: start;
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
