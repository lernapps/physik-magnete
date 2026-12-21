<script setup lang="ts">
// Aufgaben am Feldbild. Die Logik steht in FeldAufgabe.ts. Die Komponente zeigt die Zeichnung der Aufgabe und die
// Optionen und sendet die gewählte Option mit `answer`; „Prüfen“ und die Rückmeldung kommen vom Explainer. Nach einer
// richtigen Antwort zeigt die Zeichnung, was verdeckt war.
import { computed, ref, useId } from "vue";
import Feldbild from "./Feldbild.vue";
import { angaben, check, generate } from "./FeldAufgabe.ts";

const props = defineProps<{
  /** Welche Aufgabe: pol (Nordpol unter einer Abdeckung), nadel (Nadel an einem Punkt), strom (Strom in zwei Drähten). */
  art: "pol" | "nadel" | "strom" | "erde";
  /** pol: Unter der Abdeckung liegt nie eine Spule. */
  ohneSpule?: boolean;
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
const richtigGeprueft = computed(
  () => props.checked && gewaehlt.value !== undefined && check(task.value, gewaehlt.value),
);
function waehle(id: string): void {
  gewaehlt.value = id;
  emit("answer", id);
}
const b = computed(() => task.value.bild);
const aufgedeckt = computed(() => richtigGeprueft.value);
// nur die Angaben, die die Aufgabe hat: ein fehlender Wert ist kein Wert `undefined`
const bildProps = computed(() => {
  const bild = b.value;
  const roh: Record<string, unknown> = {
    name: bild.name,
    quelle: bild.quelle,
    darstellung: bild.darstellung,
    winkel: bild.winkel,
    umgekehrt: bild.umgekehrt,
    mitteX: bild.mitteX,
    mitteY: bild.mitteY,
    abdecken: bild.abdecken && !aufgedeckt.value,
    ohneAchsen: bild.ohneAchsen,
    punktX: bild.punktX,
    punktY: bild.punktY,
    strom: bild.strom,
    stromLinks: bild.stromLinks,
    hintergrund: bild.hintergrund,
    drahtZeichen: aufgedeckt.value,
    kompassFest: aufgedeckt.value && bild.punktX !== undefined,
    kompassX: bild.punktX,
    kompassY: bild.punktY,
  };
  return Object.fromEntries(Object.entries(roh).filter(([, v]) => v !== undefined)) as {
    name: string;
    quelle: "stab" | "hufeisen" | "leiter";
  };
});
</script>

<template>
  <div class="feld-aufgabe">
    <Feldbild :key="`${seed}-${aufgedeckt}`" v-bind="bildProps" />
    <!-- dieselben Angaben wie die Zeichnung, für Bildschirmleser -->
    <p class="nur-vorlesen">{{ angaben(task) }}</p>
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
.nur-vorlesen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.feld-aufgabe {
  display: grid;
  gap: 0.75rem;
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
