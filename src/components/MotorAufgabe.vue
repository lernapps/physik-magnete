<script setup lang="ts">
// Aufgaben zum Motor und zum Generator. Die Logik steht in MotorAufgabe.ts. Die Komponente zeigt die Zeichnung und die
// Optionen und sendet die gewählte Option mit `answer`; „Prüfen“ und die Rückmeldung kommen vom Explainer. Nach einer
// richtigen Antwort zeigt die Zeichnung, was verdeckt war (die Kraft, die Dauer einer Umdrehung).
import { computed, ref, useId } from "vue";
import { angaben, check, generate, kurvenWert } from "./MotorAufgabe.ts";

const props = defineProps<{
  /** kraft: Kraft auf einen Leiter im Feld; kurve: Dauer einer Umdrehung aus der Spannungskurve. */
  art: "kraft" | "kurve";
  /** Die Frage über der Zeichnung. Die Angaben stehen in der Zeichnung, nicht hier. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [string | undefined] }>();

const task = computed(() => generate(props.seed, props));
const gewaehlt = ref<string | undefined>(undefined);
const name = useId();
const aufgedeckt = computed(() => props.checked && gewaehlt.value !== undefined && check(task.value, gewaehlt.value));
function waehle(id: string): void {
  gewaehlt.value = id;
  emit("answer", id);
}

// kraft: 330 mal 190, Mitte (165, 95)
const CX = 165;
const CY = 95;
const polen = computed(() => {
  const s = task.value.nordSeite;
  const rahmen = (seite: string) =>
    seite === "links"
      ? { x: 20, y: CY - 50, w: 46, h: 100 }
      : seite === "rechts"
        ? { x: 264, y: CY - 50, w: 46, h: 100 }
        : seite === "oben"
          ? { x: CX - 50, y: 10, w: 100, h: 34 }
          : { x: CX - 50, y: 146, w: 100, h: 34 };
  const gegen = { links: "rechts", rechts: "links", oben: "unten", unten: "oben" }[s];
  return { n: rahmen(s), s: rahmen(gegen) };
});
const pfeil = computed(() => {
  const r = task.value.richtig;
  const d = { oben: [0, -1], unten: [0, 1], links: [-1, 0], rechts: [1, 0] }[r] ?? [0, 0];
  const x1 = CX + (d[0] ?? 0) * 70;
  const y1 = CY + (d[1] ?? 0) * 60;
  const q = [-(d[1] ?? 0), d[0] ?? 0];
  const kopf = `M${x1 - (d[0] ?? 0) * 10 + (q[0] ?? 0) * 6} ${y1 - (d[1] ?? 0) * 10 + (q[1] ?? 0) * 6}L${x1} ${y1}L${x1 - (d[0] ?? 0) * 10 - (q[0] ?? 0) * 6} ${y1 - (d[1] ?? 0) * 10 - (q[1] ?? 0) * 6}`;
  return { linie: `M${CX} ${CY}L${x1} ${y1}`, kopf };
});

// kurve: 330 mal 236; die Zeitachse (1, 2 oder 4 s) auf 280 Pixeln, ±4 V auf ±70 Pixeln
const X0 = 38;
const BREIT = 280;
const YM = 112;
const BY = 17.5;
const BX = computed(() => BREIT / task.value.dauer);
const kurve = computed(() => {
  const t = task.value;
  let d = "";
  for (let k = 0; k <= 240; k++) {
    const z = (k / 240) * t.dauer;
    d += `${k === 0 ? "M" : "L"}${(X0 + z * BX.value).toFixed(1)} ${(YM - kurvenWert(t, z) * BY).toFixed(1)}`;
  }
  return d;
});
// vier gleiche Abschnitte der Zeitachse, beschriftet unter dem Bild
const zeitmarken = computed(() =>
  [0, 1, 2, 3, 4].map((k) => ({
    x: X0 + (k * BREIT) / 4,
    t: String((k * task.value.dauer) / 4).replace(".", ","),
  })),
);
const umdrehungsmarken = computed(() => {
  const t = Number(task.value.daten["umdrehung"]);
  return Array.from({ length: Math.floor(task.value.dauer / t + 1e-9) + 1 }, (_, k) => X0 + k * t * BX.value);
});
const geraet = computed(() =>
  task.value.umpoler === "ringe" ? "Generator mit Schleifringen" : "Generator mit Kommutator",
);
</script>

<template>
  <div class="motor-aufgabe">
    <svg
      v-if="task.art === 'kraft'"
      viewBox="0 0 330 210"
      role="img"
      :aria-label="`Ein Leiter mit Strom ${task.strom > 0 ? 'aus dem Bild' : 'in das Bild'} zwischen einem Nordpol (${task.nordSeite}) und einem Südpol.`"
    >
      <rect x="0" y="0" width="330" height="210" class="grund" />
      <rect :x="polen.n.x" :y="polen.n.y" :width="polen.n.w" :height="polen.n.h" class="n-koerper" />
      <text :x="polen.n.x + polen.n.w / 2" :y="polen.n.y + polen.n.h / 2 + 6" text-anchor="middle" class="buchstabe-n">
        N
      </text>
      <rect :x="polen.s.x" :y="polen.s.y" :width="polen.s.w" :height="polen.s.h" class="s-koerper" />
      <text :x="polen.s.x + polen.s.w / 2" :y="polen.s.y + polen.s.h / 2 + 6" text-anchor="middle" class="buchstabe-s">
        S
      </text>
      <circle :cx="CX" :cy="CY" r="17" class="leiter" />
      <circle v-if="task.strom > 0" :cx="CX" :cy="CY" r="4" class="punkt" />
      <path
        v-else
        :d="`M${CX - 8} ${CY - 8}L${CX + 8} ${CY + 8}M${CX + 8} ${CY - 8}L${CX - 8} ${CY + 8}`"
        class="kreuz"
      />
      <g v-if="aufgedeckt">
        <path :d="pfeil.linie" class="kraft" />
        <path :d="pfeil.kopf" class="kraft" />
      </g>
      <text x="12" y="202" class="beschr">Punkt: Strom auf dich zu. Kreuz: Strom von dir weg.</text>
    </svg>

    <svg v-else viewBox="0 0 330 236" role="img" :aria-label="`${geraet}: Kurve der Spannung über der Zeit.`">
      <rect x="0" y="0" width="330" height="236" class="grund" />
      <text x="12" y="16" class="titel">{{ geraet }}</text>
      <text x="44" y="34" class="beschr">Spannung in V</text>
      <!-- senkrechte Hilfslinien je Abschnitt der Zeitachse, die Zahlen darunter, außerhalb der Kurve -->
      <path v-for="(m, k) in zeitmarken" :key="`h${k}`" :d="`M${m.x} ${YM - 72}V${YM + 76}`" class="hilfslinie" />
      <path :d="`M${X0} ${YM}H${X0 + BREIT + 6}M${X0} ${YM - 76}V${YM + 76}`" class="achse" />
      <text v-for="(m, k) in zeitmarken" :key="`t${k}`" :x="m.x" :y="YM + 92" text-anchor="middle" class="beschr">
        {{ m.t }}
      </text>
      <text :x="X0 + BREIT + 2" y="228" text-anchor="end" class="beschr">Zeit in s</text>
      <text x="32" :y="YM - 70 + 4" text-anchor="end" class="beschr">4</text>
      <text x="32" :y="YM + 70 + 4" text-anchor="end" class="beschr">−4</text>
      <text x="32" :y="YM + 4" text-anchor="end" class="beschr">0</text>
      <path :d="kurve" class="kurve" />
      <g v-if="aufgedeckt">
        <path v-for="(x, k) in umdrehungsmarken" :key="k" :d="`M${x} ${YM - 76}V${YM + 76}`" class="marke" />
        <text :x="X0 + (Number(task.daten['umdrehung']) * BX) / 2" y="228" text-anchor="middle" class="beschr">
          eine Umdrehung
        </text>
      </g>
    </svg>

    <!-- dieselben Angaben wie die Zeichnung, für Bildschirmleser -->
    <p class="nur-vorlesen">{{ angaben(task) }}</p>
    <fieldset>
      <legend>{{ task.frage ?? frage }}</legend>
      <label v-for="o in task.optionen" :key="o.id" class="option">
        <input type="radio" :name="name" :value="o.id" :checked="gewaehlt === o.id" @change="waehle(o.id)" />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
  </div>
</template>

<style scoped>
.nur-vorlesen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.motor-aufgabe {
  display: grid;
  gap: 0.75rem;
}
svg {
  width: 100%;
  max-width: 28rem;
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
.leiter {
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
.kraft {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.beschr {
  fill: var(--page-muted);
  font:
    12.6px system-ui,
    sans-serif;
}
.titel {
  fill: var(--page-text);
  font:
    700 13px system-ui,
    sans-serif;
}
.hilfslinie {
  stroke: var(--page-border);
  stroke-width: 1;
  stroke-dasharray: 2 3;
}
.achse {
  stroke: var(--page-text);
  stroke-width: 1.2;
  fill: none;
}
.kurve {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2.4;
}
.marke {
  stroke: var(--page-text);
  stroke-width: 1.4;
  stroke-dasharray: 5 4;
}
fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.25rem;
}
legend {
  padding: 0;
  margin-bottom: 0.25rem;
  font-weight: 600;
}
.option {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  min-height: 2.75rem;
  padding: 0 0.5rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  cursor: pointer;
}
.option input {
  width: 1.25rem;
  height: 1.25rem;
  flex: none;
}
</style>
