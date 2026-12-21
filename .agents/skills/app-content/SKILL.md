---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

Explainer „Magnete, Motor, Generator“ (Physik, Strang `physik/elektrizitaetslehre`), Issue lernapps/apps#353, Epic #376.
Deutsch, nur ein Sprachbaum. Erste Version: 11 Bausteine der Karte in vier Kapiteln, dazu zwei Wiederholungsseiten.

## Curriculum

- Deutschland, Sekundarstufe I, Klassen 5 bis 10. Die Karte `https://lernapps.net/apps/map/physik.json` gibt Stufe und
  Reihenfolge; `map/physik.yaml` nennt KMK, HE, BY, NW je Baustein. Ein Lehrplan wird nicht gebraucht.
- Magnete (5-6), Strom und Magnetismus (7-8), Spule, Motor, Induktion, Generator, Trafo, Netz (9-10).
- Stromrichtung: technische Stromrichtung (von Plus nach Minus), Rechte-Hand-Regel: Daumen = Strom, Finger = Feld.
  Jede Seite, die sie braucht, sagt das.

## Competencies

Eine Seite je Baustein, Ordner = Kapitel, Seiten-ID = Baustein-ID. Reihenfolge in `src/app.yaml`: magnete,
strom-magnetismus, spule-motor, induktion.

1. `magnete` (5-6): permanentmagnete, elementarmagnete-modell, magnetfeld-feldlinien, erdmagnetfeld-kompass (Feldbild-Muster: `magnetfeld-feldlinien`)
2. `strom-magnetismus` (7-8): `das-brauchst-du` (Recap einfacher-stromkreis), magnetwirkung-strom
3. `spule-motor` (9-10): magnetfeld-spule, elektromotor
4. `induktion` (9-10): `das-brauchst-du` (Recap spannung, gleich-wechselstrom, elektrische-leistung),
   elektromagnetische-induktion, generator, transformator, stromversorgung

Nicht hier geübt: `einfacher-stromkreis`, `spannung`, `gleich-wechselstrom` (lernapps/elektrizitaet),
`elektrische-leistung` (lernapps/physik-elektrizitaet-9-10). `magnetwirkung-strom` steht auch in lernapps/elektrizitaet
(live) und wird hier als eigenes Kapitel noch einmal geübt.

## Content structure

- Eine Seite hat die Abschnitte `einstieg` (etwas ansehen oder tun), `erklaerung` (Text, Figur, „Merke“), bei Bedien-
  komponenten `ausprobieren`, und `uebung` (mindestens vier Übungen verschiedener Art, vom Wiedererkennen zur neuen
  Lage; mindestens ein `generated`-Block oder eine Aufgabenkomponente, mindestens eine Frage mit Optionen).
- Kein Text über 350 Wörter; höchstens vier Textblöcke hintereinander; Figur oder Übung unter den ersten vier Blöcken.
- Du-Form, kurze Sätze, Alltag der Klasse.

## Terminology

- Nordpol und Südpol eines Magneten („N“, „S“); Kompassnadel; Feldlinie; Eisenfeilspäne; Elementarmagnet; Spule,
  Windung, Eisenkern; Elektromagnet; Kommutator (der Umpoler im Motor); Induktion; Wechselspannung; Transformator mit
  Primärspule und Sekundärspule.
- Fachlich festgelegt: Der geografische Nordpol der Erde ist ein magnetischer Südpol. Feldlinien und Elementarmagnete
  sind Modelle (jede Seite, die sie nutzt, sagt in einem Satz, wo das Modell endet). Ein Trafo arbeitet nur mit
  Wechselspannung.
- Gemieden: „Magnetismus verbrauchen“, „der Strom wird erzeugt“ ohne „aus Bewegung“, „Plus- und Minuspol“ eines Magneten.

## Exercise patterns

Harte Bedingung des Owners (Regel `exercise-needs-the-page` wie ein Fehler):

- Keine Übung, auch nicht die erste, ist aus Alltag, Titel oder absurden Optionen lösbar. Falsche Optionen und
  `mistakes` sind echte Fehlvorstellungen; alle Optionen sind ähnlich lang; Werte liegen nah beieinander.
- Zu jedem `generated`-Block gehört ein naiver Löser in `test/naiv/<kapitel>.ts` (Standardexport: Block-ID → Löser,
  Alltagsregel als Kommentar); `test/naiv.test.ts` verlangt mindestens 70 % falsche Antworten auf den Seeds 1 bis 67
  und schlägt fehl, wenn ein Block keinen Löser hat. Aufgabenkomponenten testen ihre `naiv`-Funktion selbst.
- Gibt es eine Zeichnung, stehen die Werte nicht im Aufgabentext. Messgeräte zeigen Zeiger und Skala, nie den gesuchten
  Wert als Zahl. Die Rückmeldung nach falscher Antwort nennt den Fehler und den Weg, nie das Ergebnis.
- Laientest: frischer Prüfer, kennt nur die Karten-Voraussetzungen und den Alltag, Bericht `.vibe/laientest.md`.

| Muster | Form | Fest | Variabel |
|---|---|---|---|
| Pole aus Nadeln | `FeldAufgabe` (art `pol`) | Magnet oder Spule unter einer Abdeckung, Nadeln neben den Achsen | Lage, Richtung, Magnetform, Verschiebung |
| Nadel an einem Punkt | `FeldAufgabe` (`nadel`, `erde`) | beschrifteter Magnet oder die Erde, Punkt P mit acht Richtungsstrichen | Form, Drehung, Ort von P |
| Strom aus Nadeln | `FeldAufgabe` (`strom`) | zwei Drähte, Erdfeld nach oben | Richtung des Stroms je Draht |
| Spulenpole, Elektromagnet, Pol aus Nadelausschlag | `SpuleAufgabe` (`pol`, `elektromagnet`, `ablesen`) | Spulen mit Pfeilen, vier Aufbauten, Nadel unter der Spule | Wickelrichtung, Windungen, Strom, Kern |
| Kraft auf einen Leiter, Dauer einer Umdrehung | `MotorAufgabe` (`kraft`, `kurve`) | Leiter zwischen Polen; Spannungskurve | Pole, Stromrichtung; Kommutator oder Ringe, Periode |
| Ausschlag vorhersagen | `InduktionAufgabe` | vier Aufbauten aus Spule und Magnet | Windungen, Magnetstärke, Dauer, Pol voran |
| Rechnen mit Windungen, Leistung, Messbereich | `generated` | Aufbau, Formel, Einheit | Werte aus `src/data/trafos.yaml`, `mistakes` je Fehlvorstellung |
| Pole und Regeln anwenden | `generated` mit Datendatei | Kette aus drei Magneten, Streichen eines Nagels | `src/data/ketten.yaml`, `src/data/streichen.yaml` |
| Fehlvorstellung | `single-choice`, `multiple-choice`, `true-false`, `matching` | Frage aus der Stufe | Optionen mit `info`, alle ähnlich lang |

## Figures

- Alle Figuren sind Komponenten aus `src/components/` (SVG mit den Farbvariablen des Explainers, keine eigenen Farben;
  Bedeutung durch Form, Strich und Beschriftung) oder `src/images/stromnetz.svg` (eigene Zeichnung, CC0). Ohne
  JavaScript stehen `nojs` und `describe`.
- Pole: ausgefüllt = Nordpol („N“), nur umrandet = Südpol („S“), am Magneten und an der Nadel gleich. Ein Bild nennt
  das in seiner Legende.
- Rechenkerne ohne Zufall und ohne Uhr, Anzeige und Prüfung rechnen mit demselben Code: `Magnet.ts` (Felder aus
  Kreisströmen nach Biot und Savart, Feldlinien, Fluss, Induktion), `Spule.ts` (Elektromagnet), `Elementar.ts`,
  `MotorSim.ts` (Schleife im Feld), `Induktion.ts`, `Trafo.ts`.
- Anzeigekomponenten, zum Ausprobieren, mit `nojs` (Props im Kopfkommentar jeder `.vue`): `Feldbild` (Stab, Hufeisen,
  Spule, Drähte, Erde; Nadeln, Eisenfeilspäne, Feldlinien; Kompass zum Führen), `Spule` (Elektromagnet mit
  Büroklammern und Kompass), `Elementarmagnete`, `MotorGenerator` (Motor mit Kommutator oder Schleifringen, Generator
  mit Zeigergerät), `Induktion` (Magnet ziehen, Zeiger in Echtzeit), `Trafo` (Windungen, Messbereich),
  `Zeigerinstrument` (Skala mit Zeiger, nie eine Zahl für den Wert).
- Aufgabenkomponenten (senden `answer`; jede `art` hat einen naiven Löser `naiv`, der im Test auf mindestens 70 % der
  Seeds 1 bis 67 falsch liegt): `FeldAufgabe`, `SpuleAufgabe`, `MotorAufgabe`, `InduktionAufgabe`.
- Echtzeit: Animationen laufen mit der Uhr (`performance.now()`), nie schneller als die Wirklichkeit: Streichen 4 s
  (`Elementar.ts`), Durchgang des Magneten 1,5 oder 4 s (`Induktion.ts`), Motor und Generator mit festem Schritt
  (`MotorSim.ts`), Stoß bei Gleichspannung (`Trafo.ts`). Tests: `Elementar.test.ts`, `Induktion.test.ts`,
  `MotorSim.test.ts`, `Trafo.test.ts`. Bei `prefers-reduced-motion` steht ein Standbild; der Regler „Stellung“ stellt
  Motor und Generator von Hand.
- Die Zahlen einer Aufgabe mit Zeichnung stehen in der Zeichnung (Windungen, Ampere, Dauer), nicht im Aufgabentext.
- Schrift: mindestens 12,6 Einheiten in den 330 Einheiten breiten Bildern (bei 360 px sind das etwa 11 Pixel).
- Jede Komponente bleibt unter 20 kB gzip.

## Components: Bedienung, Begriffe, Beschriftung

Jede interaktive Komponente wird beim ersten Einsatz mit einer kleinen Alltagsgeschichte eingeführt (wer, wo, was
passiert), danach: was man sieht, was man bedient. Spätere Seiten nennen dieselben Knöpfe und Wörter. Eine Seite
schaltet nur die `stellbar`-Knöpfe frei und zeigt nur die Legenden, die ihr Text oder ihre Übung nutzt.

| Komponente | Bedienung | Begriffe | Beschriftung im Bild | Einführung (Geschichte) |
|---|---|---|---|---|
| `Feldbild` | Kompass ziehen (Maus, Finger, Pfeiltasten); Knöpfe „Kompassnadeln“, „Eisenfeilspäne“, „Feldlinien“, „Stabmagnet“, „Hufeisenmagnet“, „Magnet umdrehen“, „Strom einschalten/ausschalten“, „Strom umkehren“ | Nordpol, Südpol, Kompassnadel, Nordpol der Nadel, Feldlinie, Eisenfeilspäne, Äquator | „N“ ausgefüllt, „S“ umrandet; Legende „ausgefüllte Spitze = Nordpol der Nadel“; „geografischer Nordpol/Südpol“; gestrichelte Linie = Äquator; Draht mit Punkt (aus dem Bild) oder Kreuz (in das Bild) oder Nummer | `magnete/permanentmagnete` (Wanderkompass um einen Magneten auf dem Tisch) |
| `FeldAufgabe` | eine Option wählen | wie `Feldbild`; „Punkt P“, „acht Richtungen“ | Legende „Die acht Striche um P sind die acht Richtungen.“; graue Abdeckung mit „?“ | `magnete/magnetfeld-feldlinien` |
| `Elementarmagnete` | „Mit dem Nordpol streichen“, „Schütteln“, „In der Mitte durchbrechen“ | Elementarmagnet, Modell | „Ausgefüllte Hälfte = Nordpol“; „Stück: grau = Nordpol, gestrichelt = Südpol“ | `magnete/elementarmagnete-modell` |
| `Spule` | Knöpfe „0 A“, „1 A“, „2 A“, „6/12/24 Windungen“, „Eisenkern einsetzen/entfernen“, „Batterie umpolen“ | Spule, Windung, Stromstärke in A, Eisenkern, Elektromagnet, Schalter | „Batterie“, „Schalter zu/offen“, „Norden“, „gestrichelt: Eisenkern“, „N“/„S“ an den Enden; Marke „A“/„B“ in Aufgaben | `strom-magnetismus/magnetwirkung-strom` |
| `SpuleAufgabe` | eine Option oder Kästchen wählen | wie `Spule`; Rechte-Hand-Regel (pol) | Buchstaben A bis D; Windungen, A, „mit Eisenkern/ohne Kern“ | `strom-magnetismus/magnetwirkung-strom` |
| `MotorGenerator` | „Motor starten“/„Kurbel drehen“/„Anhalten“, Regler „Stellung“, Regler „Drehzahl“, „Batterie umpolen“, Umpoler „Kommutator“/„Schleifringe“ | Leiterschleife, Kommutator, Schleifringe, Bürste, Drehzahl (Umdrehungen je Sekunde), Kraft | „A“, „B“, „F“, „Batterie“, „Magnetfeld: vom Nordpol zum Südpol“, „zum Messgerät“, Voltmeter | `spule-motor/elektromotor` |
| `MotorAufgabe` | eine Option wählen | Kraft, Drei-Finger-Regel; Spannungskurve, Buckel, Umdrehung | „Punkt: Strom auf dich zu. Kreuz: Strom von dir weg.“; „Generator mit Kommutator/Schleifringen“, „Spannung in V“, „Zeit in s“ | `spule-motor/elektromotor` (kraft), `induktion/generator` (kurve) |
| `Induktion` | Magnet ziehen (Maus, Finger, Pfeiltasten); „Langsam hindurchführen (4 s)“, „Schnell hindurchführen (1,5 s)“, „In die Spule schieben und anhalten“, „Zurück an den Anfang“, „Magnet umdrehen“, Windungen, Stärke | Induktion, Spannung, Ausschlag, Nordpol voran | „Zeiger rechts: Nordpol fährt voran hinein“, „Mitte der Spule“, Voltmeter | `induktion/elektromagnetische-induktion` |
| `InduktionAufgabe` | eine Option wählen | wie `Induktion` | Windungen, „starker/schwacher Magnet“, „Durchgang in … s“, „Nordpol/Südpol fährt voran“ | `induktion/elektromagnetische-induktion` |
| `Trafo` | Knöpfe Windungen primär und sekundär, Spannung U₁, „Wechselspannung“/„Gleichspannung“, Messbereich | Transformator, Primärspule, Sekundärspule, Eisenkern, Messbereich, Anschlag | „Eisenkern“, „Voltmeter“, „Der Zeiger steht am Anschlag …“ | `induktion/transformator` |
| `Zeigerinstrument` | keine (Teil von `Induktion`, `MotorGenerator`, `Trafo`) | Zeiger, Skala, Messbereich, Null in der Mitte | höchstens fünf Zahlen, Einheit unter der Nabe, nie der Wert als Zahl | mit `Induktion` |

## Sources

Karte `map/physik.yaml` (Quellen KMK, HE, BY, NW stehen dort je Baustein). Keine Fremdbilder, keine Zitate.

## Adding a chapter or round

1. Baustein-ID und „Ich kann“-Satz aus `https://lernapps.net/apps/map/physik.json` nehmen; ein fehlender Baustein geht
   als Vorschlag an `lernapps/apps`.
2. Ordner `src/<kapitel>/` mit `chapter.yaml` anlegen, in `src/app.yaml` eintragen.
3. Seite nach dem Muster der Seite `src/magnete/magnetfeld-feldlinien.yaml` (Figur, Erklärung, Übung mit Komponente), `competencies: [<id>]`; Wiederholungsseiten wie `src/induktion/das-brauchst-du.yaml` (`recap`).
4. Fehlt eine Szene oder Aufgabenart, die Komponente und ihren Test erweitern.
5. Test mit naivem Löser für jeden neuen `generated`-Block, dann `npx --no -- lernapps check`, Laientest, Commit.

## Rules learned from mistakes

Aus lernapps/physik-bewegung-kraft (Laientest, Issue #2 dort):

- Rechenaufgaben aus Alltagsformeln löst ein Laie ohne die Seite. Aufgaben prüfen darum die Darstellung und
  Fehlvorstellungen; reine Divisionen sind kein Beleg.
- Ein Boolean-Prop ohne Wert ist in Vue `false`: Schalter, die standardmäßig an sein sollen, heißen negativ (`ohneKnopf`).
- Ein Aufgabentext nennt die Zahlen nicht, wenn sie in der Zeichnung stehen.
- Überlappende Beschriftungen bei 360 px prüfen, für jede Komponente mit mindestens fünf Seeds, mit einem Skript, das die Rechtecke der `text`-Elemente schneidet.
- Optionen einer Frage sind alle ähnlich lang und gleich gebaut; die richtige ist weder die längste noch die einzige genaue.
- Ein Wort für eine Sache: „Nordpol der Nadel“, nie „Nordspitze“ oder „Nordseite“.
- Zeigerinstrumente haben höchstens fünf Zahlen auf der Skala, sonst überlappen sie.
- Ein Boolean-Prop, der standardmäßig an sein soll, heißt negativ (`ohneKraefte`, `ohneKlammern`): ein fehlender Boolean ist in Vue `false`.
- Der Fluss in `Magnet.ts` wird durch eine Windung berechnet, die innerhalb der Ringe des Magneten liegt, und geglättet: Ein Ring genau in der Ebene der Windung machte das Feld dort singulär.
