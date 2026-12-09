# DJI Osmo Action 6 – kerstlijstje

Verlanglijstsite met een Blender-hero (draaibare camera in de bergen) en een cinematic intro.

## Snel starten
```
pip install -r requirements.txt   # bpy vraagt Python 3.13
cd tests && npm install && cd ..
python -m playwright install chromium
```
Site openen: `docs/index.html` (dubbelklik werkt).

## Bouwen (vanuit de root)
| Stap | Commando |
|---|---|
| Camera-model | `python blender/model.py` → `blender/action6.glb` |
| Hero-turntable | `python blender/scene_tt.py` → frames, zet ze als webp in `assets/tt2/` |
| Intro renderen | `python blender/r2.py -- 0 99999 12 blender/out/v2/` (start, eind, samples, map) |
| Intro afwerken | `python blender/post.py` en dan `ffmpeg -framerate 24 -i blender/out/vpost2/f%04d.png -c:v libx264 -crf 24 -pix_fmt yuv420p -movflags +faststart docs/intro.mp4` |
| Site bouwen | `python build/integrate.py` → `docs/index.html` |
| Testen | `python tests/site.py`, `python tests/intro2.py` (screenshots in `tests/out/`) |

Zie `CLAUDE.md` (werkafspraken + inhoud) en `HANDOFF.md` (stand van zaken + takenlijst).
