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

## Runde 2: Kapitel 2 bis 4 (Strom und Magnetismus, Spule und Motor, Induktion, Generator, Trafo, Netz)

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
