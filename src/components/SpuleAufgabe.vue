<script setup lang="ts">
// Aufgaben am Elektromagneten. Die Logik steht in SpuleAufgabe.ts. Die Komponente zeigt die Zeichnung und die
// Auswahl und sendet die Antwort mit `answer`; „Prüfen“ und die Rückmeldung kommen vom Explainer. Nach einer richtigen
// Antwort zeigt die Zeichnung, was verdeckt war.
import { computed, ref, useId } from "vue";
import Spule from "./Spule.vue";
import { check, generate } from "./SpuleAufgabe.ts";
import { klammern } from "./Spule.ts";

const props = defineProps<{
  /** pol: Nordpol bei vier Spulen; elektromagnet: die stärkste von vier; ablesen: Pol aus dem Ausschlag der Nadel. */
  art: "pol" | "elektromagnet" | "ablesen";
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
const haken = ref<number[]>([]);
const name = useId();
const aufgedeckt = computed(() => props.checked && gewaehlt.value !== undefined && check(task.value, gewaehlt.value));
function waehle(id: string): void {
  gewaehlt.value = id;
  emit("answer", id);
}
function umschalten(i: number): void {
  haken.value = haken.value.includes(i) ? haken.value.filter((k) => k !== i) : [...haken.value, i].sort();
  const antwort = haken.value.length === 0 ? undefined : haken.value.join(",");
  gewaehlt.value = antwort;
  emit("answer", antwort);
}

// kleine Spule: Windungen als Ellipsen, vorn dick mit Pfeil
const BREITE = 150;
const mini = (windungen: number): number[] =>
  Array.from({ length: windungen }, (_, k) => 28 + ((BREITE - 56) * k) / Math.max(1, windungen - 1));
const chevron = (x: number, y: number, runter: boolean) =>
  `M${x - 4} ${y + (runter ? -3 : 3)}L${x} ${y + (runter ? 3 : -3)}L${x + 4} ${y + (runter ? -3 : 3)}`;
</script>

<template>
  <div class="spule-aufgabe">
    <!-- pol: vier kleine Spulen -->
    <div v-if="task.art === 'pol'" class="raster">
      <svg
        v-for="(m, i) in task.minis"
        :key="i"
        :viewBox="`0 0 ${BREITE} 84`"
        role="img"
        :aria-label="`Spule ${BUCHSTABEN[i]}: ${m.windungen} Windungen, der Strom fließt vorn nach ${m.vorn > 0 ? 'unten' : 'oben'}.`"
      >
        <rect x="0" y="0" :width="BREITE" height="84" class="grund" />
        <text x="8" y="18" class="beschriftung">{{ BUCHSTABEN[i] }}</text>
        <g v-for="(x, k) in mini(m.windungen)" :key="k">
          <path :d="`M${x} 22A3 20 0 0 0 ${x} 62`" class="rueck" />
          <path :d="`M${x} 22A3 20 0 0 1 ${x} 62`" class="vorn" />
          <path :d="chevron(x + 3, 42, m.vorn > 0)" class="pfeil" />
        </g>
        <template v-if="aufgedeckt">
          <text :x="m.vorn > 0 ? BREITE - 8 : 8" y="46" :text-anchor="m.vorn > 0 ? 'end' : 'start'" class="pol">N</text>
          <text :x="m.vorn > 0 ? 8 : BREITE - 8" y="46" :text-anchor="m.vorn > 0 ? 'start' : 'end'" class="pol">S</text>
        </template>
      </svg>
    </div>

    <!-- elektromagnet: vier Aufbauten mit Beschriftung -->
    <div v-else-if="task.art === 'elektromagnet'" class="raster">
      <svg
        v-for="(a, i) in task.aufbauten"
        :key="i"
        :viewBox="`0 0 ${BREITE} 112`"
        role="img"
        :aria-label="`Elektromagnet ${BUCHSTABEN[i]}: ${a.windungen} Windungen, ${a.strom} A, ${a.kern ? 'mit' : 'ohne'} Eisenkern.`"
      >
        <rect x="0" y="0" :width="BREITE" height="112" class="grund" />
        <text x="8" y="18" class="beschriftung">{{ BUCHSTABEN[i] }}</text>
        <rect v-if="a.kern" x="14" y="31" :width="BREITE - 28" height="14" class="kern" />
        <g v-for="(x, k) in mini(a.windungen)" :key="k">
          <path :d="`M${x} 22A3 16 0 0 0 ${x} 54`" class="rueck" />
          <path :d="`M${x} 22A3 16 0 0 1 ${x} 54`" class="vorn" />
        </g>
        <text :x="BREITE / 2" y="78" text-anchor="middle" class="werte">{{ a.windungen }} Windungen</text>
        <text :x="BREITE / 2" y="94" text-anchor="middle" class="werte">
          {{ a.strom }} A{{ a.kern ? ", mit Eisenkern" : ", ohne Kern" }}
        </text>
        <text v-if="aufgedeckt" :x="BREITE / 2" y="108" text-anchor="middle" class="werte">
          hält {{ klammern(a) }} Klammern
        </text>
      </svg>
    </div>

    <!-- ablesen: die Spule mit der Nadel -->
    <Spule
      v-else-if="task.aufbau"
      :key="`${seed}-${aufgedeckt}`"
      name="Eine Spule an einer Batterie, deren Pole verdeckt sind, mit einer Kompassnadel darunter."
      :windungen="task.aufbau.windungen as 6 | 12 | 24"
      :strom="task.aufbau.strom as 0 | 1 | 2"
      :kern="task.aufbau.kern"
      :richtung="task.aufbau.richtung"
      ohne-klammern
      :ohne-pole="!aufgedeckt"
      :ohne-vorzeichen="!aufgedeckt"
      zeige-werte
    />

    <fieldset v-if="task.art === 'pol'">
      <legend>{{ frage }}</legend>
      <label v-for="(_, i) in task.minis" :key="i" class="option">
        <input type="checkbox" :checked="haken.includes(i)" @change="umschalten(i)" />
        <span>Spule {{ BUCHSTABEN[i] }}</span>
      </label>
    </fieldset>
    <fieldset v-else>
      <legend>{{ frage }}</legend>
      <label v-for="o in task.optionen" :key="o.id" class="option">
        <input type="radio" :name="name" :value="o.id" :checked="gewaehlt === o.id" @change="waehle(o.id)" />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
  </div>
</template>

<style scoped>
.spule-aufgabe {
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
    12px system-ui,
    sans-serif;
}
.pol {
  fill: var(--page-text);
  font:
    700 15px system-ui,
    sans-serif;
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
.pfeil {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.8;
}
.kern {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.2;
  stroke-dasharray: 4 3;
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
