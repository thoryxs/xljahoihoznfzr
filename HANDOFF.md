# Overdracht vanuit de claude.ai-chat (9 dec 2026)

## Hoe de intro nu werkt (docs/intro.mp4, 40 s)
1. 0–3,4 s: zwart, "DJI presents" (HTML, glans), kleine cubes schuiven naar rechts.
2. 5 onderdelen (lens, sensor, batterij, schermen, opslag), elk 5 s: stroom cubes van de zijkant (afwisselend) → vormt het onderdeel → gloeiende golf maakt het een glad 3D-onderdeel → valt naar onder uit beeld terwijl het volgende al binnenkomt. Caption aan de andere kant.
3. Finale: kort zwart → 5 stromen (kleuren van de 5 onderdelen) spiraal omhoog, camera volgt → infinity/golven → botsen samen tot de camera in het midden → golf → echt model + "Osmo Action 6" → overgang naar site.

## Laatste feedback van Thor (nog te doen)
- Teksten bij de onderdelen: snelle **typewriter-animatie**.
- Kwaliteit veel beter: de onderdelen (vooral de batterij) zien eruit als "een blok met zachte randen en glow". Echte detail, scherper.
- **Schermen apart**: niet aan elkaar vast. Twee aparte cube-stromen, links het grote (2,5″) en rechts het kleine (1,46″) (of omgekeerd), tekst in het midden. Scherm leeg laten of een klein geanimeerd beeld erop (vrije keuze).
- De mp4 voelt **traag en "plat"/lage kwaliteit**. Hij wil liever echte 3D-modellen die live op het scherm bewegen (real-time three.js, scherp op elke resolutie) i.p.v. een video. Tempo iets sneller.
- Kleuren van de cubes op het einde (camera vormen) te bont, "te veel" → rustiger, dichter bij de echte kleuren.
- De helix/spiraal is niet goed zichtbaar → duidelijker maken (camera-hoek, langere/strakkere spiraal).
- Daarna: **camera-modus** (zijn schets): klik op de hero-camera → specs-strip en de rest zakken weg, camera stijgt naar het midden, vrij 3D draaien; klik op een onderdeel (lens, achterscherm, batterij…) → exploded view: onderdelen schuiven eruit op een lijn en draaien afwisselend met/tegen de klok, met uitleg + extra specs. Pagina blijft staan, focus op de camera. Live 3D, zo goed mogelijk belicht.

## Advies
- Laat Claude Code op Thor's pc draaien: dan kan Blender de GPU gebruiken (veel sneller/scherper) en kan je de site in een echte browser met GPU testen.
- Repo is privé. GitHub Pages op een privé-repo vraagt GitHub Pro; anders: repo even publiek zetten, of de site via een andere host (bv. Netlify/Vercel, map `docs/`). Huidige live versie: https://claude.ai/artifact/FUa1A6Pg4wPcpcWryn97zs

## Startprompt voor Claude Code
```
Lees CLAUDE.md en HANDOFF.md. Check eerst of de build werkt (python build/integrate.py) en of Blender de GPU kan gebruiken. Werk daarna de takenlijst in HANDOFF.md af, te beginnen met de intro: real-time 3D i.p.v. mp4, typewriter-tekst, schermen als 2 aparte stromen met tekst in het midden, veel scherpere onderdelen, rustigere kleuren op het einde, duidelijke spiraal. Daarna de camera-modus met exploded view. Test in de browser en toon me het resultaat.
```
