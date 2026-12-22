---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks. Never change a key or a value by hand.
# Archetype, as in the app's first plan. Allowed values: explainer, interactive, quiz.
archetype: explainer
# Current phase. Allowed values: explore, plan, code, commit.
phase: commit
# prePushFailures: failed pre-push runs of this increment, written by the hook.
prePushFailures: 0
# failedChecks: failed rules and runs, written by lernapps check and the hooks.
failedChecks: { checks-pass: 1 }
---

# Increment: runde-2

<!--
For you, the assistant. One increment of a published app: new competencies, chapters, pages, rounds, questions, or a
correction. The process is in AGENTS.md; this plan holds the method.
- `npx --no -- lernapps plan next` prints the task to do now, `plan done` ticks it and prints the next one.
- You write only below Goal, Key decisions, Notes, Answers, Content method and Retrospective, in the creator's
  language. Delete the comment of a section once the section is filled.
- The first version's decisions stand: archetype, content method, content guide. Never change an earlier plan.
- Work on the branch `increment/<NN>-<short name>`. Until Commit everything is local: push nothing.
-->

*Started 2026-12-21. Explore, Plan, Code, Commit.*

## Goal

Runde 2 (Epic lernapps/apps#376): Keine Übung ist mehr ohne die Seite lösbar, jede interaktive Komponente wird beim ersten Einsatz mit einer kleinen Geschichte eingeführt und in der ganzen App gleich bedient und benannt, und keine Komponente zeigt etwas, das ihre Seite nicht nutzt. Keine neuen Bausteine.

## Key decisions

- Branch `runde-2` ab `origin/main` (Auftrag des Orchestrators), nicht `increment/02-…`; Push nur `git push origin runde-2`.
- Seiten-IDs, URLs, Übungs-IDs und Tutorregeln bleiben gleich, auch wenn eine Übung die Art wechselt; ein alter gespeicherter Stand darf die Seite nicht brechen.
- Naive Löser: Die Aufgabenkomponenten exportieren `naiv(task)`, gerechnet nur aus dem, was die Zeichnung zeigt (nicht mehr aus `task.naiv`, das bei drei Arten aus der Lösung abgeleitet war). Ein gemeinsamer Test prüft je Art und je `generated`-Block mehrere Löser (Alltagsregel, Dreisatz, erste Option, jede feste Antwort, größte Zahl): jeder einzeln ≥ 70 % falsch, keine feste Antwort und nicht „die größte Zahl“ trifft bei mehr als 30 % der Seeds 1 bis 67.
- Auswahl mit nur 2 oder 3 möglichen Antworten wird eine Zahl, eine Reihenfolge oder eine Auswahl aus mehreren Teilen (Regel des Orchestrators). `true-false`-Aufgaben werden darum zu Auswahlaufgaben mit vier Optionen oder fliegen raus.
- Jede Falle lehrt die Seite vorher; fehlt der Gedanke auf der Seite, kommt ein kurzer Block dazu.
- Keine neuen Komponenten; die vorhandenen werden erweitert.
- Kein `scope` (wie Runde 1): keine open-task, kein eigenes Material.
- Lage der Lösung: Aufgabenkomponenten setzen die richtige Option nach der Nummer reihum auf jeden Platz (nicht zufällig), damit kein fester Platz über 30 % kommt. (guess)
- `pol-aus-nadel` zeigt jetzt zwei Spulen A und B mit Schalter; Antwort „A: …, B: …“ (vier Optionen aus acht Paaren). `strom-aus-nadeln` kennt je Draht auch „ohne Strom“ (acht Fälle). Grund: Regel „mindestens 4 etwa gleich oft richtige Antworten“.
- `staerkster-magnet` nimmt feinere Werte (6 bis 24 Windungen, 0,5 bis 2 A) als die Knöpfe der Spule, sonst ist „mit Kern zuerst“ nicht zu widerlegen. (guess)
- `kraft-auf-leiter` hat physikalisch nur 8 Fälle (Lage des Nordpols mal Stromrichtung); `umdrehung-aus-kurve` 35 verschiedene (Umpoler, gefragte Größe, Wert, Zeitachse). Mehr gibt der Aufbau nicht her; Begründung im Bericht.
- Feldlinien: neue Rechnung `feldlinienBild` in `Magnet.ts` (vom Nordpol zum Südpol; Spule innen und außen; Draht Kreise ohne Erdfeld). Ein einzelner Draht steht in der Bildmitte mit schwächerem Erdfeld, damit die Stelle, an der sich die Felder aufheben, außerhalb des Bildes liegt.
- Gespeicherter Stand: Die App speichert keine Antworten der Übungen (nur Tutor-Wahl), darum bricht eine geänderte Antwortform keinen alten Stand.

## Notes

### Befund 1: naive Löser (eigene Rechnung über die Seeds 1 bis 67)

| Übung | Fund |
|---|---|
| `staerkster-magnet` (`SpuleAufgabe` elektromagnet) | „Mit Kern zuerst, dann die meisten Windungen“ trifft 96 %, „Kern, dann Strom“ 73 %. |
| `umdrehung-aus-kurve` (`MotorAufgabe` kurve) | nur 6 verschiedene Aufgaben; „immer 2 s“ trifft 46 %, „immer 1 s“ 33 %. |
| `kraft-auf-leiter` (`MotorAufgabe` kraft) | nur 8 verschiedene Aufgaben; naiver Löser = Gegenrichtung der Lösung (aus der Lösung abgeleitet). |
| `pol-aus-nadel` (`SpuleAufgabe` ablesen) | nur 3 Antworten; „immer links“ trifft 43 %. |
| `strom-aus-nadeln` (`FeldAufgabe` strom) | nur 4 physikalisch verschiedene Fälle; naiver Löser aus der Lösung abgeleitet. |
| `spulen-pole` (`SpuleAufgabe` pol) | naiver Löser „falsche Hand“ aus der Lösung abgeleitet (Ergebnis bleibt bei 0 % richtig). |
| `generated` mit kleinem Vorrat | `kette-aus-drei-magneten` 8, `pol-beim-streichen` 8 (und nur 2 Antworten), `trafo-art` 10, `drehzahl-fuer-frequenz` 9, `induktion-faktor` ≈ 12, `verlust-prozent` 12, `trafo-strom-windungen` 27 verschiedene Aufgaben. |

### Befund 2: fremder Laientest auf dem alten Stand (zwei frische Sub-Agenten, Klasse 6/8 und Klasse 10, Bericht `.vibe/laientest.md`, Runde 2)

- Ohne die Seite gelöst: fast alle Auswahlfragen (längste oder „vernünftigste“ Option, Gegenteil der falschen Rückmeldung), alle `true-false` (Raten), `kette-aus-drei-magneten` (Alltag „Gegensätze ziehen sich an“), `pol-unter-abdeckung` und `nadel-am-punkt` (dieselbe Regel), `induktion-faktor` (Dreisatz und Fahrraddynamo), `trafo-sekundaerspannung` und `trafo-messbereich` (Dreisatz), `trafo-art` (mit der Induktionsseite).
- Nicht ohne Seite gelöst: `gegenstaende-sortieren`, `pol-beim-streichen` (bis die Rückmeldung die Regel nennt), `staerkster-magnet`, `spulen-pole`, `kraft-auf-leiter`, `groesster-ausschlag`, `strom-aus-nadeln` (geraten).
- Rückmeldungen verraten das Ergebnis: Sie nennen das Gegenteil der gewählten Antwort („genau die Spulen, bei denen es umgekehrt ist“, „Südpol … nach links“, „Seite, zu der die Spitzen zeigen“) oder die ganze Regel; bei Zuordnungen genügt Tauschen.
- Fachfehler: `trafo-strom-windungen` hat bei weniger Windungen sekundär falschen Tipp und Lösungsweg („Strom kleiner“, obwohl er größer wird); `trafo-messbereich` sagt „nicht am Anschlag“, die Lösung ist aber der Bereich gleich dem Wert.
- Übungen nutzen, was die Seite nicht zeigt: Spannungskurve, „Buckel“, „pulsierende Gleichspannung“ (Generator), „Hochspannungsnetz“, „Mittelspannungsnetz“, „MW“, „Umspannwerk“ (Stromversorgung), „Zeiger rechts = Nordpol voran“ fehlt in der Übung (Induktion).
- Komponenten: Kein „Ausprobieren“ beginnt mit einer Alltagsgeschichte; es wird nur die Figur beschrieben und die Knöpfe aufgezählt. Ungenutzt oder unerklärt: „Magnet umdrehen“ (Permanentmagnete), „Eisenfeilspäne“ (Erdmagnetfeld), Eisenkern ohne Legende, „Drehzahl“, „Drehmoment“ vor der Erklärung, „Eisenring“ gegen „Eisenkern“.
- Anzeige: Feldlinien beim Hufeisen (Bruchstücke, falsche Richtung), bei der Erde (Knäuel durch die Schrift) und in der Spule (Knäuel innen) widersprechen dem Text; Feldlinien um den Draht sind keine Kreise; Nadeln auf „geografischer Nordpol“; ausgefüllte Nadelhälfte bei 360 px kaum zu erkennen; Büroklammer auf N/S; Kurve des Generators durch die Achsenbeschriftung; Generator zeigt im Stand 1,5 V; „0 A“ bei geschlossenem Kreis ohne Schalter; Kompass lässt sich aus dem Bild schieben; Live-Text „links“ bei Nadel „links oben“; Screenreader-Text „Stabmagnet mit Nordpol rechts“ auch beim Hufeisen.

### Vorgehen je Baustein (Didaktik und Umfang)

Umfang: dieselben 11 Bausteine und zwei Wiederholungsseiten, keine neuen Seiten. In: schwerere Übungen, Geschichten, Liste je Komponente, Ungenutztes weg, Anzeige- und Fachfehler. Out: neue Inhalte, neue Komponenten, Selbsteinschätzung.

- `permanentmagnete`: Geschichte „Kühlschrank und Kompass“ für `Feldbild`. `kette-aus-drei-magneten` mit 3 bis 4 Magneten und gefragtem Ende (Vorrat > 67). Auswahlfragen mit Fällen, die nur die Seite trägt (Abstoßen beweist den Magneten; Stoffliste).
- `elementarmagnete-modell`: Geschichte „Nagel zum Magneten machen“. `pol-beim-streichen` als Aufgabe aus mehreren Teilen (Pol an beiden Enden nach einem Strich, Strichrichtung und Pol variieren, auch zweimal gestrichen) mit vier Antworten.
- `magnetfeld-feldlinien`: Feldlinien beim Hufeisen richtig; `FeldAufgabe` (Einführung mit Geschichte „Schatzsuche unter dem Tuch“). `true-false` → Auswahl mit vier Optionen.
- `erdmagnetfeld-kompass`: Äquator zeichnen, Nadeln weg von der Schrift, Feldlinien entwirren.
- `magnetwirkung-strom`: Geschichte „Ørsted 1820: Kompass neben einem Draht“; `Spule` mit Schalter; `staerkster-magnet` so, dass „Kern zuerst“ in die Irre führt; `pol-aus-nadel` mit vier Antworten (Nadel links oder rechts der Spule, Strom an/aus).
- `magnetfeld-spule`, `elektromotor`: `MotorGenerator` mit Geschichte (Ventilator, Akkuschrauber), `kraft-auf-leiter` mit gefragter Größe (Kraft, Strom oder Pol) und Kompassnadel statt Beschriftung → mehr Fälle; Rückmeldungen ohne Gegenteil.
- `elektromagnetische-induktion`: Geschichte „Fahrraddynamo“; `induktion-faktor` mit mehr Werten und mit Fällen, in denen der Magnet ruht oder der Südpol voranfährt (Gedanke der Seite).
- `generator`: Kurve auf der Seite zeigen (das Bild bekommt eine Spannungs-Zeit-Kurve), `umdrehung-aus-kurve` mit mehr Perioden und gefragter Größe; Stand ohne Zeigerausschlag.
- `transformator`: Geschichte „Ladegerät“; `trafo-strom-windungen` richtiger Weg in beide Richtungen; `trafo-sekundaerspannung` mit Gleichspannungs- und Batteriefällen gemischt; `trafo-messbereich` so, dass „nicht am Anschlag“ gilt.
- `stromversorgung`: Begriffe der Übung auf der Seite erklären; `verlust-prozent` mit mehr Werten.
- Alle Seiten: Rückmeldungen nennen Fehler und Weg, nie das Gegenteil der gewählten Antwort; Optionen gleich lang.

### Quellen

Karte `map/physik.yaml` (wie Runde 1), Laientest-Rohberichte `/tmp/laie-r2-a/bericht.md`, `/tmp/laie-r2-b/bericht.md` (nicht im Repo). Ørsted 1820 als Geschichte: bekannter Versuch, keine Zitate. Ungeprüft: noch keine Fachprüfung in Runde 2 (kommt nach der ersten überarbeiteten Seite).

## Explore

<!--
- All content questions belong here; Plan maps the answers onto the app. Ask; write no code.
- Skip what earlier answers or the app already tell. At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Read the README of the archetype's template (its path is in skill `lernapps-app`): what the app can do now.
      Tell the creator what is new, if it matters for this increment.
- [x] Load the content guide `.agents/skills/app-content/SKILL.md` and read the earlier plans in `.vibe/plans/`: what
      the app teaches, how its content is made, what is open.
- [x] Interview, one topic per question, the creator's words under "Answers": which competencies, chapters or rounds,
      for which school years; hurdles and examples; the amount; any change of look and feel or of terms. No answer:
      ask once more, then write your assumption with "(guess)".
- [x] Load skill `lernapps-content-research`. Research what the content guide does not cover. Write under "Notes":
      the new competencies by chapter with their ids, the sources you opened.
- [x] (skipped: keine neue Art von Inhalt: vorhandene Komponenten und Übungsarten werden erweitert) Write under "Notes" the didactic approach per competency and the scope (in, out, data range).
- [x] (skipped: keine neue Art von Inhalt; Hinweis: die vorige Aufgabe (Didaktik und Umfang) ist erledigt und steht unter Notes, der Skip davor traf sie versehentlich) The increment needs a kind of content the guide does not cover (a new page structure, screen, component or kind
      of exercise): load skills `lernapps-explainer-design` and `lernapps-exercise-patterns`. Else skip this task.
- [x] **Checkpoint:** research. Show in plain words: the new competencies by chapter, the didactic approach, the
      scope, every "(guess)", the sources and what is unchecked. Stop and wait. Changes: change them, then ask again.
      Creator: Ja, das Vorgehen passt. Fach- und Anzeigefehler zuerst beheben, mit Test; Begriffe der Übungen auf der Seite einführen oder ersetzen; Geschichte erklärt die Bedienung, nicht nur die Historie. (Orchestrator)

### Answers

- Auftrag (Orchestrator für den Owner, autonom): schwerere Übungen, Komponenten mit Geschichte einführen, Komponenten gleich nutzen (Liste in `app-content`), nichts Ungenutztes, fremder Laientest und Fachprüfung, Funde in `.vibe/laientest.md` „Runde 2“.
- Nachträge des Orchestrators: Übungs-IDs bleiben bei neuer Art; jede Falle lehrt die Seite vorher; mehrere naive Löser je Generator, jeder ≥ 70 % falsch; keine feste Antwort und nicht die größte Zahl über 30 %; generierte Auswahl braucht mindestens 4 etwa gleich oft richtige Antworten.
- Klassenstufen, Bausteine, Aussehen: unverändert aus Runde 1.

## Plan

<!--
- Map the new content onto the app with the guide's patterns. The creator confirms the plan in one read.
- After the yes you work on your own.
-->

### Tasks

- [x] Load skill `lernapps-content-growth`. Add the tasks of Code as slices, one per competency, in the guide's
      order, one call each: `npx --no -- lernapps plan add --at slices "<task>"`. Say in each which sub-agent may
      write it in parallel, if any.
- [x] Write "Content method": the guide's patterns, figures and components per slice. Anything new: map it as skill
      `lernapps-explainer-design` says, and say why the guide's patterns do not fit.
- [x] Draw a sketch of each new component or interactive exercise, in `.vibe/sketches/`.
- [x] Show the creator, short: goal, new competencies by chapter, slices; in plain words what learners see and do and
      what is new. At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Plan und Inhaltsmethode: Ja, bau so. Nach Slice 2 Checkpoint Musterseite mit Screenshots, Laientest und Fachprüfung; Slice 1: jede betroffene Komponente bei 360 px mit 5 Seeds ansehen. (Orchestrator)

### Content method

- Muster und Komponenten des Leitfadens bleiben (`Feldbild`, `Elementarmagnete`, `Spule`, `MotorGenerator`, `Induktion`, `Trafo`, `Zeigerinstrument`; Aufgaben `FeldAufgabe`, `SpuleAufgabe`, `MotorAufgabe`, `InduktionAufgabe`; `generated` mit Datendateien). Nichts Neues an Komponenten, nur Erweiterungen.
- Geschichte je Komponente beim ersten Einsatz, im Block vor der Komponente: erst die Lage aus dem Alltag (wer, wo, was passiert), dann was man sieht, dann was man bedient, und die Geschichte nennt die Bedienung („du hältst den Kompass …: zieh ihn …“). Erste Einsätze: `Feldbild` permanentmagnete; `Elementarmagnete` elementarmagnete-modell; `FeldAufgabe` magnetfeld-feldlinien; `Spule`, `SpuleAufgabe` magnetwirkung-strom; `MotorGenerator`, `MotorAufgabe` elektromotor; `Induktion`, `Zeigerinstrument`, `InduktionAufgabe` elektromagnetische-induktion; `Trafo` transformator.
- Liste je Komponente im Leitfaden: Name, Bedienung, Begriffe, Beschriftung, Seite der Einführung. Gleiche Knopf- und Legendentexte überall (z. B. immer „Spitze = Nordpol der Nadel“, „Eisenkern“).
- Nichts Ungenutztes: je Seite nur die `stellbar`-Knöpfe und Legenden, die Text oder Übung nutzt.
- Übungen: mehrteilige Auswahl statt 2 oder 3 Antworten (Optionen kombinieren zwei Teile, z. B. „linkes Ende: Nordpol, rechtes Ende: Südpol“); true-false wird `single-choice` mit vier gleich gebauten Aussagen (Übungs-ID bleibt).
- Lernhandlung je Figur unverändert aus Runde 1 (siehe Plan 01); Voraussetzungen und Recap-Seiten unverändert.

## Code

<!--
- Build locally on the branch, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
- What you cannot decide: choose, write it under "Key decisions" with "(guess)", go on.
- The creator asks for a change: say your reading in one sentence first.
-->

### Tasks

- [x] (skipped: Branch runde-2 nach Auftrag des Orchestrators, Plan dort committet) `git switch -c increment/<NN>-<short name>` from `main`. Commit this plan on it.
- [x] Load skill `lernapps-cli`. Update the app as its section "Update" says. Commit the update alone and fix its
      findings before any content. The update replaces the `lernapps-*` skills: read again those you use.
- [x] Load skill `lernapps-explainer` and the content guide.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Grundlage (allein, kein Sub-Agent: gemeinsame Komponenten): Fachfehler trafo-strom-windungen und trafo-messbereich; Anzeigefehler Feldlinien (Hufeisen, Erde, Spule, Draht), Nadeln auf Schrift, Generator im Stand, Spule mit Schalter, Kompass im Bild, Screenreader-Texte; gemeinsamer Test test/naiv-mehrfach.test.ts (mehrere naive Löser je Art und Block, feste Antwort und größte Zahl höchstens 30 %); naiv(task) aus dem Sichtbaren in allen Aufgabenkomponenten
- [x] permanentmagnete (allein): Geschichte für Feldbild und Kompass, Knopf Magnet umdrehen genutzt, kette-aus-drei-magneten mit größerem Vorrat und gefragtem Ende, Auswahlfragen schwerer; danach fremder Laientest und Fachprüfung dieser Seite (erste überarbeitete Seite Kapitel 1)
- [x] elementarmagnete-modell, magnetfeld-feldlinien, erdmagnetfeld-kompass (allein): Geschichten für Elementarmagnete und FeldAufgabe, pol-beim-streichen mehrteilig mit 4 Antworten, true-false zu Auswahl, Optionen gleich lang, Rückmeldungen ohne Lösung
- [x] magnetwirkung-strom und Recap (allein): Geschichte Ørsted für Draht und Spule mit Bedienung, staerkster-magnet gegen 'Kern zuerst', pol-aus-nadel mit 4 Antworten, strom-aus-nadeln mit mehr Fällen; danach Laientest der Seite
- [x] magnetfeld-spule und elektromotor (allein): Geschichte für MotorGenerator und MotorAufgabe, kraft-auf-leiter mit gefragter Größe, Optionen und Rückmeldungen; danach Laientest von magnetfeld-spule
- [x] elektromagnetische-induktion, generator, transformator, stromversorgung und Recap (allein): Geschichten für Induktion, Trafo, Zeigerinstrument; induktion-faktor, umdrehung-aus-kurve, drehzahl-fuer-frequenz, trafo-*, verlust-prozent mit Vorrat >= 67 und gegen Dreisatz; Kurve und Netzbegriffe auf der Seite; danach Laientest von elektromagnetische-induktion
- [x] Fremder Laientest und Fachprüfung der ganzen App auf dem neuen Stand; Funde in .vibe/laientest.md Runde 2; beheben
<!-- tasks: slices (7 added): one per competency, as written in Plan -->
- [x] A new pattern: load skill `lernapps-learner-check`, do its learner check on the page. Fix what it finds.
- [x] A new pattern: do the subject check of skill `lernapps-learner-check` on the page. Fix what it finds.
- [x] **Checkpoint:** the pattern page, after the first slice. Show it to the creator. A new pattern: ask whether
      the others may follow it, and wait.
      Creator: Musterseite: Ja, die übrigen Seiten folgen diesem Muster; zuerst Fachfehler der Löffel-Aufgabe beheben (Orchestrator)
- [x] Update the content guide so that it describes the app as it is now (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every changed screen, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.

## Commit

<!--
- Publish with the creator's yes. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
-->

### Tasks

- [x] (skipped: Die App hat keine Selbsteinschätzung (Entscheidung der ersten Version)) If pages or exercises changed, load skill `lernapps-explainer-self-assessment` and update the self-assessment
      as it says. Commit.
- [x] Load skill `lernapps-github`. Push the branch, open the preview pull request and see its checks to green, as it
      says.
- [ ] **Checkpoint:** publish. Show what the increment adds and the preview link. Ask whether it may go online. Stop
      and wait for the yes.
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says: the pull request squash-merged into
      `main`, the run of `Pages` watched to its end.
- [ ] Open the address the job `deploy` printed and confirm the new content. Never use a derived address.
- [ ] The app is listed and its entry changes (school years, summary): load skill `lernapps-listing` and write the
      changed entry. Else skip this task.
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it. A push of only `.vibe/` publishes nothing.
- [ ] The entry changed: open the pull request to the catalog as skill `lernapps-listing` says, without asking first,
      and see it to "bestanden". Else skip this task: `npx --no -- lernapps plan skip "entry unchanged"`.
- [ ] **Checkpoint:** list. Tell the creator the result: the pull request and its result, or, when the entry did not
      change, that the catalog takes over the app by itself. Tick it with their reply.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

## Retrospective

<!-- At the end of Commit. Facts, short, no names. Read by review and evals. -->

### Phases reached

Bis Commit: Recherche, Plan und Musterseite vom Orchestrator bestätigt; PR #3 offen, Checks grün; Checkpoint „Veröffentlichen“ gestellt, nicht gemergt.

### Creator turns after the plan

Vier Nachrichten des Orchestrators nach der Bestätigung: Musterseite freigegeben mit einem Fachfehler (Löffel-Aufgabe); Hinweis auf gesperrte Eingaben nach falscher Antwort (geprüft, nicht betroffen); Textalternativen für Bildschirmleser (nachgetragen); Fortsetzen nach dem Limit.

### Where I had to guess

- Lage der Lösung reihum nach der Nummer statt zufällig, damit keine feste Stelle über 30 % kommt.
- `staerkster-magnet` mit feineren Werten (6 bis 24 Windungen, 0,5 bis 2 A) als die Knöpfe der Spule.
- `trafo-art` und `trafo-strom-windungen` in `trafo-sekundaerspannung` zusammengelegt (keine Tutorregel nennt die IDs).
- `kraft-auf-leiter` (8 Fälle) und `umdrehung-aus-kurve` (35) bleiben unter 67 Aufgaben; mehr Fälle gibt der Aufbau nicht her.
- Die Einheit einer `generated`-Antwort liest keinen Platzhalter; bei gemischten Einheiten steht sie im Aufgabentext.
- Der Plan-Skip „Didaktik und Umfang“ traf versehentlich eine erledigte Aufgabe; die Notizen stehen unter „Notes“.
