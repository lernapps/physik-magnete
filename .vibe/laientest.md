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

## Runde 2: Kapitel 2 bis 4 (Strom und Magnetismus, Spule und Motor, Induktion)

(wird nach dem Lauf ergänzt)

## Fachprüfung

(wird nach dem Lauf ergänzt)
