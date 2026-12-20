---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: explainer
phase: code
prePushFailures: 0
failedChecks: { checks-pass: 6 }
---

# Plan: physik-magnete, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-20. Explore, Plan, Code, Commit.*

## Goal

Lernende der Klassen 5 bis 10 sehen Magnetfelder mit virtuellen Eisenfeilspänen und Kompassnadeln, erkennen, dass auch Strom ein Magnetfeld erzeugt, und leiten daraus Motor (Strom → Bewegung) und Generator (Bewegung → Strom) ab. Der Explainer übt 11 Bausteine des Strangs `physik/elektrizitaetslehre` (Issue lernapps/apps#353, Epic #376).

## Key decisions

- Archetyp `explainer`, Format 2, `strand: physik/elektrizitaetslehre`: Erklärseiten mit Übungen; Komponenten nur für das, was kein Block kann (Felder zeigen, Magnet durch die Spule ziehen, Spule drehen).
- Nur Deutsch (Auftrag des Owners).
- Vier Kapitel wie im Issue: Magnete und ihr Feld (5-6), Strom macht Magnetismus (7-8), Strom erzeugt Bewegung (9-10), Bewegung erzeugt Strom (9-10). Eine Seite je Baustein, Seiten-ID = Baustein-ID.
- Recap-Seiten am Kapitelanfang für Bausteine außerhalb: `einfacher-stromkreis` (Kap. 2); `spannung`, `gleich-wechselstrom`, `elektrische-leistung` (Kap. 4). `magnetwirkung-strom` wird in lernapps/elektrizitaet (live) gelehrt und hier als eigenes Kapitel noch einmal geübt (Auftrag).
- Stromrichtung: technische Stromrichtung (von Plus nach Minus), Rechte-Hand-Regel (Daumen = Strom, Finger = Feld). Auf jeder Seite so genannt. (guess)
- Pole werden mit „N“/„S“ und Form markiert: ausgefüllt = Nordpol, nur umrandet = Südpol, an Magnet und Nadel gleich. Keine eigenen Farben.
- Ein Feldmodell für alles (Rechenkern `Magnet.ts`): Magnet, Spule und Hufeisen sind Stapel von Kreisströmen (Biot-Savart, numerisch), Anzeige und Prüfung rechnen mit demselben Code.
- Keine Selbsteinschätzung in der ersten Version (optional, Folgeversion). (guess)
- Kein `scope`: keine open-task, kein eigenes Material.

## Answers-Quelle

Auftrag des Owners (work_brief, Issue #353): autonom bis zum Merge des App-PR.

## Notes

Strang `physik/elektrizitaetslehre`, Karte von origin/main (nach lernapps/apps#1734). Kapitel und Bausteine:

1. Magnete und ihr Feld (5-6): permanentmagnete, elementarmagnete-modell, magnetfeld-feldlinien, erdmagnetfeld-kompass
2. Strom macht Magnetismus (7-8): Recap einfacher-stromkreis; magnetwirkung-strom
3. Strom erzeugt Bewegung (9-10): magnetfeld-spule, elektromotor
4. Bewegung erzeugt Strom (9-10): Recap spannung, gleich-wechselstrom, elektrische-leistung; elektromagnetische-induktion, generator, transformator, stromversorgung

Didaktik: Das Feldbild wächst vom Stabmagneten über die Erde zur Spule, zum Motor und zum Generator. Lernende sehen, sagen vorher, prüfen.

| Baustein | Wie Lernende hinkommen | Fehlvorstellung, die das Feedback fängt |
|---|---|---|
| permanentmagnete | Stoffe prüfen, Pole gegeneinander halten | „Alle Metalle werden angezogen“; „Gleiche Pole ziehen sich an“; geteilter Magnet hat nur einen Pol |
| elementarmagnete-modell | Elementarmagnete mit dem Magneten ausrichten, schütteln | „Beim Magnetisieren entsteht Magnetismus neu“; Modell ist kein Foto |
| magnetfeld-feldlinien | Späne und Nadeln um Stab und Hufeisen; Kompass führen | „Nadel zeigt auf den Nordpol des Magneten“; Linien sind Dinge, die es gibt |
| erdmagnetfeld-kompass | Erde als Magnet, Nadeln ringsum | „Der Kompass zeigt auf einen magnetischen Nordpol“; „Erde hat im Norden einen Nordpol“ |
| magnetwirkung-strom | Nadeln um den Draht, Elektromagnet mit Büroklammern | „Strom magnetisiert den Draht dauerhaft“; Feld zeigt zum Draht hin |
| magnetfeld-spule | Nadeln um die Spule; Rechte-Hand-Regel | Feld der Spule kreist nicht „um“ einzelne Windungen; Pole vertauscht |
| elektromotor | Kräfte an der Leiterschleife, Kommutator | „Motor dreht ohne Umpolen“; Kommutator ist ein Schalter für Strom an/aus |
| elektromagnetische-induktion | Magnet in die Spule ziehen, Zeiger in Echtzeit | „Ein ruhender Magnet in der Spule erzeugt Spannung“; „Magnet entfernen gibt dieselbe Richtung“ |
| generator | Spule drehen: Zeiger pendelt | „Generator macht Gleichspannung“; „Mehr Drehen = nur mehr Strom, gleiche Spannung“ |
| transformator | Windungen wählen, Spannung vorhersagen | „Trafo funktioniert mit Gleichspannung“; „Spannung hoch = Leistung hoch“ |
| stromversorgung | Weg Kraftwerk → Steckdose, Verlust in der Leitung | „Hohe Spannung ist gefährlicher, darum nicht im Haus“ ist nicht der Grund |

Umfang: In: 11 Bausteine, nur Deutsch, Rechnen mit Windungen und Spannung, Leistung P = U · I. Out: Lenz'sche Regel, Induktivität, Dreiphasenstrom, Selbstinduktion. Quellen: Karte (iCan, requires); keine Fremdtexte, keine Bilder von Dritten. Physik: Feldmodell als Stapel von Kreisströmen (siehe Content method).

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-explainer-design`. An explainer has the look of the runtime: write "fixed by the
      archetype" under the topic "Look and feel" of "Answers".
- [x] Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" which competency goes on which page and which pages form a chapter, as "Map the content" of
      skill `lernapps-explainer-design` says. Per page, name the prerequisites the app does not practise.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Auftrag des Owners (Issue #353, work_brief): autonom bis zum Merge des App-PR; Strang physik/elektrizitaetslehre, 11 Bausteine, nur Deutsch.

### Answers

<!-- The interview: per topic the creator's answer, in their words. Keep the topics. -->

Der Owner (Auftrag vom 2026-12-20, Issue lernapps/apps#353) hat die Antworten gegeben. Seine Worte, gekürzt:

- Goal: „Ich verstehe, dass Magnete von einem Feld umgeben sind, dass auch Strom ein Magnetfeld erzeugt und dass man damit Bewegung aus Strom (Motor) und Strom aus Bewegung (Generator) machen kann.“
- Learners: Klassen 5-6 (Magnete), 7-8 (Strom und Magnetismus), 9-10 (Spule, Motor, Induktion, Generator, Trafo, Netz). Vorwissen: nur die Voraussetzungen der Karte und der Alltag.
- Model and focus: Vorbild lernapps/physik-bewegung-kraft; wichtig sind Übungen und Visualisierungen, die echte Vorgänge nachbilden; kein Spiel.
- Hurdles: Alltagsregeln wie „der Kompass zeigt zum Nordpol des Magneten“, „alle Metalle sind magnetisch“, „ein Trafo geht auch mit Batterie“. Falsche Optionen sind echte Fehlvorstellungen; Werte liegen nah beieinander.
- Content: der Assistent schreibt aus der Karte und eigenem Fachwissen; kein eigenes Material.
- Amount: alle 11 Bausteine in der ersten Version, Komponenten: Feldbild, Spule, Induktion, Motor-Generator, Trafo.
- Languages: nur Deutsch.
- Look and feel: fixed by the archetype; ruhig wie ein Arbeitsblatt, keine eigenen Farben, kein Punktestand, kein Zeitdruck; Pole durch N/S und Form.
- Terms: Nordpol/Südpol, Feldlinie, Elementarmagnet, Spule, Windung, Kommutator, Induktion, Wechselspannung, Transformator.
- Finding the app: Magnete, Magnetfeld, Elektromagnet, Elektromotor, Generator, Induktion, Transformator, Klasse 5 bis 10.

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-explainer-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per page, as "Engagement" of skill `lernapps-explainer-design` says: the
      opening task, the change of activity, the reward, the story.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Auftrag des Owners: autonom, Plan gilt als bestätigt.

### Content method

- Rechenkern `src/components/Magnet.ts`: Feld aus Kreisströmen, Fluss, Induktionsspannung, Trafo. Fest, ohne Zufall; Anzeige und Prüfung rechnen mit demselben Code.
- Anzeige: `Feldbild` (Nadeln, Späne, Feldlinien; Stab, Hufeisen, Spule, Draht, Erde; ein Kompass zum Führen), `Spule` (Elektromagnet mit Büroklammern), `Induktion` (Magnet ziehen, Zeiger in Echtzeit), `MotorGenerator` (drehende Schleife, Kommutator oder Schleifringe), `Trafo` (Windungen).
- Aufgaben: `FeldAufgabe` (pol, nadel, strom), `SpuleAufgabe` (pol, elektromagnet), `InduktionAufgabe` (ausschlag, vorhersage), `MotorAufgabe` (kurve, kommutator), dazu `generated` (Stoffe, Trafo, Leitung) mit naiven Lösern in `test/naiv/`.
- Datendateien: `src/data/stoffe.yaml` (magnetisch ja/nein), `src/data/trafos.yaml`.
- Muster je Baustein (Verb → Muster): erkennen/zuordnen → `FeldAufgabe` (Pole aus Nadeln), Karten mit Daten (`stoffe`); vorhersagen → `InduktionAufgabe`, `SpuleAufgabe`, `generated` Trafo; Fehler finden → `single-choice` mit Messprotokoll; Kurve zuordnen → `MotorAufgabe`.
- Engagement je Seite (Eröffnung · Wechsel · Belohnung · Geschichte): 
  - permanentmagnete: Stoffe an den Magneten halten (Daten) · Lesen, Tun · Lernende sortieren Stoffe richtig · keine.
  - elementarmagnete-modell: Nagel mit dem Magneten streichen, Pfeile richten sich aus · Tun, Lesen, Vorhersage · Lernende erklären Magnetisieren und Entmagnetisieren · keine.
  - magnetfeld-feldlinien: Kompass über Stab und Hufeisen führen (Pattern-Seite) · Tun, Lesen, Aufgaben · Lernende lesen Pole aus Nadeln · wächst auf der nächsten Seite zur Erde.
  - erdmagnetfeld-kompass: Erde als Stabmagnet, Nadeln ringsum · Tun, Lesen · Aussage „geografischer Nordpol = magnetischer Südpol“ erklären · schließt Kapitel 1.
  - recap/magnetwirkung-strom: Nadeln um einen Draht, Strom an und aus · Tun · Stromrichtung aus den Nadeln lesen; Elektromagnet hält Büroklammern · Brücke zur Spule.
  - magnetfeld-spule: Nadeln um die Spule, Rechte-Hand-Regel · Tun, Lesen · Pole der Spule bestimmen · wächst zum Motor.
  - elektromotor: Kräfte an der Schleife, Kommutator an und aus · Tun, Lesen · Kommutator erklären · umgekehrt auf der nächsten Seite.
  - elektromagnetische-induktion: Magnet in die Spule ziehen, Zeiger in Echtzeit · Tun, Lesen · Vorhersage trifft zu · kehrt den Motor um.
  - generator: Spule drehen, Zeiger pendelt · Tun, Lesen · Wechselspannung erklären · kehrt den Motor um.
  - transformator: Windungen wählen, Spannung vorhersagen · Tun, Rechnen · Spannung berechnen · braucht Wechselspannung.
  - stromversorgung: Weg Kraftwerk → Steckdose als Kette · Lesen, Rechnen · Verlust in der Leitung bei 230 V gegen 110 kV rechnen · Kapitelende.
- Neues Kapitel: Ordner mit `chapter.yaml`, in `src/app.yaml` eintragen, Seite nach dem Muster, Test mit naivem Löser, Laientest.
<!-- An explainer: per figure, model and component its learning action in two to four sentences
(`explainer-representation-explained`); per page its prerequisites the app does not practise, and which get a recap
page, which a link. -->

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype explainer`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [x] Load skill `lernapps-explainer`.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Rechenkern Magnet.ts, Feldbild und FeldAufgabe mit Tests und Seite magnetfeld-feldlinien (Muster): Nadeln, Späne und Feldlinien um Stab und Hufeisen, Kompass zum Führen
<!-- tasks: pattern (1 added): the one page or screen that is the pattern for the others -->
- [x] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [x] Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [x] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
      Creator: Auftrag des Owners: autonom; die Musterseite wurde vom Owner nicht einzeln abgenommen, der Conductor prüft den App-PR.
- [x] Seiten permanentmagnete, elementarmagnete-modell (Komponente Elementarmagnete, Daten stoffe) und erdmagnetfeld-kompass; Kapitel magnete
- [x] Komponente Spule mit SpuleAufgabe; Kapitel strom-magnetismus (Recap, magnetwirkung-strom)
- [x] Kapitel spule-motor: magnetfeld-spule, Komponente MotorGenerator (Motor), elektromotor mit MotorAufgabe
- [x] Kapitel induktion: Recap, Komponente Induktion mit InduktionAufgabe, Seiten elektromagnetische-induktion, generator (MotorGenerator als Generator)
- [x] Komponente Trafo, Seiten transformator und stromversorgung mit generated-Blöcken und naiven Lösern
- [x] Laientest und Fachprüfung der ersten Seite jedes Kapitels, Funde beheben
<!-- tasks: pages (6 added): the other pages or screens, after the pattern -->
- [x] Update the content guide so that it describes the app as built (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [ ] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [ ] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [ ] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [ ] Load skill `lernapps-explainer-self-assessment`. Add the self-assessment as it says, or write under "Key
      decisions" why the app has none. Commit.
- [ ] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [ ] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [ ] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [ ] Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it: the listing check and the review read it there.
- [ ] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
```

## Retrospective

<!-- At the end of Commit, before the listing pull request. Facts, short, no names. Read by review and evals. -->

### Phases reached

<!-- Last phase completed, checkpoints passed. E.g. "commit; confirmed, published". -->

### Creator turns after the plan

<!-- Number of creator messages after the confirmation, topic of each. Target: at most 3. -->

### Where I had to guess

<!-- Each gap in plan, skills, messages or answers, and your choice. "None" if none. -->
