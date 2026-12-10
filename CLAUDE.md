# Kerstlijstje Motorcamera (DJI Osmo Action 6)

Thor (Gent, freelance dev) maakt een kerst-verlanglijstsite voor zijn ouders: DJI Osmo Action 6 + accessoires voor op zijn Sherco-motor. Privé, niet commercieel.

## Hoe je met Thor werkt
- Antwoord kort en informeel in het Vlaams/Nederlands, zonder jargon.
- Werk efficiënt: weinig tool-calls, geen onnodige checks, screenshots of samenvattingen. Doe wel alles wat hij vraagt.
- Werk van zijn origineel, verander enkel wat nodig is, laat NOOIT details weg.
- Stuur nooit een e-mail zonder dat hij eerst bevestigt.
- Hij wil topkwaliteit ("2K-intro", cinematic). Toon hem het resultaat, hij geeft eerlijke feedback.

## Structuur
- `docs/` = de live site (GitHub Pages root; Pages publiceert vanaf branch `claude/kind-darwin-i1j937`, NIET van `main`: wat daar gepusht wordt, staat meteen live): `index.html` (alles inline, ~3 MB) + `intro.mp4`.
- `build/integrate.py` bouwt `docs/index.html` uit `build/index_backup.html` (template) + `assets/tt2/` (60 turntable-frames) + `build/intro_v.js`. Draai alle scripts vanuit de root van de repo (paden zijn relatief). Tussenresultaten gaan naar `blender/out/` en `tests/out/` (genegeerd door git).
- `build/intro.js` = vorige real-time three.js intro (cube-swarm, InstancedMesh, bloom/grade). `build/intro_v.js` = huidige video-speler + HTML-captions over `intro.mp4`.
- `blender/` = Blender (bpy 5.x) scripts: `model.py` (procedureel Action 6-model → `action6.glb`), `scene.py`/`scene_tt.py` (bergen + 60 turntable-frames voor de hero), `r2.py` (huidige 40 s intro-render: cubes, golf-reveal, helix-finale), `post.py` (bloom/vignet). Render was CPU-only (2 cores) in de cloud → daarom 720p/12 samples. Op Thor's eigen pc kan het met GPU veel scherper: zet in de scripts `cycles.device='GPU'` en hogere samples/resolutie.
- Huidige intro (dec 2026): offline gerenderde film uit three.js. `build/film.js` = scène + shots (lens macro, sensor, batterij, schermen, SD, exploded view die inschuift + lichtscan + held-shot op spiegelvloer), subframes voor bewegingsonscherpte/AA, scherptediepte, bloom, ACES. `tests/film.html` laadt hem; `python3 tests/film_render.py 1920x1080 4 24 out.mp4 3` rendert alle beelden (~45 min) en zet ze om naar mp4 → `docs/intro.mp4`. `tests/film_look.py` = losse testbeelden. De site speelt de video af met `build/intro_v.js` (tekst in HTML, geen stem). `build/intro4.js` (real-time blokjes-intro) is niet meer in gebruik.
- `tests/` = Playwright-scripts (screenshots, intro op vaste tijden via `window.__it`).

## Site-inhoud (niet weglaten)
- Header "Wat ik graag zou hebben", sectie "Alleen als het past", geen totaalprijs. Donker design 1.
- Hero (dec 2026, studiostijl van de intro): camera uit de film (`build/film.js`, `window.__spin`/`__cam`/`__nobar`) op zwarte spiegelvloer, 60 turntable-frames in `assets/tt3/` (render: film_look.py met `FILM.frame(38.8,6)` op 1800x1200), sleepbaar draaien met snapping, knoppen Voorkant/Zijkant/Achterkant, zoeker-hoekjes (REC · 4K 120 FPS), "Bekijk in 3D"-modus. Stijl: zwart, Inter licht, dunne lijnen, genummerde kaarten; sneeuw vervangen door zachte stofdeeltjes. Stijl staat in `build/site.css` (door integrate.py achteraan ingevoegd). Vroeger: Blender-camera op rots-sokkel in sneeuwbergen (`assets/tt2/`).
- Specs-strip: 155°, F2.0 tot 4.0, 2 schermen, Helm en stuur.
- Links (op voorraad):
  - Camera: https://www.coolblue.be/nl/product/971931/dji-osmo-action-6-standard-combo.html
  - Ulanzi CM025 (MojoGear): https://mojogear.eu/en-eu/products/ulanzi-cm025-bike-motor-handlebar-mount-for-gopro-insta-360
  - DJI Dual-Direction adapter: https://dji-retail.eu/products/osmo-dual-direction-quick-release-adapter-mount
  - Batterij 1950 mAh: https://dji-retail.eu/products/osmo-action-extreme-battery-plus-1950-mah
  - SanDisk Extreme 128GB (MediaMarkt): https://www.mediamarkt.be/nl/product/_sandisk-geheugenkaart-extreme-microsdxc-128-gb-00121586-2017974.html
  - DJI tether kit (Cameranu): https://www.cameranu.nl/p3345186/dji-osmo-action-surfing-tether-kit
- Intro speelt enkel de eerste keer (localStorage `a6-intro`), klik = overslaan, footerknop "Intro opnieuw bekijken". Huidige live intro: "DJI presents" als tekst met glans. Het echte DJI-logo mag wel (Thor vroeg het expliciet): masker in `tests/logo_mask.png`, gebruikt in de nieuwe circuit-intro.
- Intro-specs: Lens f/2.0 tot f/4.0 (155°) · Sensor 1/1.1 inch (2,4 μm, 13,5 stops) · Batterij 1950 mAh (240 min, -20 tot 45 °C) · Schermen 1,46″ + 2,5″ (800 nits) · Opslag 50 GB ingebouwd (64 GB, microSD tot 1 TB) · Finale "Osmo Action 6" — 8K · 4K tot 120 fps · waterdicht tot 20 m · 149 g.
- Nieuwe intro in ontwikkeling (nog niet live): `tests/circuit_sketch.html` = first-person vlucht door een blauw verlicht moederbord. Opening top-down op centrale SoC met DJI-logo dat oplicht/pulst, lichtbanen groeien uit, camera kantelt in ~3 s naar vooruit; snelle slalom, slow-mo stations (lens, sensor, batterij, schermen, opslag; afwisselend links/rechts) die opbouwen met hologramtekst. Finale: centrale hub, ronde toren in 3 hoge lagen (taartvorm, zuilen + ijzeren staven, één materiaaltaal) schuift draaiend omhoog, camera spiraalt mee omhoog en kijkt op; zachte lichtdeeltjes stromen over de vloer en in spiralen langs de toren omhoog en vloeien bovenaan samen tot de camera (geen vliegende kubusjes, geen losse blokken aan elkaar). Code: `build/circuit.js` (scène, gedeeld) + `build/intro5.js` (site-wrapper); `tests/circuit_sketch.html` laadt dezelfde module. Componentenstad = gedetailleerde geïnstancieerde prototypes. Renderen: script met `window.__t` (Playwright, swiftshader).
