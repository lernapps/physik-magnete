# Laientest und Fachprüfung

Prüfer: frische Sub-Agenten, die den Code nicht geschrieben haben und die Seiten nur im Browser benutzen (Playwright, 1280 und
360 px). Sie lösen zuerst nur die Übung (5 Nummern je Aufgabe), lesen danach die Seite. Rohberichte: `/tmp/laie-magnete3/bericht.md`
(Kapitel 1), `/tmp/laie-magnete4/bericht.md` (Kapitel 2 bis 4); sie gehören nicht ins Repo.

Dazu zwei Prüfungen, die ein Skript macht: Schrift mindestens 11 Pixel und keine überlappenden `text`-Elemente bei 360 px, für die
elf Aufgabenkomponenten mit den Nummern 1 bis 5 (`overlap.mjs`), und die kleinste Schrift jeder Figur (`fontcheck.mjs`).

## Runde 1: Kapitel 1 (vier Seiten), Stand der Seiten nach der Musterseite

Funde:

1. **Anzeige:** Legende und Beschriftungen waren bei 360 px nur 10,3 Pixel groß (Bilder von 330 Einheiten Breite haben bei 360 px den
   Maßstab 0,9). Jetzt mindestens 12,6 Einheiten, gemessen 11,3 Pixel. Das Zeigerinstrument hatte überlappende Zahlen (−6, −4, −2) und
   die Einheit lag auf der „0“: Skala mit höchstens fünf Zahlen, Einheit unter der Nabe. Der Punkt P der Erd-Aufgabe verdeckte die
   Beschriftung „geografischer Nordpol“: Punkte nur noch außerhalb der Beschriftungen und nicht am Äquator.
2. **Optionen, die man an der Form erkennt:** `beide-pole-angezogen` (einzige Option mit Stoffnamen), `magnet-zerbrechen`,
   `spaene-oder-nadeln` (längste und einzige genaue), `heisser-magnet`, `modell-grenze`: Optionen gleich lang und gleich gebaut,
   die falschen sind echte Fehlvorstellungen („jeder Elementarmagnet wird schwächer“, „die Späne zeigen die Stärke nicht“).
3. **Gegenstände sortieren** löste ein Laie nach „sieht nicht nach Eisen aus“. Jetzt nennt die Seite 1-Cent- und 50-Cent-Münze, und die Übung
   fragt danach: Das weiß man nicht aus dem Alltag.
4. **Rückmeldung ohne Hinweis** („Leider nicht richtig. Lies dazu noch einmal …“) bei den beiden `generated`-Aufgaben mit Auswahl:
   `mistakes` mit der häufigsten falschen Antwort (gleiche Pole ziehen sich an; derselbe Pol am Abhebeende) und eigener Rückmeldung.
5. **Wörter:** „Nordseite“, „Nordspitze“ und „Nordpol der Nadel“ waren drei Namen für eine Sache; jetzt überall „Nordpol der Nadel“. Eine
   Grammatikfehler-Zeile („Für das linken Ende“) ist behoben. „Feldlinien“ steht jetzt mit einer kurzen Erklärung vor dem ersten Knopf.
6. **Figur Elementarmagnete:** Der Zusammenhang „alle Nordpole links, also links der Nordpol des Stücks“, der graue Balken und die
   gestrichelte Seite sowie der ausgegraute Knopf „Durchbrechen“ waren unerklärt; „S“ und „N“ berührten sich nach dem Durchbrechen. Jetzt
   steht es im Text und in der Legende, und die Buchstaben haben Abstand.
7. **Erd-Aufgabe:** Die Rückmeldung „gilt nur nahe dem Äquator“ widersprach sich bei einem Punkt nahe dem Äquator. Punkte liegen jetzt nie
   am Äquator, der Text sagt „genau am Äquator“.
8. **Nadeln auf der Achse** der Pol-Aufgabe verrieten den Nordpol, weil dort alle Spitzen in dieselbe Richtung zeigen: Die Nadeln auf den
   beiden Achsen entfallen, die Pole lassen sich nur mit der Regel „die Spitze zeigt zum Südpol“ ablesen. In der Nadel-Aufgabe sind die
   acht Richtungen mit Strichen um P markiert.

Bewusst belassen, mit Begründung:

| Aufgabe | Grund |
|---|---|
| `kette-aus-drei-magneten` (schwacher Fund: „gleiche Pole stoßen ab“ kennt man vom Kühlschrank) | Der Baustein `permanentmagnete` ist genau diese Regel. Die Aufgabe prüft sie über drei Schritte und gibt einen Fehler mit eigener Rückmeldung; reine Wiedergabe der Regel steht nicht in der Übung. |
| `pol-unter-abdeckung`, `nadel-am-punkt`, `spitze-zum-nordpol` (mit der Regel von Seite 1 lösbar) | Der Laie hatte Seite 1 gelesen. Ohne sie liegt die Alltagsregel „die Spitze zeigt zum Nordpol“ falsch, und die Aufgaben sind genau dafür gebaut (der naive Löser liegt in 100 % der Aufgaben falsch). |
| `true-false`-Aufgaben (50 % Rateanteil) | Jede Seite hat mindestens drei weitere Aufgaben ohne Rateanteil über 33 %; die Behauptungen sind Fehlvorstellungen der Stufe. |

## Runde 1, zweiter Teil: Kapitel 2 bis 4 (Strom und Magnetismus, Spule und Motor, Induktion, Generator, Trafo, Netz)

Funde und was daraus wurde:

1. **Die Nummern 1 bis 5 jeder Aufgabe waren fast gleich.** Der Zufall (`zufall` in `Magnet.ts`) gab für benachbarte Nummern ähnliche erste Zahlen:
   `strom-aus-nadeln` hatte in fünf Nummern viermal denselben Draht 1, `kraft-auf-leiter` dreimal dieselbe Richtung. Die Nummer wird jetzt
   verwürfelt und die ersten sechs Zahlen verworfen; die Lösung von `staerkster-magnet` steht gleichmäßig auf allen vier Plätzen.
2. **Ohne die Seite gelöst (starke Funde), jetzt ersetzt:**
   - `induktion-faktor` (Faktor Windungen mal Faktor Tempo): jetzt mit der Zeit des Durchgangs statt „mal so schnell“ (4 s gegen 1, 2 oder 8 s); die Seite
     lehrt, dass kürzere Zeit mehr Spannung heißt.
   - `drehzahl-fuer-frequenz` (die Antwort war immer die Zahl der Frage): jetzt Schleifringe und Kommutator aus `src/data/generatoren.yaml`; beim Kommutator
     ist die Zahl der Buckel doppelt so groß wie die der Umdrehungen. Das weiß man nur von der Seite.
   - `trafo-windungen` und `trafo-strom` (Dreisatz und P = U · I aus dem Vorwissen): ersetzt durch `trafo-art` (Gleichspannung oder Wechselspannung,
     `src/data/trafos-art.yaml`) und `trafo-strom-windungen` (der Strom aus den Windungen, ohne die Spannungen). `trafo-messbereich` bleibt, weil der
     Messbereich zur Zeigeranzeige gehört; `trafo-sekundaerspannung` bleibt als die Rechnung des Bausteins (Beleg siehe unten).
   - `leitungsstrom` (P = U · I mit der Umrechnung im Text) entfällt; `verlust-prozent` nennt die Quadratregel nicht mehr im Text: Sie steht nur auf der Seite.
3. **`staerkster-magnet` mit „mehr = stärker“ lösbar:** Der Stärkste liegt jetzt nie bei den meisten Windungen und nie bei den meisten Höchstwerten;
   den Kernfaktor 3 kennt man nur von der Seite. Die Zeichnung nennt die Werte, der Text nicht.
4. **`spulen-pole` hatte nur zwei Gruppen** (gleiche Pfeile), also 50 % Raten: drei Spulen, vier Antworten (Teilmengen), darunter die Antwort mit der falschen Hand.
5. **`pol-aus-nadel` nannte „0 A“ in der Zeichnung:** Die Werte stehen dort nicht mehr; ohne Strom zeigt nur die ruhende Nadel das.
6. **`kraft-auf-leiter`:** Die Rückmeldung „genau die Gegenrichtung“ verriet bei zwei vertretbaren Antworten die Lösung. Sie sagt jetzt, die Hand oder die
   Reihenfolge der Finger prüfen. Die Unterschrift lag über dem unteren Magneten; das Bild ist höher.
7. **`groesster-ausschlag`:** Welcher Pol vorn fährt, war an der Zeichnung nicht klar abzulesen („N S →“). Jetzt steht „Nordpol fährt voran“ im Aufbau. „Fluss“ kam
   in der Rückmeldung vor und nicht im Text: Das Wort entfällt.
8. **Wörter und Sätze:** „Elementarmagnete“, „Umlaufsinn“, „Drehmoment“ und „Hebelarm“ stehen jetzt erklärt; der Umpoler (Halbringe, Ringe, Bürsten) ist im Text
   benannt; „die Spannung fließt“ heißt „der Strom würde fließen“; der Satz zu „waagerechte Schleife, größte Spannung“ sagt, warum; „1 Büroklammern“ ist behoben;
   „Beide Zeigergeräte haben nur eine Skala“ ist umformuliert; die Knöpfe für U₁ und den Messbereich heißen verschieden; die Formel erklärt n₁ und n₂.
9. **Anzeige:** Beim Motor stand nach „Anhalten“ noch die alte Drehzahl; beim Draht ohne Strom stand das Bild leer: ein Satz erklärt es jetzt; der Messbereich-Zeiger
   steht bei zu kleinem Bereich am Anschlag und sagt es.
10. **Echtzeit:** gemessen mit `performance.now()` und Bildvergleich: Durchgang des Magneten 4 s und 1,5 s, Motor etwa 1,2 Umdrehungen je Sekunde, Generator mit der
    gewählten Drehzahl, danach jeweils ein Standbild. Die Tests `Induktion.test.ts`, `MotorSim.test.ts`, `Elementar.test.ts` und `Trafo.test.ts` prüfen die Echtzeit.

Bewusst belassen, mit Begründung:

| Aufgabe | Grund |
|---|---|
| `strom-aus-nadeln` (schwacher Fund: Muster „gleich oder spiegelbildlich“, dann 50 % Raten) | Ob zwei Drähte gleich oder entgegengesetzt strömen, liest man an den Nadeln ab. Welche der beiden Richtungen „aus dem Bild“ ist, sagt nur die Rechte-Hand-Regel von der Seite. Der naive Löser (beide verkehrt) liegt in 100 % der Aufgaben falsch. |
| `trafo-sekundaerspannung` (Dreisatz) | Der Baustein `transformator` verlangt, die Spannungen zu berechnen. Die Seite legt die Richtung der Formel (n₂ im Zähler) fest; die Rückmeldung nennt den häufigsten Fehler (verkehrtes Verhältnis). Das Wissen steht daneben in `trafo-art` und `trafo-strom-windungen`. |
| `trafo-messbereich` | Der Messbereich gehört zum Ablesen des Zeigergeräts. Der Laie kommt mit Dreisatz zum Ziel; der Messbereich selbst (Zeiger am Anschlag, möglichst weit ausschlagen) ist die Geräteregel der Seite. |
| `pol-aus-nadel` (n=1..4 mit dem Wissen aus Kapitel 1 lösbar) | Die Aufgabe wendet an, was Kapitel 1 lehrt (die Nadelspitze zeigt zum Südpol); der Baustein `magnetwirkung-strom` setzt `permanentmagnete` voraus. |
| `verlust-prozent` | Der Weg („Strom wird 1/k, Verlust 1/k²“) braucht die Quadratregel der Seite; ohne sie ist 100 : k die Antwort, und die liegt in 100 % der Aufgaben falsch. |
| Wiederholungsseiten `das-brauchst-du` | Wiederholung: bis zu zwei Aufgaben erlaubt, sie dürfen das Vorwissen prüfen. |
| Tutor-Auswahl ragt bei 360 px knapp über den Rand | Gehört zur Laufzeit des Explainers, nicht zur App. |

## Fachprüfung

Prüfer: ein weiterer frischer Sub-Agent als Physiklehrkraft, mit der Prüfliste des Auftrags (Rohbericht `/tmp/fach-magnete2/bericht.md`). Er las Seiten, Rechenkerne
und Daten, rechnete 20 Nummern je Aufgabe mit eigenem Dipol- und Zwei-Polmodell nach und las alle Optionen. Ergebnis der Prüfliste: Der geografische Nordpol
ist ein magnetischer Südpol (Seite, Figur und Aufgabe stimmen, 20 von 20 Nummern gegen das Dipolfeld); der Umpoler heißt Kommutator und wird richtig erklärt (alle acht
Fälle der Drei-Finger-Regel stimmen); ein Trafo arbeitet nur mit Wechselspannung (Seite, Figur, `trafo-art`, `trafo-batterie`); Induktion, Generator, Netz,
Spule und Permanentmagnete stimmen in Vorzeichen und Rechnung (57 von 57 Zeilen `trafos.yaml`, 10 von 10 `trafos-art.yaml`, 9 von 9 `generatoren.yaml`).

Funde und was daraus wurde:

1. **Schwer: `nadel-am-punkt` hatte bei jedem Hufeisen einen falschen Schlüssel.** Der Bezug für „Feld zu schwach“ lag unmittelbar am Pol und war so groß, dass fast
   kein Punkt taugte; der feste Rückfall („rechts“) galt dann für jedes Hufeisen und war bei 61 von 200 Nummern falsch. Der Bezug liegt jetzt zwei Einheiten hinter
   dem Nordpol, und der Rückfall rechnet den Schlüssel aus dem Feld. Neuer Test `FeldAufgabe.test.ts`: Für 200 Nummern von `nadel` und `erde` gilt: Der Schlüssel
   ist die Richtung des Feldes am Punkt P, höchstens 11° von der Mitte der Richtung entfernt, und er ist nie der naive Fehler; Stab, Hufeisen und Erde kommen vor.
2. **Mittel: Unter der Abdeckung lag auf der Seite „Magnetfeld und Feldlinien“ manchmal eine Spule** (Vorgriff auf Kapitel 2). Der Prop `ohneSpule` verhindert das auf den
   Seiten des ersten Kapitels; die Spulen-Seite behält sie.
3. **Mittel: Kernfaktor „dreimal“** war nicht als Modellwert erkennbar. Text und Knopf sagen jetzt „in dieser App“ und „im Modell“, und der Text nennt, dass ein Kern in
   Wirklichkeit oft viel stärker wirkt. Der Schlüssel von `staerkster-magnet` bleibt bei einem Kernfaktor 30 unverändert (vom Prüfer bestätigt).
4. **Mittel: Feldlinien um den Draht ohne Modellsatz:** ergänzt.
5. **Mittel: Trafo an Gleichspannung ohne Sicherheitshinweis:** Der Merkekasten nennt jetzt den Ausschlag beim Ausschalten und dass die Primärspule an Gleichspannung heiß
   wird und man das nicht ausprobiert.
6. **Leicht, alle behoben:** Zuordnung „Ortsnetz vor dem Trafo“ heißt „Mittelspannungsnetz“, „Leitung zwischen den Umspannwerken“ heißt „Hochspannungsnetz“; das Bild nennt 400 V und
   230 V; „aus Sicherheit nur 230 V“ ersetzt durch „genügen 230 V, auch sie können lebensgefährlich sein“; die Sonne steht im Süden am höchsten (falsche Option der
   Kompass-Aufgabe); „genau nach Norden“ heißt „ziemlich genau“; „50 mal je Sekunde“ heißt „50-mal hin und her, die Richtung wechselt 100-mal“; die Festlegung „Nordpol
   voran, Zeiger rechts“ steht als Festlegung des Aufbaus; der Zeigerwechsel in der Mitte der Spule ist erklärt; die Option „wandelt Gleichspannung in Wechselspannung um“ des
   Kommutators ist durch eine eindeutig falsche ersetzt; „Eisen oder Stahl“ heißt „Eisen oder Nickel“ in den Optionen, und der Merkekasten nennt Eisen, Stahl, Nickel und Kobalt;
   unter den Feldlinien steht „Die Zeichnung zeigt nur einige Linien“.

Bewusst belassen, mit Begründung:

| Befund | Grund |
|---|---|
| Elektronen und technische Stromrichtung (kein Satz zur Elektronenrichtung) | Schulstufe 9 bis 10 nach Lehrplan der Karte nutzt die technische Stromrichtung; der Satz zur Elektronenbewegung gehört zu `einfacher-stromkreis` und steht in lernapps/elektrizitaet. |
| Die Klammerzahl ist linear in Windungen mal Strom mal Kern (Wirklichkeit: etwa das Quadrat des Feldes) | Ein Modell der Seite, das sie benennt; die Aufgabe bleibt vom Kernwert unabhängig. |
| Zwei Nummern von `nadel-an-der-erde` zeigen denselben Punkt P (nur andere Optionen) | Die Nummern unterscheiden sich in den Optionen; die Zahl der verschiedenen Aufgaben liegt über 60. |

# Runde 2 (Epic lernapps/apps#376)

Prüfer: frische Sub-Agenten ohne Kontext. Sie bekamen nur Adresse, Klassenstufe und die Brief-Vorlage der Skill
`lernapps-learner-check`, keine Lösungen und keine Absicht. Sie lösen zuerst die Übungen ohne die Seite, dann lesen sie.
Rohberichte (nicht im Repo): `/tmp/laie-r2-a/bericht.md`, `/tmp/laie-r2-b/bericht.md` (alter Stand, alle Seiten),
`/tmp/laie-r2-c/bericht.md` (Musterseite), `/tmp/fach-r2-c/bericht.md` (Fachprüfung Musterseite).

## Naiver Löser je Generator

Test `test/naiv-mehrfach.test.ts` (Aufgabenkomponenten) und `test/naiv.test.ts` (`generated`): je Generator mehrere
naive Löser aus dem, was die Aufgabe zeigt; jeder liegt bei mindestens 70 % der Nummern 1 bis 67 falsch. Keine feste
Antwort, kein fester Platz, nicht die größte Zahl über 30 %; jeder `generated`-Block hat mindestens 67 verschiedene Aufgaben.

Funde auf dem alten Stand und was daraus wurde:

| Übung | Fund | Jetzt |
|---|---|---|
| `staerkster-magnet` | „mit Kern zuerst, dann Windungen“ 96 % richtig | feinere Werte (6 bis 24 Windungen, 0,5 bis 2 A); keine Faustregel trifft, Lösung gleich oft auf jedem Platz |
| `umdrehung-aus-kurve` | 6 Aufgaben, „immer 2 s“ 46 % | Dauer oder Drehzahl gefragt, Zeitachse 1, 2 oder 4 s, 35 Aufgaben, Lösung auf jedem Platz gleich oft |
| `pol-aus-nadel` | 3 Antworten, „immer links“ 43 % | zwei Spulen A und B mit Schalter, vier Optionen aus acht Paaren |
| `strom-aus-nadeln` | 4 Fälle, naiver Löser aus der Lösung abgeleitet | je Draht auch „ohne Strom“: acht Fälle; naiver Löser liest den Umlauf der Nadeln |
| `kraft-auf-leiter`, `spulen-pole` | naiver Löser aus der Lösung abgeleitet | Löser aus der Zeichnung („Kraft wie das Feld“, „linke Hand“); Fälle nach der Nummer gleich verteilt |
| `nadel-an-der-erde` | Punkt P auf der Beschriftung; „immer rechts oben“ 46 % nach der ersten Korrektur | Punkte aus festem Raster außerhalb der Beschriftungen, je Richtung reihum |
| `groesster-ausschlag` | „am schnellsten“ 34 % | auch „meiste Windungen“, „stärkster Magnet“, „am schnellsten/langsamsten“ treffen nie |
| `kette-aus-drei-magneten` | 8 Aufgaben | 3 oder 4 Magnete, gegebenes und gefragte Enden wechseln: 96 Datensätze, je Antwort 24 |
| `pol-beim-streichen` | 8 Aufgaben, nur 2 Antworten | drei Schritte (zwei Striche, Erhitzen oder Schlagen), Pol am linken Ende nach jedem Schritt: 64 Folgen mal 4 Gegenstände |
| `induktion-faktor` | 12 Aufgaben, mit Dreisatz lösbar | dazu Pol voran (Vorzeichen) und Stärke des Magneten; Dreisatz liegt bei über 70 % falsch |
| `drehzahl-fuer-frequenz` | 9 Aufgaben | 78 Datensätze, auch umgekehrt gefragt (Buckel, Hz) |
| `trafo-sekundaerspannung`, `trafo-art`, `trafo-strom-windungen` | mit Dreisatz lösbar; falscher Tipp bei weniger Windungen sekundär | eine gemischte Aufgabe: Wechselspannung, Gleichspannung (0 V), Strom, Leistung (je 22 Datensätze); die beiden anderen entfallen |
| `trafo-messbereich` | 57 Datensätze, Lösung genau am Ende der Skala | 90 Datensätze, je Messbereich gleich viele, nie genau am Ende |
| `verlust-prozent` | 12 Aufgaben | Spannung hinauf oder hinunter (8 Faktoren mal 10 Leistungen) |

## Fremder Laientest auf dem alten Stand (alle Seiten)

Ohne die Seite gelöst: fast alle Auswahlfragen (längste oder „vernünftigste“ Option), alle `true-false`, die Kette,
Pol- und Nadelaufgaben mit „Gegensätze ziehen sich an“, `induktion-faktor` und die Trafo-Rechnungen mit Dreisatz.
Daraus wurde: Auswahlfragen mit gleich langen, gleich gebauten Optionen und einem neuen Fall, den nur die Seite trägt
(etwa die Nadel innen in der Spule, die Spule über einem ruhenden Magneten, Bruchstücke wieder aneinanderlegen); jede
`true-false` wurde eine Auswahl mit vier Aussagen (IDs bleiben). Weitere Funde und was daraus wurde:

- Rückmeldungen nannten das Gegenteil der gewählten Antwort („genau die Spulen, bei denen es umgekehrt ist“): Sie nennen
  jetzt den Fehler und den Weg.
- Feldlinien beim Hufeisen, bei der Erde und in der Spule widersprachen dem Text: neue Rechnung `feldlinienBild` (vom
  Nordpol zum Südpol, Spule innen und außen geschlossen, Draht als Kreise ohne Erdfeld mit Hinweis unter dem Bild).
- Erde ohne Äquator, Nadeln auf „geografischer Nordpol“: gestrichelter Äquator, keine Nadeln auf den Beschriftungen.
- Generator zeigte im Stand 1,5 V: im Stand keine Spannung; dazu eine Kurve der letzten 2 Sekunden unter dem Messgerät,
  denn die Übung nutzt die Kurve.
- „0 A“ bei geschlossenem Kreis: Die Spule hat einen Schalter („Schalter zu/offen“), der Eisenkern eine Legende.
- Kompass ließ sich aus dem Bild und auf den Magneten schieben: Er bleibt im Bild und neben dem Magneten.
- Begriffe der Übungen fehlten auf der Seite (Kurve, Buckel, Drehzahl, kV, MW, Umspannwerk, Mittelspannungsnetz): Sie stehen
  jetzt auf ihren Seiten.
- Kein „Ausprobieren“ begann mit einer Geschichte: Jede Komponente hat beim ersten Einsatz eine (Wanderkompass,
  Nagel magnetisieren, Lehrerin mit Pappe, Ørsted 1820, Schrottplatz-Kran, Ventilator, Schüttel-Taschenlampe,
  Kurbel-Taschenlampe, Handy-Ladegerät).
- Ungenutzt: „Eisenfeilspäne“ auf Erd-, Draht- und Spulenseite (jetzt nur Nadeln und Feldlinien), „Magnet umdrehen“ ohne
  Text (jetzt erklärt), „Eisenring“ gegen „Eisenkern“ (jetzt überall Eisenkern).

## Musterseite `magnete/permanentmagnete` nach der Überarbeitung

Laientest (Klasse 6): Kette 5 von 5 und X/Y/Z mit Alltag gelöst; Münzen und Bruchstücke nicht. Der Kompass-Text sagte
nur „zum Südpol hin“, das Bild zeigte am Nordpol „weg“. Daraus wurde: Der Text sagt jetzt beides und was beim Umdrehen
geschieht; die Seite erklärt die Kette mit einem Beispiel und „magnetisierbar“; Rückmeldungen, die auf die Lösung zeigten,
fragen jetzt nach dem Weg.

Fachprüfung (Klasse 6): keine falschen Fakten; „Stahl wird angezogen“ ist zu allgemein (Edelstahl, Besteck): jetzt „die
meisten Stahlsorten“. `gegenstaende-sortieren` war reine Wiedergabe: jetzt zwei Löffel deuten (angezogen heißt nicht
Magnet). `magnet-zerbrechen` stand fast wörtlich im Text: jetzt Bruchstücke wieder aneinanderlegen und eines umdrehen.
Die Kette hat eine zweite Fehlermeldung (anderes Ende desselben Magneten vergessen). 27 Datensätze von Hand und alle 96
per Skript nachgerechnet: alle richtig.

Bewusst belassen, mit Begründung:

| Übung | Grund |
|---|---|
| `kette-aus-drei-magneten` (mit „Gegensätze ziehen sich an“ lösbar) | Die Regel ist der Baustein selbst; die Kette über drei bis vier Magnete mit gegebenem Ende in der Mitte prüft, ob man sie Schritt für Schritt anwenden kann. Der naive Löser „gleiche Pole ziehen sich an“ liegt bei über 70 % falsch. |
| `beide-pole-angezogen` (mit Spielerfahrung lösbar) | Die Aufgabe deutet drei Versuchsergebnisse; „X und Y“ ist die Fehlvorstellung „angezogen heißt Magnet“, die die Seite im Merke-Kasten widerlegt. |

## Erste überarbeitete Seite der Kapitel 2 bis 4 (Laientest) und Fachprüfung aller übrigen Seiten

Rohberichte (nicht im Repo): `/tmp/laie-r2-d/bericht.md` (magnetwirkung-strom, magnetfeld-spule,
elektromagnetische-induktion), `/tmp/fach-r2-e/bericht.md` (alle Seiten außer der Musterseite).

Fachprüfung: Alle Zeilen von `streichen`, `trafo-faelle`, `trafos` und `generatoren` per Skript nachgerechnet, fehlerfrei;
110 Nummern der vier Aufgabenkomponenten gegen ein eigenes Modell, alle Schlüssel richtig. Funde und was daraus wurde:

1. **Falscher Schlüssel `generator-gleich`:** Beim Fahrraddynamo dreht sich der Magnet, nicht die Spule. Antwort und Infos korrigiert.
2. **Erdpole zu absolut:** „Am geografischen Nordpol liegt ein magnetischer Südpol“ heißt jetzt „nahe dem“, mit einem Satz zur
   Lage (einige hundert Kilometer daneben, wandert) und zur Abweichung des Kompasses; dazu die Neigung des Erdfelds in Deutschland
   (mehr als 60 Grad). Auch der Inhaltsleitfaden ist angepasst.
3. **Kleinere:** Mittelspannung „10 bis 20 kV“ (Text, Bild, Zuordnung); Entmagnetisieren durch Hitze erst über 768 °C (dann glüht Eisen schon rot);
   Mikroskope zeigen Bereiche, keine Pfeile; `trafo-fehler` erklärt den Faktor richtig; „doppelt so viele Windungen“ gilt bei
   gleichem Strom; Rückmeldung zu `strom-aus-nadeln` beim Draht ohne Strom.
4. **Zu leicht:** `kompass-am-magnet` (jetzt Nordpol eines Magneten östlich neben dem Kompass), `kommutator-aufgabe` (Motor läuft
   erst nach einem Anstoß), `batterie-umpolen` (12 Windungen bei 2 A gegen 24 Windungen bei 1 A, umgekehrte Batterie).

Laientest (Klasse 8 und 10). Funde und was daraus wurde:

- **Büroklammern widersprachen „doppelt so stark“** (6 Windungen bei 1 A, 12 bei 1 A und 6 bei 2 A hielten je eine): Eine Klammer je
  6 Windungen mal Ampere; mehr als sieben je Seite zeigt eine Zahl. Die Seite nennt die Regel „Windungen mal Stromstärke“ und sagt,
  dass die Übung Zwischenwerte nutzt.
- **Feldlinien der Spule einseitig** (außen kam keine Linie zum Südpol zurück): Jede Linie, die am Nordpol das Bild verlässt, hat
  ihr Gegenstück, das von außen zum Südpol läuft.
- **Rückmeldung verriet das Vorzeichen** (`induktion-faktor`: „Der Betrag stimmt“): jetzt nur „Prüfe die Richtung“.
- **Bildschirmleser:** Die Angaben der Zeichnungen (Nadeln, Schalter und Ausschlag der Spulen, Kurve) stehen jetzt als vorgelesener
  Text bei der Aufgabe (Nachtrag des Orchestrators zur Regel `accessible`).
- **Kleine Schrift** in den Aufgabenbildern (Werte der Elektromagnete und Aufbauten): größer gesetzt. Die Beschriftung
  „Eisenkerngestrichelt“ lief ineinander: Die Werte unten links nennen den Kern nicht mehr, die Legende unten rechts schon.
- Die Geschichte der Induktionsseite nennt, dass statt der Lampe ein Voltmeter misst.
- Zahlenfelder lesen „−4,8“ (typografisches Minus), „-4.8“, „+2,4“ und „2,4 V“.

Bewusst belassen, mit Begründung:

| Übung | Grund |
|---|---|
| `spulen-pole` (nach Gruppieren gleicher Pfeile bleibt 50 % Raten) | Die Rechte-Hand-Regel ist für eine Spule binär: Die Stromrichtung vorn legt den Pol fest. Ohne die Regel bleibt Raten, der naive Löser (linke Hand) liegt immer falsch, und keine feste Antwort trifft über 30 %. |
| `pol-aus-nadel` („Gegensätze ziehen sich an“) | Die Aufgabe wendet die Regel von Kapitel 1 auf den Elektromagneten an (der Baustein setzt `permanentmagnete` voraus); neu ist der offene Schalter, der naive Löser „Spitze zeigt zum Nordpol“ liegt immer falsch. |
| `groesster-ausschlag` (die Frage nennt „Nordpol voran: rechts“) | Die Festlegung des Anschlusses gehört in die Frage, sonst ist die Aufgabe ohne Messgerät nicht lösbar. Die Faustregeln „meiste Windungen“, „stärkster Magnet“, „am schnellsten“ treffen nie; man muss alle Faktoren verbinden. |
| `induktion-faktor` (Faktoren einzeln anwenden) | Die Seite lehrt genau diese Faktoren; neu gegenüber dem Dreisatz sind Pol (Vorzeichen) und Stärke des Magneten. Der naive Dreisatz liegt bei über 70 % falsch. |
| `trafo-messbereich` (mit Dreisatz lösbar) | Der Dreisatz ist die Formel der Seite; geprüft wird die Geräteregel des Messbereichs (Lösung nie genau am Ende der Skala). Der naive Löser „Messbereich nach der Quellspannung“ liegt bei über 70 % falsch. |
| `heraus-ziehen`, `magnet-ruht`, `spule-umpolen` (Wortlaut deutet die Richtung an) | Die Optionen sind gleich lang und gleich gebaut; die Wahl braucht den Gedanken der Seite (Änderung statt Bewegung des Magneten, Umkehr der Pole). Ein Rest Raten bleibt bei Auswahlfragen. |
| `kraft-auf-leiter` (8 verschiedene Aufgaben), `umdrehung-aus-kurve` (35) | Mehr Fälle gibt der Aufbau nicht her: Lage des Nordpols mal Stromrichtung; Umpoler, gefragte Größe, Wert und Zeitachse. Jeder Fall kommt gleich oft vor. |
| Spitze der Kurve in `umdrehung-aus-kurve` immer 4 V | Gefragt ist nur die Zeit; die Höhe der Kurve ändert die Lösung nicht. |
