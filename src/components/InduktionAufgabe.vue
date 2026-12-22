<script setup lang="ts">
// Aufgabe zur Induktion: vier Aufbauten vergleichen. Die Logik steht in InduktionAufgabe.ts. Die Komponente zeigt die
// vier Aufbauten und die Auswahl und sendet die gewählte Option mit `answer`; „Prüfen“ und die Rückmeldung kommen vom
// Explainer. Nach einer richtigen Antwort steht in jedem Aufbau der Ausschlag nach rechts beim Hineinfahren.
import { computed, ref, useId } from "vue";
import { check, generate } from "./InduktionAufgabe.ts";

const props = defineProps<{
  /** Welche Aufgabe: ausschlag (der größte Ausschlag nach rechts). */
  art: "ausschlag";
  /** Die Frage über der Zeichnung. Die Zahlen stehen in der Zeichnung, nicht hier. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [string | undefined] }>();

const BUCHSTABEN = ["A", "B", "C", "D"];
const task = computed(() => generate(props.seed, props));
const gewaehlt = ref<string | undefined>(undefined);
const name = useId();
const aufgedeckt = computed(() => props.checked && gewaehlt.value !== undefined && check(task.value, gewaehlt.value));
function waehle(id: string): void {
  gewaehlt.value = id;
  emit("answer", id);
}
const ringe = Array.from({ length: 6 }, (_, k) => 96 + k * 5.6);
</script>

<template>
  <div class="induktion-aufgabe">
    <div class="raster">
      <svg
        v-for="(l, i) in task.laeufe"
        :key="i"
        viewBox="0 0 150 144"
        role="img"
        :aria-label="`Aufbau ${BUCHSTABEN[i]}: ${l.windungen} Windungen, ${l.staerke === 2 ? 'starker' : 'schwacher'} Magnet, ${l.dauer === 0 ? 'der Magnet liegt still in der Spule' : `Durchgang in ${l.dauer} Sekunden`}, ${l.voran} fährt voran.`"
      >
        <rect x="0" y="0" width="150" height="144" class="grund" />
        <text x="8" y="18" class="beschriftung">{{ BUCHSTABEN[i] }}</text>
        <!-- Spule rechts, Magnet links davon (oder in der Spule, wenn er still liegt) -->
        <g v-for="(x, k) in ringe" :key="k">
          <path :d="`M${x} 28A2.5 15 0 0 0 ${x} 58`" class="rueck" />
        </g>
        <g :transform="`translate(${l.dauer === 0 ? 112 : 46} 43)`">
          <rect x="-27" y="-7" width="54" height="14" :class="l.voran === 'Nordpol' ? 's-koerper' : 'n-koerper'" />
          <rect x="0" y="-7" width="27" height="14" :class="l.voran === 'Nordpol' ? 'n-koerper' : 's-koerper'" />
          <rect x="-27" y="-7" width="54" height="14" class="umriss" />
          <text x="-13" y="4" text-anchor="middle" :class="l.voran === 'Nordpol' ? 'buchstabe-s' : 'buchstabe-n'">
            {{ l.voran === "Nordpol" ? "S" : "N" }}
          </text>
          <text x="13" y="4" text-anchor="middle" :class="l.voran === 'Nordpol' ? 'buchstabe-n' : 'buchstabe-s'">
            {{ l.voran === "Nordpol" ? "N" : "S" }}
          </text>
        </g>
        <g v-for="(x, k) in ringe" :key="`v${k}`">
          <path :d="`M${x} 28A2.5 15 0 0 1 ${x} 58`" class="vorn" />
        </g>
        <path v-if="l.dauer !== 0" d="M78 43H88M84 39L88 43L84 47" class="pfeil" />
        <text x="8" y="82" class="werte">{{ l.windungen }} Windungen</text>
        <text x="8" y="97" class="werte">{{ l.staerke === 2 ? "starker" : "schwacher" }} Magnet</text>
        <text x="8" y="112" class="werte">
          {{ l.dauer === 0 ? "Magnet liegt still" : `Durchgang in ${String(l.dauer).replace(".", ",")} s` }}
        </text>
        <text x="8" y="127" class="werte">{{ l.dauer === 0 ? "kein Pol bewegt sich" : `${l.voran} fährt voran` }}</text>
        <text v-if="aufgedeckt" x="142" y="18" text-anchor="end" class="werte">
          Ausschlag {{ String(task.spitzen[i]).replace(".", ",") }} V
        </text>
      </svg>
    </div>
    <fieldset>
      <legend>{{ frage }}</legend>
      <label v-for="o in task.optionen" :key="o.id" class="option">
        <input type="radio" :name="name" :value="o.id" :checked="gewaehlt === o.id" @change="waehle(o.id)" />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
  </div>
</template>

<style scoped>
.induktion-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.raster {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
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
.beschriftung {
  fill: var(--page-text);
  font:
    700 14px system-ui,
    sans-serif;
}
.werte {
  fill: var(--page-text);
  font:
    13.5px system-ui,
    sans-serif;
}
.rueck {
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 1;
}
.vorn {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2;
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
  stroke-width: 1.6;
}
.buchstabe-n {
  fill: var(--page-background);
  font:
    700 12px system-ui,
    sans-serif;
}
.buchstabe-s {
  fill: var(--page-text);
  font:
    700 12px system-ui,
    sans-serif;
}
.pfeil {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.8;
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
