# Trippel 20

Dartquiz på svenska med tyngdpunkt på VM.

**Appen:** https://straffspark.github.io/dart-vm/

- **120 frågor i 20 teman**, ett för varje siffra på tavlan, med tre svarsalternativ.
- **Fördjupning:** varje fråga har tre följdfrågor, 360 till.
- **Siffrorna betyder något:** när alla sex frågor i ett tema är besvarade visas varför temat har just sitt nummer.
- **Leg från 501:** varje rätt svar är en pil som sitter, längs den klassiska vägen till en niodartare. Fel svar är en miss.
- **Missar** samlas så att du kan öva på dem.
- **Resultaten** sparas bara i din webbläsare.
- **Utan nät:** appen fungerar även utan uppkoppling när den har öppnats en gång.

## Ändra eller lägga till frågor

Frågorna skrivs i textfilerna i `kalla/`, en rad per fråga:

```
#16|Phil Taylor|Mannen som vann nästan allt|Phil Taylor vann VM 16 gånger.
Q1|Hur många VM-titlar har Phil Taylor sammanlagt?|16|12|14|Nästa på listan har fem.|13
-|Hur många av dem är i PDC?|14|15|16|1995–2002, 2004–2006, 2009, 2010 och 2013.
```

- `#` är ett tema: nummer, namn, beskrivning och varför det har just det numret.
- `Q1`–`Q3` är en huvudfråga med svårighetsgrad. Första svaret är alltid det rätta. Sist kan numret på ett närliggande tema stå.
- `-` är en följdfråga till frågan ovanför.

Kör sedan `python3 kalla/bygg.py`, som skapar `fragor.json`. Appen blandar svaren, men visar tal och årtal i storleksordning.

## Fakta

Uppgifterna gäller till och med den 28 december 2026, mitt under VM 2027.

- Finaler, titlar, snitt, 180:or, niodartare, prispengar och resultat från VM 2026 och 2027 är hämtade från Wikipedia och Live-Darts i december 2026.
- Smeknamn, anekdoter, regler och tavlans mått är till stor del allmänt kända uppgifter som inte har slagits upp en och en.

## Typsnitt

Sofia Sans, under SIL Open Font License (se `fonts/`).
