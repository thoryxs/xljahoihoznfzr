# Genereert designs/chip_designs.pdf: 3 ontwerpen voor de sensor-chip, als 1:1 na te bouwen ontwerpbladen.
# Alle maten in mm (in three.js: 1 eenheid = 10 mm). Draai vanuit de root van de repo: python designs/chip_designs.py
import math, random, asyncio, pathlib

C30, S30 = math.cos(math.radians(30)), math.sin(math.radians(30))

def f(v): return f"{v:.3f}".rstrip('0').rstrip('.')

# ---------- tekenhulpjes (coördinaten in mm, middelpunt = 0,0) ----------
def rect(w, h, fill, r=0, extra=''):
    return f'<rect x="{f(-w/2)}" y="{f(-h/2)}" width="{f(w)}" height="{f(h)}" rx="{f(r)}" fill="{fill}" {extra}/>'
def rectAt(x, y, w, h, fill, r=0, extra=''):
    return f'<rect x="{f(x-w/2)}" y="{f(y-h/2)}" width="{f(w)}" height="{f(h)}" rx="{f(r)}" fill="{fill}" {extra}/>'
def ring(wo, ho, wi, hi, fill, ro=0, ri=0, extra=''):
    def rp(w, h, r):
        x, y = -w/2, -h/2
        if r <= 0: return f'M{f(x)} {f(y)}h{f(w)}v{f(h)}h{f(-w)}Z'
        return (f'M{f(x+r)} {f(y)}h{f(w-2*r)}a{f(r)} {f(r)} 0 0 1 {f(r)} {f(r)}v{f(h-2*r)}a{f(r)} {f(r)} 0 0 1 {f(-r)} {f(r)}'
                f'h{f(-(w-2*r))}a{f(r)} {f(r)} 0 0 1 {f(-r)} {f(-r)}v{f(-(h-2*r))}a{f(r)} {f(r)} 0 0 1 {f(r)} {f(-r)}Z')
    return f'<path d="{rp(wo,ho,ro)} {rp(wi,hi,ri)}" fill="{fill}" fill-rule="evenodd" {extra}/>'
def circ(x, y, r, fill, extra=''): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{fill}" {extra}/>'
def text(x, y, s, size, fill, anchor='middle', weight=500, extra=''):
    return f'<text x="{f(x)}" y="{f(y)}" font-size="{f(size)}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}" font-family="Inter" {extra}>{s}</text>'

def edge_points(w, h, n, pitch, inset=0):
    """n punten per zijde, gecentreerd, op afstand inset binnen de rand; geeft (x,y,zijde)"""
    out = []
    for side in range(4):
        for i in range(n):
            o = (i - (n-1)/2) * pitch
            if side == 0: out.append((o, -h/2 + inset, 0))
            if side == 1: out.append((w/2 - inset, o, 1))
            if side == 2: out.append((o, h/2 - inset, 2))
            if side == 3: out.append((-w/2 + inset, o, 3))
    return out
def pads(pts, pw, ph, fill):
    s = ''
    for x, y, side in pts:
        if side in (0, 2): s += rectAt(x, y, pw, ph, fill, min(pw, ph)*.25)
        else: s += rectAt(x, y, ph, pw, fill, min(pw, ph)*.25)
    return s

# ---------- gemeenschappelijke defs ----------
def defs():
    rnd = random.Random(4)
    brushed = ''.join(f'<rect x="0" y="{i*.25}" width="40" height=".12" fill="#fff" opacity="{rnd.uniform(.0,.07):.3f}"/>' for i in range(160))
    bayer = ('<rect width=".2" height=".2" fill="#000"/>'
             '<rect x=".01" y=".01" width=".08" height=".08" fill="#b0262b"/><rect x=".11" y=".01" width=".08" height=".08" fill="#2f8a3a"/>'
             '<rect x=".01" y=".11" width=".08" height=".08" fill="#2f8a3a"/><rect x=".11" y=".11" width=".08" height=".08" fill="#2b46b8"/>')
    return f'''<defs>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc96"/><stop offset=".35" stop-color="#c99a3e"/><stop offset=".6" stop-color="#ecc876"/><stop offset="1" stop-color="#9a7128"/></linearGradient>
  <linearGradient id="irid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d2c66"/><stop offset=".28" stop-color="#5b2f7c"/><stop offset=".5" stop-color="#1c6170"/><stop offset=".72" stop-color="#4a6a3a"/><stop offset="1" stop-color="#6a4a2a"/></linearGradient>
  <linearGradient id="irid2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f3a3a"/><stop offset=".3" stop-color="#2b6e3f"/><stop offset=".55" stop-color="#6b2d6b"/><stop offset=".8" stop-color="#22306e"/><stop offset="1" stop-color="#0d1a33"/></linearGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity=".02"/><stop offset=".62" stop-color="#9d8cff" stop-opacity=".10"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>
  <linearGradient id="dichro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fd3c6" stop-opacity=".38"/><stop offset=".5" stop-color="#6a4bd6" stop-opacity=".18"/><stop offset="1" stop-color="#d23b6a" stop-opacity=".34"/></linearGradient>
  <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ebee"/><stop offset=".5" stop-color="#a7abb2"/><stop offset="1" stop-color="#d4d7dc"/></linearGradient>
  <linearGradient id="gun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3d43"/><stop offset=".5" stop-color="#25272b"/><stop offset="1" stop-color="#34373c"/></linearGradient>
  <linearGradient id="bevelL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a8f98"/><stop offset="1" stop-color="#3b3e44"/></linearGradient>
  <linearGradient id="amber" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a9560c"/><stop offset=".5" stop-color="#d98a2a"/><stop offset="1" stop-color="#a9560c"/></linearGradient>
  <pattern id="brushed" width="40" height="40" patternUnits="userSpaceOnUse">{brushed}</pattern>
  <pattern id="pix" width=".25" height=".25" patternUnits="userSpaceOnUse"><rect width=".25" height=".25" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".03"/></pattern>
  <pattern id="mla" width=".22" height=".38" patternUnits="userSpaceOnUse"><circle cx=".11" cy=".095" r=".085" fill="#fff" fill-opacity=".10"/><circle cx="0" cy=".285" r=".085" fill="#fff" fill-opacity=".10"/><circle cx=".22" cy=".285" r=".085" fill="#fff" fill-opacity=".10"/></pattern>
  <pattern id="bayer" width=".2" height=".2" patternUnits="userSpaceOnUse">{bayer}</pattern>
  <pattern id="solder" width="1.2" height="1.2" patternUnits="userSpaceOnUse"><circle cx=".3" cy=".3" r=".05" fill="#fff" fill-opacity=".04"/><circle cx=".9" cy=".8" r=".04" fill="#fff" fill-opacity=".03"/></pattern>
  <radialGradient id="shine" cx=".3" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy=".6" stdDeviation=".8" flood-color="#000" flood-opacity=".6"/></filter>
</defs>'''

def cap0402(x, y, rot=0):
    g = f'<g transform="translate({f(x)} {f(y)}) rotate({rot})">'
    g += rectAt(0, 0, 1.0, .5, '#b59a6a', .05) + rectAt(-.4, 0, .2, .5, 'url(#silver)', .04) + rectAt(.4, 0, .2, .5, 'url(#silver)', .04)
    return g + '</g>'
def screw(x, y, r):
    s = circ(x, y, r, 'url(#silver)') + circ(x, y, r*.82, '#b9bdc4')
    pts = ' '.join(f'{f(x+math.cos(a)*r*(.45 if k%2 else .25))},{f(y+math.sin(a)*r*(.45 if k%2 else .25))}' for k, a in enumerate([i*math.pi/6 for i in range(12)]))
    return s + f'<polygon points="{pts}" fill="#2a2c30"/>' + circ(x, y, r, 'url(#shine)')

def wires(die_pts, shelf_pts, color='url(#gold)', w=.06):
    s = ''
    for (x1, y1, _), (x2, y2, _) in zip(die_pts, shelf_pts):
        mx, my = (x1+x2)/2, (y1+y2)/2
        s += f'<path d="M{f(x1)} {f(y1)} Q{f(mx*1.0+ (x2-x1)*.05)} {f(my+(y2-y1)*.05)} {f(x2)} {f(y2)}" stroke="{color}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
    return s

# ---------- ONTWERP A: keramisch LGA op donkerblauwe print ----------
def designA():
    rnd = random.Random(1)
    L = []
    # 1 print
    traces = ''
    for i in range(28):
        side = i % 4; o = (i//4 - 3) * 3.4 + rnd.uniform(-.4, .4)
        if side == 0: d = f'M{f(o)} -12.4 L{f(o)} -14 L{f(o*1.25)} -16.2'
        if side == 1: d = f'M12.4 {f(o)} L14 {f(o)} L16.2 {f(o*1.25)}'
        if side == 2: d = f'M{f(o)} 12.4 L{f(o)} 14 L{f(o*1.25)} 16.2'
        if side == 3: d = f'M-12.4 {f(o)} L-14 {f(o)} L-16.2 {f(o*1.25)}'
        traces += f'<path d="{d}" stroke="#c9a24f" stroke-opacity=".55" stroke-width=".22" fill="none"/>'
    holes = ''.join(circ(x, y, 1.8, 'url(#gold)') + circ(x, y, 1.1, '#050608') for x in (-14.5, 14.5) for y in (-14.5, 14.5))
    caps = ''.join(cap0402(x, y, r) for x, y, r in [(-6, -13.2, 0), (-3.6, -13.2, 0), (6, 13.2, 0), (3.6, 13.2, 0), (13.2, -5, 90), (13.2, 5, 90), (-13.2, 0, 90)])
    silk = text(-11.2, 16.2, 'OA6-SNS-A', .9, '#e8e8ea', 'start', 600) + text(11.6, 16.2, 'REV 2', .9, '#e8e8ea', 'end', 600) + circ(-12.4, -12.4, .35, '#e8e8ea')
    L.append(dict(n='Print (PCB)', w=34, h=34, t=1.6, z=0, side='#0a0d13', mat='#10141c', m=0, r=.55, cc=.6, note='soldeermasker donkerblauw, ENIG-goud banen (#c9a24f, 55%)',
                  svg=rect(34, 34, '#10141c', 1.2) + rect(34, 34, 'url(#solder)', 1.2) + traces + holes + caps + silk))
    # 2 keramische behuizing met holte
    L.append(dict(n='Keramische behuizing', w=24, h=24, t=2.0, z=1.6, side='#121214', mat='#1c1c1f', m=0, r=.7, cc=.15, note='mat zwart keramiek, holte 20,5 × 20,5 × 1,2 diep, hoekradius 0,8',
                  svg=rect(24, 24, '#1c1c1f', .8) + rect(20.5, 20.5, '#0c0c0e', .4) + text(0, 11.35, 'SONY-STYLE LGA · 1/1.1″', .55, '#5a5b60', 'middle', 500)))
    # 3 goudrand met bondpads
    shelf = edge_points(18.6, 18.6, 32, .5)
    L.append(dict(n='Goud bondrand', w=20.5, h=20.5, t=.3, z=2.9, side='#8a6a2a', mat='#d6ad5a', m=1, r=.25, cc=0, note='ring 20,5 → 17,6 mm, 32 pads/zijde, pitch 0,50, pad 0,25 × 0,9',
                  svg=ring(20.5, 20.5, 17.6, 17.6, '#2a2418', .4, .2) + pads(shelf, .25, .9, 'url(#gold)')))
    # 4 die + draadjes
    dpts = edge_points(14.2, 14.2, 32, .42)
    die = (rect(15, 15, '#262a33', .15) + rect(12.6, 12.6, 'url(#irid)') + rect(12.6, 12.6, 'url(#pix)') + rect(12.6, 12.6, 'url(#shine)')
           + pads(dpts, .2, .24, '#d9dde3') + ''.join(f'<path d="M{x-.5} {y}h1M{x} {y-.5}v1" stroke="#cfd3da" stroke-width=".06"/>' for x in (-6.9, 6.9) for y in (-6.9, 6.9)))
    L.append(dict(n='Sensor-die + draadjes', w=15, h=15, t=.4, z=2.4, side='#16181d', mat='#262a33', m=.3, r=.25, cc=.8, note='actief vlak 12,6 × 12,6 iriserend (verloop), pixelraster 0,25; 128 gouddraadjes Ø 0,05, lus 0,55 hoog',
                  svg=die + wires(dpts, shelf)))
    # 5 lijmrups + dekglas
    L.append(dict(n='Lijmrups', w=21, h=21, t=.1, z=3.6, side='#050506', mat='#050506', m=0, r=.3, cc=.9, note='glanzend zwart, 0,7 breed', svg=ring(21, 21, 19.6, 19.6, '#050506', .5, .4)))
    L.append(dict(n='Dekglas (AR)', w=21, h=21, t=.7, z=3.7, side='rgba(150,140,255,.35)', mat='#0a0a12', m=0, r=.02, cc=1, note='transparant 18 %, paarse AR-reflectie #9d8cff, afschuining 0,3',
                  svg=rect(21, 21, 'rgba(120,110,255,.07)', .5, 'stroke="#c9c4ff" stroke-opacity=".35" stroke-width=".12"') + rect(21, 21, 'url(#glass)', .5)))
    return dict(key='A', title='Keramisch LGA', sub='Klassieke beeldsensor zoals in een echte camera: zwarte keramiek, goudrand met 128 bonddraadjes, iriserende die onder paars dekglas, op een donkerblauwe print met gouden banen.',
                layers=L, W=34, H=34, detail='bond')

# ---------- ONTWERP B: gestapelde BSI op rigid-flex ----------
def designB():
    rnd = random.Random(2)
    L = []
    L.append(dict(n='Stalen verstijver', w=30, h=26, t=.2, z=0, side='#5d6066', mat='#9ea1a7', m=1, r=.35, cc=0, note='geborsteld staal, achterkant',
                  svg=rect(30, 26, '#9ea1a7', 1) + rect(30, 26, 'url(#brushed)', 1)))
    tr = ''.join(f'<path d="M{f(-13+i*1.1)} -12 L{f(-13+i*1.1)} {f(-10.2+rnd.uniform(0,1))}" stroke="#6b5526" stroke-width=".18"/>' for i in range(24))
    ics = (rectAt(-9.5, 7.5, 3, 3, '#121214', .2) + rectAt(9.5, 7.5, 3, 3, '#121214', .2)
           + text(-9.5, 7.7, 'PM6', .55, '#55575c', 'middle', 600) + text(9.5, 7.7, 'TX2', .55, '#55575c', 'middle', 600)
           + ''.join(rectAt(x+dx, 7.5+dy, .18, .18, 'url(#silver)') for x in (-9.5, 9.5) for dx in (-1.25, -.75, -.25, .25, .75, 1.25) for dy in (-1.6, 1.6)))
    caps = ''.join(cap0402(x, y, r) for x, y, r in [(-12, -9, 90), (-12, -6, 90), (12, -9, 90), (12, -6, 90), (-6, 11, 0), (-3.5, 11, 0), (3.5, 11, 0), (6, 11, 0)])
    flex = (f'<path d="M-5 13 L5 13 L5 27 L-5 27 Z" fill="url(#amber)"/>' + ''.join(f'<path d="M{f(-4+i)} 13 V25.5" stroke="#f0b45a" stroke-width=".16" stroke-opacity=".8"/>' for i in range(9))
            + rectAt(0, 28.6, 8, 3, '#1a1a1c', .3) + ''.join(rectAt(-3.2+i*.8, 28.6, .35, 2.2, 'url(#gold)') for i in range(9)))
    L.append(dict(n='Print + flex', w=30, h=26, t=1.0, z=.2, side='#060607', mat='#0b0b0d', m=0, r=.6, cc=.35, note='mat zwart; flexkabel amber 10 × 16 met BTB-connector 8 × 3 × 1,2; 2 IC’s 3 × 3 (QFN)',
                  svg=rect(30, 26, '#0b0b0d', 1) + rect(30, 26, 'url(#solder)', 1) + tr + ics + caps + flex + text(13.6, -11.6, 'B·2', .8, '#77797e', 'end', 600)))
    L.append(dict(n='Houder (frame)', w=23, h=21, t=1.2, z=1.2, side='#0d0d0f', mat='#141416', m=0, r=.8, cc=.1, note='mat zwart kunststof, venster 20,4 × 18,4',
                  svg=ring(23, 21, 20.4, 18.4, '#141416', 1, .6)))
    dpts = [(-7.04 + i*.32, -6.6, 0) for i in range(44)] + [(-7.04 + i*.32, 6.6, 2) for i in range(44)]
    ppts = [(-7.7 + i*.358, -8.0, 0) for i in range(44)] + [(-7.7 + i*.358, 8.0, 2) for i in range(44)]
    die = (rect(16, 14, '#1c1f26', .15) + rect(14, 11.6, 'url(#irid2)') + rect(14, 11.6, 'url(#mla)') + rect(14, 11.6, 'url(#shine)') + pads(dpts, .16, .3, '#d9dde3'))
    L.append(dict(n='Die (BSI, micro-lenzen) + dam', w=19, h=17, t=.9, z=1.2, side='#050506', mat='#1c1f26', m=.3, r=.2, cc=.8, note='die 16 × 14 × 0,35; micro-lensraster (hex, pitch 0,22); epoxydam glanzend zwart 19 × 17, 1,0 breed; 88 draadjes',
                  svg=ring(19, 17, 17, 15, '#050506', .8, .5) + pads(ppts, .18, .5, 'url(#gold)') + die + wires(dpts, ppts)))
    L.append(dict(n='IR-cut filter', w=21, h=19, t=.3, z=2.4, side='rgba(47,211,198,.35)', mat='#0b1416', m=0, r=.02, cc=1, note='dichroïsch: cyaan → paars → rood (34–38 %)',
                  svg=rect(21, 19, 'url(#dichro)', .3, 'stroke="#8ff3ea" stroke-opacity=".3" stroke-width=".1"') + rect(21, 19, 'url(#glass)', .3)))
    return dict(key='B', title='Gestapelde BSI op flex', sub='Moderne smartphone-stijl: die met micro-lenzen in een zwart houderframe, dichroïsche IR-filter (cyaan/rood), matzwarte print met IC’s en een amber flexkabel met connector (zelfde stijl als de schermen).',
                layers=L, W=30, H=31.5, Hoff=2.75, detail='mla')

# ---------- ONTWERP C: 'juweel' met gunmetal frame ----------
def designC():
    L = []
    L.append(dict(n='Thermisch pad', w=30, h=30, t=.1, z=0, side='#8a6a2a', mat='#d6ad5a', m=1, r=.3, cc=0, note='verguld koperen pad onderaan', svg=rect(30, 30, 'url(#gold)', 1)))
    L.append(dict(n='Keramische behuizing', w=24, h=24, t=2.2, z=.1, side='#121214', mat='#1c1c1f', m=0, r=.7, cc=.15, note='mat zwart, holte 21 × 21', svg=rect(24, 24, '#1c1c1f', .8) + rect(21, 21, '#0b0b0d', .3)))
    dpts = edge_points(14.3, 14.3, 40, .34)
    spts = edge_points(19.4, 19.4, 40, .44)
    die = (rect(15, 15, '#7a4a2a', .1) + rect(14.4, 14.4, '#20232b') + rect(12.8, 12.8, 'url(#bayer)') + rect(12.8, 12.8, 'url(#irid)', 0, 'opacity=".55"') + rect(12.8, 12.8, 'url(#shine)')
           + pads(dpts, .16, .22, '#d9dde3'))
    L.append(dict(n='Die (Bayer) + draadjes', w=15, h=15, t=.4, z=.9, side='#4a2c18', mat='#20232b', m=.3, r=.25, cc=.8, note='koperen rand 0,3; RGGB-kleurfilter pitch 0,2 met iriserende glans 55 %; 160 draadjes in waaier',
                  svg=pads(spts, .2, .6, 'url(#gold)') + die + wires(dpts, spts)))
    L.append(dict(n='Goud afdichtring', w=21, h=21, t=.15, z=2.3, side='#8a6a2a', mat='#d6ad5a', m=1, r=.2, cc=0, note='0,8 breed', svg=ring(21, 21, 19.4, 19.4, 'url(#gold)', .4, .2)))
    L.append(dict(n='Saffier dekglas', w=20, h=20, t=.5, z=2.45, side='rgba(160,140,255,.4)', mat='#0a0a14', m=0, r=.02, cc=1, note='transparant 15 %, paarse AR (#7d6bff), randglans',
                  svg=rect(20, 20, 'rgba(125,107,255,.08)', .4, 'stroke="#d7d0ff" stroke-opacity=".45" stroke-width=".12"') + rect(20, 20, 'url(#glass)', .4)))
    frame = (ring(38, 38, 22.4, 22.4, 'url(#gun)', 2.4, .8) + ring(38, 38, 22.4, 22.4, 'url(#brushed)', 2.4, .8)
             + ring(38, 38, 35, 35, 'url(#bevelL)', 2.4, 1.2, 'opacity=".55"') + ring(25.4, 25.4, 22.4, 22.4, 'url(#bevelL)', 1.4, .8, 'opacity=".7"')
             + ''.join(screw(x, y, 1.6) for x in (-16, 16) for y in (-16, 16))
             + text(0, 15.4, '1/1.1″ CMOS  ·  2,4 μm  ·  13,5 STOPS', .95, '#a9adb5', 'middle', 500, 'letter-spacing=".18"')
             + text(-13.6, -14.3, 'OSMO ACTION 6', .8, '#a9adb5', 'start', 600, 'letter-spacing=".22"') + text(13.6, -14.3, 'IMAGING CORE', .8, '#7d8189', 'end', 500, 'letter-spacing=".22"')
             + text(0, 17.3, 'SN 6A-0425-118', .55, '#6b6f77', 'middle', 500, 'letter-spacing=".15"'))
    L.append(dict(n='Gunmetal frame', w=38, h=38, t=3.0, z=0, side='#1d1f23', mat='#2a2c31', m=.85, r=.38, cc=.3, note='geanodiseerd aluminium, geborsteld; afschuining 1,5 (buiten) en 1,5 (venster); 4 torx-schroeven Ø 3,2; gegraveerde tekst',
                  svg=frame, top=True))
    return dict(key='C', title='Juweel (gunmetal frame)', sub='Premium “hart van de camera”: de sensor zit in een geborsteld gunmetal frame met afgeschuinde randen, torx-schroefjes en gegraveerde tekst. Onder saffierglas: Bayer-kleurfilter en 160 gouddraadjes in een waaier.',
                layers=L, W=38, H=38, detail='bayer')

# ---------- aanzichten ----------
def top_view(d, S, label=True):
    W, H, hoff = d['W'], d['H'], d.get('Hoff', 0)
    pw, ph = W*S + 120, H*S + 90
    cx, cy = pw/2, (ph-30)/2 - hoff*S + 10
    g = ''.join(L['svg'] for L in d['layers'])
    s = f'<svg width="{f(pw)}" height="{f(ph)}" viewBox="0 0 {f(pw)} {f(ph)}" xmlns="http://www.w3.org/2000/svg">{defs()}'
    s += f'<g transform="translate({f(cx)} {f(cy)}) scale({S})" filter="url(#sh)">{g}</g>'
    if label:
        # maatlijnen
        bw = max(L['w'] for L in d['layers'] if L['z'] >= 0)
        x0, x1 = cx - W/2*S, cx + W/2*S
        yb = cy + (d['layers'][0]['h']/2 if d['key'] != 'B' else 13)*S + 18 + (18*S if d['key']=='B' else 0)
        s += dim(x0, yb, x1, yb, f'{f(W)} mm')
        y0, y1 = cy - (d['layers'][-1]['h'] if d['key']=='C' else d['layers'][0]['h'])/2*S, cy + (d['layers'][-1]['h'] if d['key']=='C' else d['layers'][0]['h'])/2*S
        s += dim(x1 + 20, y0, x1 + 20, y1, f'{f(d["layers"][-1]["h"] if d["key"]=="C" else d["layers"][0]["h"])} mm', vertical=True)
        # snijlijn A–A
        s += f'<line x1="{f(x0-24)}" y1="{f(cy)}" x2="{f(x1+8)}" y2="{f(cy)}" stroke="#ff5a4d" stroke-width="1" stroke-dasharray="10 4 2 4"/>'
        s += f'<text x="{f(x0-30)}" y="{f(cy+4)}" font-size="11" fill="#ff5a4d" font-family="Inter" font-weight="600" text-anchor="end">A</text>'
    return s + '</svg>'

def dim(x1, y1, x2, y2, lab, vertical=False):
    c = '#9aa0aa'
    s = f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{c}" stroke-width=".8"/>'
    if vertical:
        s += f'<line x1="{f(x1-5)}" y1="{f(y1)}" x2="{f(x1+5)}" y2="{f(y1)}" stroke="{c}" stroke-width=".8"/><line x1="{f(x1-5)}" y1="{f(y2)}" x2="{f(x1+5)}" y2="{f(y2)}" stroke="{c}" stroke-width=".8"/>'
        s += f'<text x="{f(x1+8)}" y="{f((y1+y2)/2+4)}" font-size="10.5" fill="{c}" font-family="JetBrains Mono">{lab}</text>'
    else:
        s += f'<line x1="{f(x1)}" y1="{f(y1-5)}" x2="{f(x1)}" y2="{f(y1+5)}" stroke="{c}" stroke-width=".8"/><line x1="{f(x2)}" y1="{f(y2-5)}" x2="{f(x2)}" y2="{f(y2+5)}" stroke="{c}" stroke-width=".8"/>'
        s += f'<text x="{f((x1+x2)/2)}" y="{f(y1-6)}" font-size="10.5" fill="{c}" font-family="JetBrains Mono" text-anchor="middle">{lab}</text>'
    return s

def iso_view(d, s=4.6, gap=8.5):
    Ls = sorted(d['layers'], key=lambda L: (L.get('top', False), L['z']))
    n = len(Ls)
    pw = 470; ph = 120 + n*gap*s*1.0 + 40*s*S30
    cx = pw/2 - 10
    out = f'<svg width="{pw}" height="{f(ph)}" viewBox="0 0 {pw} {f(ph)}" xmlns="http://www.w3.org/2000/svg">{defs()}'
    base = ph - 40*s*S30 * .5 - 30
    for i, L in enumerate(Ls):
        zy = base - i*gap*s
        w, h, t = L['w'], L['h'], max(L['t'], .15)*3.0   # dikte ×3 voor leesbaarheid
        a, b, c, dd = C30*s, S30*s, -C30*s, S30*s
        P = lambda x, y, zz=0: (cx + a*x + c*y, zy + b*x + dd*y + zz*s)
        # zijvlakken (voor en rechts)
        p1, p2, p3 = P(-w/2, h/2), P(w/2, h/2), P(w/2, -h/2)
        q1, q2, q3 = P(-w/2, h/2, t), P(w/2, h/2, t), P(w/2, -h/2, t)
        out += f'<polygon points="{f(p1[0])},{f(p1[1])} {f(p2[0])},{f(p2[1])} {f(q2[0])},{f(q2[1])} {f(q1[0])},{f(q1[1])}" fill="{L["side"]}"/>'
        out += f'<polygon points="{f(p2[0])},{f(p2[1])} {f(p3[0])},{f(p3[1])} {f(q3[0])},{f(q3[1])} {f(q2[0])},{f(q2[1])}" fill="{L["side"]}" style="filter:brightness(1.35)"/>'
        out += f'<g transform="matrix({f(a)} {f(b)} {f(c)} {f(dd)} {f(cx)} {f(zy)})">{L["svg"]}</g>'
        lx, ly = P(-w/2, -h/2)
        out += f'<text x="14" y="{f(zy+4)}" font-size="10" fill="#c9ccd2" font-family="Inter" font-weight="500">{L["n"]}</text>'
        out += f'<line x1="{f(14+len(L["n"])*5.3+6)}" y1="{f(zy)}" x2="{f(lx-4)}" y2="{f(zy)}" stroke="#4a4e56" stroke-width=".7" stroke-dasharray="2 3"/>'
    return out + '</svg>'

def section(d, S=8.2, V=26):
    Ls = sorted(d['layers'], key=lambda L: L['z'])
    W = max(L['w'] for L in Ls); Z = max(L['z']+L['t'] for L in Ls)
    pw, ph = W*S + 170, Z*V + 70
    x0, yb = 30 + W*S/2, ph - 30
    out = f'<svg width="{f(pw)}" height="{f(ph)}" viewBox="0 0 {f(pw)} {f(ph)}" xmlns="http://www.w3.org/2000/svg">{defs()}'
    fills = {'#d6ad5a': 'url(#gold)', '#9ea1a7': '#9ea1a7'}
    for L in Ls:
        x, w, y, h = x0 - L['w']/2*S, L['w']*S, yb - (L['z']+L['t'])*V, L['t']*V
        fill = fills.get(L['mat'], L['mat'])
        glassy = 'glas' in L['n'].lower() or 'filter' in L['n'].lower()
        if L.get('top'):  # frame: twee wangen met venster
            win = 22.4*S
            out += f'<path d="M{f(x)} {f(y+h)} V{f(y+1.5*V*.35)} L{f(x+1.5*S)} {f(y)} H{f(x0-win/2-1.5*S)} L{f(x0-win/2)} {f(y+1.5*V*.35)} V{f(y+h)} Z" fill="url(#gun)" stroke="#5b5f66" stroke-width=".6"/>'
            out += f'<path d="M{f(x+w)} {f(y+h)} V{f(y+1.5*V*.35)} L{f(x+w-1.5*S)} {f(y)} H{f(x0+win/2+1.5*S)} L{f(x0+win/2)} {f(y+1.5*V*.35)} V{f(y+h)} Z" fill="url(#gun)" stroke="#5b5f66" stroke-width=".6"/>'
            continue
        if 'Keramische' in L['n']:
            cav = (20.5 if d['key']=='A' else 21)*S; dep = (1.2 if d['key']=='A' else 1.4)*V
            out += f'<path d="M{f(x)} {f(y)} H{f(x0-cav/2)} V{f(y+dep)} H{f(x0+cav/2)} V{f(y)} H{f(x+w)} V{f(y+h)} H{f(x)} Z" fill="{fill}" stroke="#3a3b40" stroke-width=".6"/>'
            continue
        if 'Lijm' in L['n'] or 'afdicht' in L['n'] or 'Houder' in L['n'] or 'bondrand' in L['n']:
            iw = {'Lijm': 19.6, 'afdicht': 19.4, 'Houder': 20.4, 'bondrand': 17.6}
            k = next(k for k in iw if k in L['n']); inner = iw[k]*S
            out += f'<rect x="{f(x)}" y="{f(y)}" width="{f((w-inner)/2)}" height="{f(h)}" fill="{fill}" stroke="#55565b" stroke-width=".4"/>'
            out += f'<rect x="{f(x0+inner/2)}" y="{f(y)}" width="{f((w-inner)/2)}" height="{f(h)}" fill="{fill}" stroke="#55565b" stroke-width=".4"/>'
            continue
        if 'Die' in L['n'] or 'die' in L['n']:
            dw = (15 if d['key'] != 'B' else 16)*S; dh = (.4 if d['key'] != 'B' else .35)*V
            out += f'<rect x="{f(x0-dw/2)}" y="{f(yb-(L["z"]+dh/V)*V)}" width="{f(dw)}" height="{f(dh)}" fill="url(#irid)" stroke="#6a6d75" stroke-width=".4"/>'
            if d['key'] == 'B':
                out += f'<rect x="{f(x)}" y="{f(y)}" width="{f(1.0*S)}" height="{f(h)}" rx="3" fill="#050506" stroke="#333" stroke-width=".4"/><rect x="{f(x+w-1.0*S)}" y="{f(y)}" width="{f(1.0*S)}" height="{f(h)}" rx="3" fill="#050506" stroke="#333" stroke-width=".4"/>'
            # bonddraad-lussen
            for sgn in (-1, 1):
                ax, ay = x0 + sgn*(dw/2 - .4*S), yb-(L['z']+dh/V)*V
                bx = x0 + sgn*((9.3 if d['key']=='A' else 9.7 if d['key']=='C' else 8.0)*S)
                by = yb - ((3.2 if d['key']=='A' else 1.2 if d['key']=='B' else .9)*V)
                out += f'<path d="M{f(ax)} {f(ay)} C{f(ax)} {f(ay-.55*V)} {f(bx)} {f(min(ay,by)-.35*V)} {f(bx)} {f(by)}" stroke="#e6b65e" stroke-width="1.1" fill="none"/>'
            continue
        out += f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="{"rgba(150,140,255,.22)" if glassy else fill}" stroke="{"#c9c4ff" if glassy else "#45474d"}" stroke-width=".6"/>'
    # hoogtemaat
    out += dim(x0 + W*S/2 + 20, yb - Z*V, x0 + W*S/2 + 20, yb, f'{f(Z)} mm', vertical=True)
    out += f'<text x="{f(30)}" y="16" font-size="10" fill="#7d828c" font-family="Inter">Doorsnede A–A · hoogte ×{round(V/S)} overdreven</text>'
    return out + '</svg>'

def detail(d):
    if d['detail'] == 'bond':
        # hoek van die + bondrand, 4 × 3 mm, 70 px/mm
        S = 70; out = f'<svg width="300" height="230" viewBox="0 0 300 230" xmlns="http://www.w3.org/2000/svg">{defs()}<g transform="scale({S}) translate(-4.6 -4.4)">'
        A = d['layers']; out += A[2]['svg'] + A[3]['svg'] + '</g>'
        out += '<rect x=".5" y=".5" width="299" height="229" fill="none" stroke="#3a3d44"/>'
        return out + '<text x="10" y="220" font-size="10" fill="#9aa0aa" font-family="Inter">Detail: hoek die ↔ bondrand (×70)</text></svg>'
    if d['detail'] == 'mla':
        S = 90; out = f'<svg width="300" height="230" viewBox="0 0 300 230" xmlns="http://www.w3.org/2000/svg">{defs()}<g transform="scale({S}) translate(3.6 7.7)">'
        out += d['layers'][3]['svg'] + '</g><rect x=".5" y=".5" width="299" height="229" fill="none" stroke="#3a3d44"/>'
        return out + '<text x="10" y="220" font-size="10" fill="#9aa0aa" font-family="Inter">Detail: micro-lenzen, pads en dam (×90)</text></svg>'
    S = 160; out = f'<svg width="300" height="230" viewBox="0 0 300 230" xmlns="http://www.w3.org/2000/svg">{defs()}<g transform="scale({S}) translate(-5.75 -5.55)">'
    out += d['layers'][2]['svg'] + '</g><rect x=".5" y=".5" width="299" height="229" fill="none" stroke="#3a3d44"/>'
    return out + '<text x="10" y="220" font-size="10" fill="#e6e7ea" font-family="Inter" style="paint-order:stroke" stroke="#000" stroke-width="3">Detail: RGGB-filter, koperrand, pads (×160)</text></svg>'

def table(d):
    rows = ''
    for L in sorted(d['layers'], key=lambda L: L['z']):
        sw = L['mat']
        rows += (f'<tr><td>{L["n"]}</td><td class="m">{f(L["w"])} × {f(L["h"])}</td><td class="m">{f(L["t"])}</td><td class="m">{f(L["z"])}</td>'
                 f'<td><span class="sw" style="background:{sw}"></span><span class="m">{sw}</span></td><td class="m">{f(L["m"])}</td><td class="m">{f(L["r"])}</td><td class="m">{f(L["cc"])}</td><td class="nt">{L["note"]}</td></tr>')
    return ('<table><tr><th>Laag</th><th>Maat (mm)</th><th>Dikte</th><th>Hoogte z</th><th>Kleur</th><th>Metal</th><th>Ruwheid</th><th>Clearcoat</th><th>Opmerking</th></tr>'
            + rows + '</table>')

CSS = '''@page{size:297mm 210mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#0b0c0e;color:#e9e9ec;font-family:Inter,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:297mm;height:210mm;padding:12mm 13mm 10mm;position:relative;overflow:hidden;page-break-after:always;background:radial-gradient(120% 90% at 70% 20%,#16181c 0,#0b0c0e 60%)}
.k{font-size:9px;letter-spacing:.22em;text-transform:uppercase;color:#8e8e94}
h1{font-weight:300;font-size:30px;letter-spacing:-.02em;margin-top:4px}
h2{font-weight:300;font-size:24px;letter-spacing:-.02em;margin-top:3px}
.sub{font-size:11px;color:#a3a3a9;line-height:1.55;max-width:150mm;margin-top:6px;font-weight:300}
.foot{position:absolute;left:13mm;right:13mm;bottom:7mm;display:flex;justify-content:space-between;font-size:8.5px;color:#5f6168;letter-spacing:.06em}
.row{display:flex;gap:6mm;align-items:flex-start}
table{border-collapse:collapse;width:100%;font-size:8.6px;margin-top:4mm}
th{text-align:left;font-weight:500;color:#8e8e94;padding:3px 6px;border-bottom:1px solid #2c2f35;font-size:8px;letter-spacing:.08em;text-transform:uppercase}
td{padding:3.2px 6px;border-bottom:1px solid #1b1d22;vertical-align:middle;color:#d4d5d9}
td.m,span.m{font-family:"JetBrains Mono";font-size:8.2px;color:#c3c6cc}
td.nt{color:#9a9ca3;font-weight:300}
.sw{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px;border:1px solid #3a3d44}
.card{flex:1;background:#101215;border:1px solid #1f2227;border-radius:10px;padding:5mm;display:flex;flex-direction:column;align-items:center}
.card .t{font-size:16px;font-weight:400;margin-top:3mm;align-self:flex-start}
.card p{font-size:9.5px;color:#9a9ca3;line-height:1.5;font-weight:300;margin-top:2mm;align-self:flex-start}
.notes{font-size:9px;color:#a3a3a9;line-height:1.6;font-weight:300}
.notes b{color:#e9e9ec;font-weight:500}
.lab{font-size:9px;color:#8e8e94;letter-spacing:.14em;text-transform:uppercase;margin-bottom:2mm}
'''

def build():
    D = [designA(), designB(), designC()]
    html = f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
    # overzicht
    html += '<section class="pg"><div class="k">Osmo Action 6 · kerstlijst-intro · onderdeel 2/5</div><h1>Sensor-chip — 3 ontwerpen</h1>'
    html += '<p class="sub">Elk ontwerp is een 1:1 bouwplan: alle maten in mm, laagopbouw met hoogtes, kleuren en materiaalwaarden. Wat hier getekend staat, komt exact zo in het 3D-model (1 eenheid = 10 mm). Kies er één, of combineer (bv. frame van C met de die van A).</p>'
    html += '<div class="row" style="margin-top:7mm">'
    for d in D:
        html += f'<div class="card">{top_view(d, 4.9 if d["key"]!="B" else 4.6, label=False)}<div class="t">{d["key"]} · {d["title"]}</div><p>{d["sub"]}</p></div>'
    html += '</div><div class="foot"><span>Ontwerpblad sensor-chip · v1</span><span>maten in mm · 1 eenheid = 10 mm</span></div></section>'
    for d in D:
        # blad 1: bovenaanzicht + exploded
        html += f'<section class="pg"><div class="k">Ontwerp {d["key"]} · blad 1/2 · aanzichten</div><h2>{d["title"]}</h2><p class="sub">{d["sub"]}</p>'
        html += f'<div class="row" style="margin-top:4mm"><div><div class="lab">Bovenaanzicht 1:1 ×11</div>{top_view(d, 10.2 if d["key"]!="B" else 9.2)}</div>'
        html += f'<div><div class="lab">Exploded — laagopbouw (dikte ×3)</div>{iso_view(d, s=4.3 if d["key"]=="C" else 4.7)}</div></div>'
        html += f'<div class="foot"><span>Ontwerp {d["key"]} · {d["title"]}</span><span>maten in mm · 1 eenheid = 10 mm</span></div></section>'
        # blad 2: doorsnede, detail, materialen
        html += f'<section class="pg"><div class="k">Ontwerp {d["key"]} · blad 2/2 · techniek</div><h2>{d["title"]} — opbouw en materialen</h2>'
        html += f'<div class="row" style="margin-top:5mm"><div>{section(d)}</div><div>{detail(d)}</div></div>'
        html += table(d)
        html += f'<div class="notes" style="margin-top:4mm"><b>3D-bouw:</b> elke laag = RoundedBox of geëxtrudeerde afgeronde rechthoek op hoogte z; ringen = shape met gat; patronen (pixelraster, micro-lenzen, Bayer, geborsteld, gravure) = canvas-texturen 2048 px op exact deze maten; bonddraadjes = TubeGeometry Ø 0,05 mm langs een boog (lus zoals in de doorsnede); glas = MeshPhysical met transmissie/clearcoat en de vermelde AR-kleur als reflectietint.</div>'
        html += f'<div class="foot"><span>Ontwerp {d["key"]} · {d["title"]}</span><span>maten in mm · 1 eenheid = 10 mm</span></div></section>'
    html += '</body></html>'
    out = pathlib.Path('designs/chip_designs.html'); out.write_text(html)
    return out

async def shoot(src, prefix):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        pg = await b.new_page(viewport={'width': 1123, 'height': 794}, device_scale_factor=2)
        await pg.goto(src.resolve().as_uri()); await pg.wait_for_timeout(500)
        secs = await pg.query_selector_all('section.pg')
        for i, el in enumerate(secs):
            await el.screenshot(path=f'designs/{prefix}_{i+1}.png')
        await b.close()
    return len(secs)

if __name__ == '__main__':
    n = asyncio.run(shoot(build(), 'chip'))
    print(n, 'bladen')
