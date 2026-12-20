<script setup lang="ts">
// Ein Zeigermessgerät mit Skala, ohne Digitalanzeige. Die Mitte der Skala kann die Null sein (der Zeiger schlägt nach
// beiden Seiten aus) oder die Skala beginnt links bei Null. Ein dünner gestrichelter Zeiger kann den größten Ausschlag
// festhalten (Schleppzeiger). Das Gerät zeigt nur an, was ihm der Aufruf gibt; die Rechnung steht anderswo.
import { computed } from "vue";

const props = defineProps<{
  /** Was das Gerät misst, für Bildschirmleser, zum Beispiel „Voltmeter“. */
  name: string;
  /** Der Wert, auf den der Zeiger zeigt. */
  wert: number;
  /** Der größte Wert der Skala: bei Nullmitte von −bereich bis +bereich, sonst von 0 bis bereich. */
  bereich: number;
  einheit: string;
  /** Abstand der Striche und der Zahlen. */
  teilung: number;
  zahlen: number;
  /** Die Null liegt in der Mitte der Skala. */
  nullMitte?: boolean;
  /** Der größte Ausschlag, den der Schleppzeiger zeigt; ohne Wert kein Schleppzeiger. */
  schlepp?: number;
}>();

const W = 170;
const H = 114;
const PX = W / 2;
const PY = 92;
const R = 80;
const SPREIZ = 52;

const unten = computed(() => (props.nullMitte === true ? -props.bereich : 0));
const winkel = (v: number): number => {
  const t = (Math.max(unten.value, Math.min(props.bereich, v)) - unten.value) / (props.bereich - unten.value);
  return -SPREIZ + 2 * SPREIZ * t;
};
const punkt = (grad: number, r: number): { x: number; y: number } => {
  const w = (grad * Math.PI) / 180;
  return { x: PX + r * Math.sin(w), y: PY - r * Math.cos(w) };
};
const striche = computed(() => {
  const liste: { d: string; zahl?: string; zx: number; zy: number }[] = [];
  const von = unten.value;
  const n = Math.round((props.bereich - von) / props.teilung);
  for (let k = 0; k <= n; k++) {
    const v = Math.round((von + k * props.teilung) * 1e6) / 1e6;
    const lang = Math.abs(v / props.zahlen - Math.round(v / props.zahlen)) < 1e-6;
    const a = punkt(winkel(v), R);
    const b = punkt(winkel(v), R - (lang ? 12 : 7));
    const z = punkt(winkel(v), R - 26);
    liste.push({
      d: `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
      zx: z.x,
      zy: z.y + 4,
      ...(lang ? { zahl: String(v).replace(".", ",").replace("-", "−") } : {}),
    });
  }
  return liste;
});
const bogen = computed(() => {
  const a = punkt(-SPREIZ, R);
  const b = punkt(SPREIZ, R);
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}A${R} ${R} 0 0 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
});
const zeiger = computed(() => punkt(winkel(props.wert), R - 34));
const zeigerSpitze = computed(() => punkt(winkel(props.wert), R - 4));
const schleppZeiger = computed(() => (props.schlepp === undefined ? undefined : punkt(winkel(props.schlepp), R - 4)));
const beschreibung = computed(
  () =>
    `${props.name}: Zeigerinstrument mit Skala von ${props.nullMitte === true ? "−" : ""}${props.bereich} ${props.einheit}.`,
);
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="beschreibung" class="zeigerinstrument">
    <rect x="1" y="1" :width="W - 2" :height="H - 2" rx="8" class="rahmen" />
    <path :d="bogen" class="bogen" />
    <g v-for="(s, k) in striche" :key="k">
      <path :d="s.d" class="strich" />
      <text v-if="s.zahl" :x="s.zx" :y="s.zy" text-anchor="middle" class="zahl">{{ s.zahl }}</text>
    </g>
    <text :x="PX" :y="H - 4" text-anchor="middle" class="einheit">{{ einheit }}</text>
    <line v-if="schleppZeiger" :x1="PX" :y1="PY" :x2="schleppZeiger.x" :y2="schleppZeiger.y" class="schlepp" />
    <line :x1="zeiger.x" :y1="zeiger.y" :x2="zeigerSpitze.x" :y2="zeigerSpitze.y" class="zeiger-spitze" />
    <line :x1="PX" :y1="PY" :x2="zeiger.x" :y2="zeiger.y" class="zeiger" />
    <circle :cx="PX" :cy="PY" r="5" class="nabe" />
  </svg>
</template>

<style scoped>
.zeigerinstrument {
  width: 100%;
  min-width: 10rem;
  max-width: 14rem;
  height: auto;
  display: block;
}
.rahmen {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.bogen {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.4;
}
.strich {
  stroke: var(--page-text);
  stroke-width: 1.4;
}
.zahl {
  fill: var(--page-text);
  font:
    12px system-ui,
    sans-serif;
}
.einheit {
  fill: var(--page-text);
  font:
    700 13px system-ui,
    sans-serif;
}
.zeiger {
  stroke: var(--page-text);
  stroke-width: 2.6;
  stroke-linecap: round;
}
.zeiger-spitze {
  stroke: var(--page-text);
  stroke-width: 1.3;
}
.schlepp {
  stroke: var(--page-muted);
  stroke-width: 1.4;
  stroke-dasharray: 3 3;
}
.nabe {
  fill: var(--page-text);
}
</style>
