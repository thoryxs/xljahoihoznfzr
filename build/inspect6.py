import io
s=io.open('build/intro4.js',encoding='utf-8').read()
# Vind waar de intro de screen onderdelen verwerkt: IT[3] en IT[4] zijn P.screen(...)
# Ziek: sampleParts verwijst naar okMat; de video-mesh is MeshBasicMaterial met map -> okMat geeft mat terug, dus wordt gesampled als blokjes.
# Maar of de oorspronkelijke screen-grid zichtbaar is: pivot.visible=false tot de animations-run.
# Kijk naar de finale (FR) — de camera-bare komt pas laat. Op t=14 is de screen niet zichtbaar, logisch.
# Test op t=33 (finale) met de video:
print('IT definitie:', s[s.find('const IT=['):s.find('const IT=[')+120])