# Ontwerpbeelden (PNG) van elk onderdeel vanuit een paar kanten: voor, schuin (3/4), zij/achter.
# Draai vanuit de root van de repo: python designs/views.py  -> designs/<onderdeel>.png
import math, random, asyncio, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from chip_designs import designA, designB, designC, defs, rect, rectAt, ring, circ, text, f, cap0402, screw, C30, S30

# ---------- extra texturen ----------
def defs2():
    return '''<defs>
  <filter id="sandF" x="0" y="0" width="100%" height="100%" primitiveUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="5.5" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 2.0 -.95"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="brushF" x="0" y="0" width="100%" height="100%" primitiveUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".05 4" numOctaves="2" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.6 -.62"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <linearGradient id="topL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
  <linearGradient id="refl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfd8ea" stop-opacity="0"/><stop offset=".3" stop-color="#cfd8ea" stop-opacity=".16"/><stop offset=".34" stop-color="#cfd8ea" stop-opacity=".02"/><stop offset=".55" stop-color="#cfd8ea" stop-opacity=".07"/><stop offset=".6" stop-color="#cfd8ea" stop-opacity="0"/><stop offset="1" stop-color="#cfd8ea" stop-opacity=".05"/></linearGradient>
  <linearGradient id="ti" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b7b0a4"/><stop offset=".45" stop-color="#7e786e"/><stop offset=".7" stop-color="#a59e91"/><stop offset="1" stop-color="#6a655c"/></linearGradient>
  <radialGradient id="lensG" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#1a1d2a"/><stop offset=".55" stop-color="#07080c"/><stop offset="1" stop-color="#020203"/></radialGradient>
  <radialGradient id="cellG" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#d9dce2"/><stop offset=".6" stop-color="#9da2ab"/><stop offset="1" stop-color="#6d727b"/></radialGradient>
  <radialGradient id="ledG"><stop offset="0" stop-color="#eafff4"/><stop offset=".4" stop-color="#7dffc0"/><stop offset="1" stop-color="#7dffc0" stop-opacity="0"/></radialGradient>
  <pattern id="carbon" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#0d0e10"/>
    <rect x=".05" y=".05" width=".9" height=".9" fill="#2a2c31"/><rect x="1.05" y="1.05" width=".9" height=".9" fill="#2a2c31"/>
    <rect x="1.05" y=".05" width=".9" height=".9" fill="#17181b"/><rect x=".05" y="1.05" width=".9" height=".9" fill="#17181b"/>
    <rect x=".05" y=".05" width=".9" height=".3" fill="#fff" fill-opacity=".07"/><rect x="1.05" y="1.05" width=".9" height=".3" fill="#fff" fill-opacity=".07"/></pattern>
  <pattern id="knurl" width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.2" height="1.2" fill="#2d3035"/><rect width="1.0" height="1.0" fill="#4a4e55"/><rect width="1.0" height=".35" fill="#fff" fill-opacity=".12"/></pattern>
  <pattern id="mesh" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="1.6" fill="none" stroke="#c8d2e0" stroke-opacity=".12" stroke-width=".06"/></pattern>
  <pattern id="pentile" width=".6" height=".6" patternUnits="userSpaceOnUse"><rect width=".6" height=".6" fill="#050506"/><rect x=".05" y=".05" width=".22" height=".12" fill="#9b1c22"/><rect x=".33" y=".05" width=".22" height=".12" fill="#1c3f9b"/><circle cx=".16" cy=".4" r=".08" fill="#1f8a3a"/><circle cx=".44" cy=".4" r=".08" fill="#1f8a3a"/></pattern>
</defs>'''

def sand(w, h, r, base='#141417', op=.2):
    return rect(w, h, base, r) + f'<rect x="{f(-w/2)}" y="{f(-h/2)}" width="{f(w)}" height="{f(h)}" rx="{f(r)}" fill="#c9ccd2" opacity="{op}" filter="url(#sandF)"/>' + rect(w, h, 'url(#topL)', r)
def brushed(w, h, r, base, op=.35):
    return rect(w, h, base, r) + f'<rect x="{f(-w/2)}" y="{f(-h/2)}" width="{f(w)}" height="{f(h)}" rx="{f(r)}" fill="#fff" opacity="{op}" filter="url(#brushF)"/>' + rect(w, h, 'url(#topL)', r)
def glass(w, h, r):
    return rect(w, h, '#040405', r, 'stroke="#2c2e33" stroke-width=".25"') + rect(w, h, 'url(#refl)', r)

# ---------- projecties ----------
def iso_box(w, h, d, front, right, top, s, sideshade=.32, pad=26):
    """kubus in 3/4-aanzicht: voorvlak (w×h), rechterzijvlak (d×h), bovenvlak (w×d). art in mm, middelpunt 0,0"""
    W = (w+d)*C30*s + 2*pad; H = (h + (w+d)*S30)*s + 2*pad + 20
    cx = pad + (w+d)/2*C30*s - (w-d)/2*C30*s*0; cy = pad + (h/2 + (w+d)/2*S30)*s
    cx = pad + (w/2 + d/2)*C30*s + (d/2 - w/2)*C30*s*0
    # x-min = (-w/2 - d/2)*c  -> cx = pad + (w/2+d/2)*c*s ; maar voorvlak schuift met -c*d/2 -> corrigeer
    cx = pad + (w + d)/2*C30*s
    out = f'<svg width="{f(W)}" height="{f(H)}" viewBox="0 0 {f(W)} {f(H)}" xmlns="http://www.w3.org/2000/svg">{defs()}{defs2()}'
    out += f'<ellipse cx="{f(cx + (w-d)/2*C30*s*0)}" cy="{f(cy + (h/2 + (w+d)/2*S30)*s - 4)}" rx="{f((w+d)*C30*s*.42)}" ry="{f(10)}" fill="#000" opacity=".55" filter="url(#sh)"/>'
    g = lambda m, art, shade: (f'<g transform="translate({f(cx)} {f(cy)}) scale({s}) matrix({m})">{art}'
                               + (f'<rect x="-500" y="-500" width="1000" height="1000" fill="#000" opacity="{shade}" style="mix-blend-mode:multiply"/>' if False else '') + '</g>')
    def clip(art, ww, hh, rr, shade, sh_col='#000'):
        cid = f'c{random.randint(0, 10**9)}'
        return (f'<clipPath id="{cid}"><rect x="{f(-ww/2)}" y="{f(-hh/2)}" width="{f(ww)}" height="{f(hh)}" rx="{f(rr)}"/></clipPath>'
                f'<g clip-path="url(#{cid})">{art}<rect x="{f(-ww/2)}" y="{f(-hh/2)}" width="{f(ww)}" height="{f(hh)}" fill="{sh_col}" opacity="{shade}"/></g>')
    c, sn = C30, S30
    out += g(f'{f(c)} {f(sn)} {f(-c)} {f(sn)} 0 {f(-h/2)}', clip(top[0], w, d, top[1], 0, '#fff'), 0)
    out += g(f'{f(c)} {f(-sn)} 0 1 {f(c*w/2)} {f(sn*w/2)}', clip(right[0], d, h, right[1], sideshade), 0)
    out += g(f'{f(c)} {f(sn)} 0 1 {f(-c*d/2)} {f(sn*d/2)}', clip(front[0], w, h, front[1], 0), 0)
    return out + '</svg>'

def flat(w, h, art, s, pad=26, shadow=True):
    W, H = w*s + 2*pad, h*s + 2*pad + 14
    out = f'<svg width="{f(W)}" height="{f(H)}" viewBox="0 0 {f(W)} {f(H)}" xmlns="http://www.w3.org/2000/svg">{defs()}{defs2()}'
    if shadow: out += f'<ellipse cx="{f(W/2)}" cy="{f(pad + h*s + 6)}" rx="{f(w*s*.42)}" ry="8" fill="#000" opacity=".6" filter="url(#sh)"/>'
    return out + f'<g transform="translate({f(W/2)} {f(pad + h*s/2)}) scale({s})" filter="url(#sh)">{art}</g></svg>'

# ---------- CHIP: 3 ontwerpen ----------
def chip_iso(d, s=5.2, ex=2.2):
    Ls = sorted(d['layers'], key=lambda L: (L['z'], L.get('top', False)))
    W = max(L['w'] for L in Ls); H = max(L['h'] for L in Ls) + d.get('Hoff', 0)*2
    pw, ph = (W+H)*C30*s + 60, (W+H)*S30*s + 12*ex*s + 60
    cx, base = pw/2, ph/2 + 6*ex*s*.5 + 10
    out = f'<svg width="{f(pw)}" height="{f(ph)}" viewBox="0 0 {f(pw)} {f(ph)}" xmlns="http://www.w3.org/2000/svg">{defs()}{defs2()}'
    out += f'<ellipse cx="{f(cx)}" cy="{f(base + (W+H)/2*S30*s*.9)}" rx="{f(W*s*.7)}" ry="12" fill="#000" opacity=".6" filter="url(#sh)"/>'
    a, b, c, dd = C30*s, S30*s, -C30*s, S30*s
    for L in Ls:
        zy = base - L['z']*ex*s; w, h, t = L['w'], L['h'], max(L['t'], .12)*ex
        P = lambda x, y, zz=0: (cx + a*x + c*y, zy + b*x + dd*y + zz*s)
        p1, p2, p3 = P(-w/2, h/2), P(w/2, h/2), P(w/2, -h/2); q1, q2, q3 = P(-w/2, h/2, t), P(w/2, h/2, t), P(w/2, -h/2, t)
        if not L.get('top'):
            out += f'<polygon points="{f(p1[0])},{f(p1[1])} {f(p2[0])},{f(p2[1])} {f(q2[0])},{f(q2[1])} {f(q1[0])},{f(q1[1])}" fill="{L["side"]}"/>'
            out += f'<polygon points="{f(p2[0])},{f(p2[1])} {f(p3[0])},{f(p3[1])} {f(q3[0])},{f(q3[1])} {f(q2[0])},{f(q2[1])}" fill="{L["side"]}" style="filter:brightness(1.4)"/>'
        else:
            zy2 = base - (L['z'])*ex*s
            P2 = lambda x, y, zz=0: (cx + a*x + c*y, zy2 + b*x + dd*y + zz*s)
            p1, p2, p3 = P2(-w/2, h/2), P2(w/2, h/2), P2(w/2, -h/2); q1, q2, q3 = P2(-w/2, h/2, t), P2(w/2, h/2, t), P2(w/2, -h/2, t)
            out += f'<polygon points="{f(p1[0])},{f(p1[1])} {f(p2[0])},{f(p2[1])} {f(q2[0])},{f(q2[1])} {f(q1[0])},{f(q1[1])}" fill="#1f2125"/>'
            out += f'<polygon points="{f(p2[0])},{f(p2[1])} {f(p3[0])},{f(p3[1])} {f(q3[0])},{f(q3[1])} {f(q2[0])},{f(q2[1])}" fill="#34373d"/>'
            zy = base - (L['z'] + L['t'])*ex*s
        out += f'<g transform="matrix({f(a)} {f(b)} {f(c)} {f(dd)} {f(cx)} {f(zy)})">{L["svg"]}</g>'
    return out + '</svg>'

def chip_side(d, s=7, ex=2.2):
    Ls = sorted(d['layers'], key=lambda L: L['z'])
    W = max(L['w'] for L in Ls); Z = max(L['z']+L['t'] for L in Ls)
    pw, ph = W*s + 60, Z*ex*s + 90
    x0, yb = pw/2, ph - 40
    out = f'<svg width="{f(pw)}" height="{f(ph)}" viewBox="0 0 {f(pw)} {f(ph)}" xmlns="http://www.w3.org/2000/svg">{defs()}{defs2()}'
    out += f'<ellipse cx="{f(x0)}" cy="{f(yb+6)}" rx="{f(W*s*.48)}" ry="6" fill="#000" opacity=".7" filter="url(#sh)"/>'
    for L in Ls:
        glassy = 'glas' in L['n'].lower() or 'filter' in L['n'].lower()
        fill = 'url(#gold)' if L['mat'] == '#d6ad5a' else ('url(#gun)' if L.get('top') else L['side'])
        x, w, y, h = x0 - L['w']/2*s, L['w']*s, yb - (L['z']+L['t'])*ex*s, max(L['t']*ex*s, 1.2)
        out += f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(min(3, h/2))}" fill="{"rgba(150,140,255,.35)" if glassy else fill}" stroke="#ffffff" stroke-opacity=".08" stroke-width=".8"/>'
        out += f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(min(h, 2))}" fill="#fff" opacity=".12"/>'
        if 'flex' in L['n']:
            out += f'<path d="M{f(x0-5*s)} {f(y+h)} h{f(10*s)} v6 h{f(-10*s)} Z" fill="url(#amber)"/>'
    return out + '</svg>'

# ---------- BATTERIJ: 3 ontwerpen (44,2 × 34,4 × 12,1) ----------
BL, BW, BD = 44.2, 34.4, 12.1
def contacts_top(base='#141518', accent=None):
    s = rect(BL, BD, base, 1.2) + rect(BL, BD, 'url(#topL)', 1.2) + rectAt(0, 0, 17, 4.2, '#050506', 1.2)
    s += ''.join(rectAt(x, 0, 2.6, 2.2, 'url(#gold)', .3) for x in (-4.8, 0, 4.8))
    s += rectAt(-13.5, 0, 3, 1.6, '#050506', .6) + rectAt(13.5, 0, 3, 1.6, '#050506', .6)
    if accent: s += rectAt(0, 4.6, 30, .5, accent, .25)
    return s
def grip_side(base='#141518', rib='#0a0a0b', accent=None):
    s = rect(BD, BW, base, 1.2) + rect(BD, BW, 'url(#topL)', 1.2) + rectAt(0, 0, 8.6, 17, '#0c0c0d', 1.5)
    s += ''.join(rectAt(0, -7 + i*1.4, 7.4, .6, rib, .3) + rectAt(0, -7.2 + i*1.4, 7.4, .18, '#fff', .1, 'opacity=".08"') for i in range(11))
    if accent: s += rectAt(0, 0, .5, 26, accent, .25)
    return s

def batt1():
    fr = brushed(BL, BW, 1.6, '#1a1b1f', .3)
    fr += text(-18.6, -9.5, 'Osmo Action', 2.2, '#e6e6e8', 'start', 500) + text(-18.6, -5.2, 'Extreme Battery Plus', 3.3, '#f4f4f6', 'start', 700)
    fr += text(-18.6, -1.2, '1950 mAh  ·  7.74 V  ·  15.09 Wh', 1.45, '#9b9ea4', 'start', 500) + text(-18.6, 1.2, 'Li-ion Polymer Battery', 1.45, '#9b9ea4', 'start', 500)
    fr += f'<line x1="-18.6" y1="4" x2="18.6" y2="4" stroke="#55585e" stroke-width=".12"/>'
    fr += text(-18.6, 7.2, 'Operating temp. -20 °C ~ 45 °C', 1.15, '#6e7177', 'start') + text(-18.6, 9.2, 'BCX204-1950-7.74', 1.15, '#6e7177', 'start')
    fr += f'<g transform="translate(11 12)" stroke="#7a7d83" stroke-width=".18" fill="none"><rect x="0" y="-1.4" width="2.6" height="2.8" rx=".3"/><path d="M3.8 -1.4l2.2 2.8M6 -1.4l-2.2 2.8"/><circle cx="8.6" cy="0" r="1.3"/><path d="M8.3 -.8l-.5 .9h1l-.5 .9"/></g>'
    back = brushed(BL, BW, 1.6, '#1a1b1f', .3) + qr(12.5, -3, 9) + text(-18.6, -7, 'Li-ion 7.74 V  1950 mAh  15.09 Wh', 1.3, '#a7aab0', 'start', 500)
    back += ''.join(f'<rect x="-18.6" y="{-4.6 + i*1.9}" width="{f(20 - (i*3) % 7)}" height=".55" fill="#3a3c41" rx=".2"/>' for i in range(7))
    return dict(n='1 · Graphite Pro', d='Dicht bij het origineel: geborsteld grafiet, witte print, geribde ontgrendelknoppen, 3 gouden contacten.',
                front=(fr, 1.6), back=(back, 1.6), top=(contacts_top(), 1.2), side=(grip_side(), 1.2))

def batt2():
    inner = rect(BL, BW, '#0b0d10', 1.6)
    inner += rectAt(0, 3.2, 38, 24, 'url(#cellG)', 2.2) + ''.join(f'<path d="M{-18 + i*4.4} -8.6 q2 {6 + (i%3)} 0.6 {20}" stroke="#fff" stroke-opacity=".18" stroke-width=".5" fill="none"/>' for i in range(9))
    inner += rectAt(-6, -10.4, 3, 3.2, '#c9ccd2', .2) + rectAt(6, -10.4, 3, 3.2, '#c9ccd2', .2)
    inner += rectAt(0, -13.6, 40, 5, '#0e1712', .5) + ''.join(rectAt(-16 + i*3.4, -13.6, 1.6, 1.0, ['#121214', '#b59a6a', '#121214', 'url(#silver)'][i % 4], .15) for i in range(10))
    inner += rectAt(-1.5, -13.6, 4, 3, '#121214', .3) + text(-1.5, -13.2, 'BMS', .9, '#6c6f75', 'middle', 600)
    smoke = f'<rect x="{-BL/2}" y="{-BW/2}" width="{BL}" height="{BW}" rx="1.6" fill="#0b0d12" opacity=".55"/>' + rect(BL, BW, 'url(#refl)', 1.6) + rect(BL, BW, 'url(#topL)', 1.6)
    fr = inner + smoke + text(18.6, 14.2, '1950', 2.4, '#ff7a1a', 'end', 700) + text(18.6, 15.9, 'mAh · EXTREME+', .95, '#c9ccd2', 'end', 500, 'letter-spacing=".2"')
    back = inner + smoke + rectAt(-9, 8, 18, 9, '#16171a', .8) + text(-16.5, 5.8, 'EXTREME+ 1950', 1.3, '#e6e6e8', 'start', 600) + text(-16.5, 8, '7.74 V · 15.09 Wh', 1.0, '#9b9ea4', 'start') + qr(-3, 8, 5.5)
    return dict(n='2 · Smoked Tech', d='Gerookt doorschijnende behuizing: je ziet de zilveren cel en de BMS-print erin. Oranje accent.',
                front=(fr, 1.6), back=(back, 1.6), top=(contacts_top('#0f1115', '#ff7a1a'), 1.2), side=(grip_side('#0f1115', '#08090a', '#ff7a1a'), 1.2))

def batt3():
    fr = rect(BL, BW, 'url(#carbon)', 1.6) + rect(BL, BW, 'url(#refl)', 1.6)
    for sx in (-1, 1):
        x = sx*(BL/2 - 4.2)
        fr += f'<g transform="translate({x} 0)">' + brushed(8.4, BW, 1.4, '#2b2e33', .45) + rectAt(-sx*4.0, 0, .35, BW - 2, '#8a8f98', 0, 'opacity=".6"') + '</g>'
    fr += text(0, -9, 'EXTREME', 3.0, '#d8dbe0', 'middle', 300, 'letter-spacing=".8"') + text(0, -5.8, '1950 mAh  ·  15.09 Wh', 1.3, '#8e9299', 'middle', 500, 'letter-spacing=".2"')
    fr += ''.join(circ(-4.5 + i*3, 11, .9, 'url(#ledG)' if i < 3 else '#1a1b1e') + circ(-4.5 + i*3, 11, .55, '#eafff4' if i < 3 else '#2a2c30') for i in range(4))
    back = rect(BL, BW, 'url(#carbon)', 1.6) + rect(BL, BW, 'url(#refl)', 1.6) + ''.join(f'<g transform="translate({sx*(BL/2-4.2)} 0)">' + brushed(8.4, BW, 1.4, '#2b2e33', .45) + '</g>' for sx in (-1, 1)) + qr(0, 0, 9, '#8e9299', '#00000000')
    top = contacts_top('#2b2e33') + circ(15.5, 0, 1.3, 'url(#silver)') + circ(15.5, 0, 1.0, '#c9ccd2')
    side = brushed(BD, BW, 1.2, '#2b2e33', .45) + rectAt(0, 0, 8, 20, 'url(#knurl)', 1.2)
    return dict(n='3 · Carbon & Alu', d='Carbon-twill middenpaneel tussen geborstelde gunmetal-uiteinden, gegraveerde tekst, 4 laad-LEDs en een knurl-grip.',
                front=(fr, 1.6), back=(back, 1.6), top=(top, 1.2), side=(side, 1.2))

def qr(x, y, size, fg='#e8e9eb', bg='#e8e9eb'):
    rnd = random.Random(int(x*100 + y)); cs = size/21
    s = f'<g transform="translate({f(x - size/2)} {f(y - size/2)})"><rect x="{f(-cs)}" y="{f(-cs)}" width="{f(size + 2*cs)}" height="{f(size + 2*cs)}" fill="{bg}" rx="{f(cs*.6)}"/>'
    col = '#16171a' if bg != '#00000000' else fg
    for i in range(21):
        for j in range(21):
            fnd = (i < 7 and j < 7) or (i < 7 and j > 13) or (i > 13 and j < 7)
            if fnd:
                ii, jj = i % 14, j % 14
                on = ii in (0, 6) or jj in (0, 6) or (1 < ii < 5 and 1 < jj < 5)
            else: on = rnd.random() > .5
            if on: s += f'<rect x="{f(j*cs)}" y="{f(i*cs)}" width="{f(cs*1.02)}" height="{f(cs*1.02)}" fill="{col}"/>'
    return s + '</g>'

# ---------- SCHERMEN: 2 ontwerpen (achter 57 × 33, voor 25 × 26) ----------
def scr_front(w, h, r, style):
    if style == 1:
        s = rect(w + 1.4, h + 1.4, '#0b0b0c', r + .7) + glass(w, h, r)
        s += ring(w - .1, h - .1, w - 2.2, h - 2.2, '#0a0a0c', r, max(.4, r - 1), 'opacity=".9"')
    else:
        s = rect(w + 2.6, h + 2.6, 'url(#ti)', r + 1.3) + f'<rect x="{f(-(w+2.6)/2)}" y="{f(-(h+2.6)/2)}" width="{f(w+2.6)}" height="{f(h+2.6)}" rx="{f(r+1.3)}" fill="#fff" opacity=".3" filter="url(#brushF)"/>'
        s += rect(w + 1.0, h + 1.0, '#050506', r + .5) + glass(w, h, r) + ring(w - .1, h - .1, w - 1.6, h - 1.6, '#0a0a0c', r, max(.4, r - .8))
    return s
def scr_back(w, h, r, style):
    if style == 1:
        s = rect(w + 1.4, h + 1.4, '#0b0b0c', r + .7) + brushed(w - 1.6, h - 1.6, max(.5, r - .8), '#8d9097', .5)
        s += rectAt(-w*.12, -h*.05, w*.42, h*.36, '#7b7e85', .5) + rectAt(-w*.12, -h*.05, w*.42, h*.36, 'none', .5, 'stroke="#a9adb4" stroke-width=".15"')
        for sx in (-1, 1):
            for sy in (-1, 1): s += screw(sx*(w/2 - .2), sy*(h/2 - 4), .6)
        s += rectAt(w*.24, -h*.12, w*.3, h*.38, '#16171a', .4) + qr(w*.24 + w*.08, -h*.12, min(w, h)*.2) + text(w*.24 - w*.13, -h*.12 - h*.12, 'AMOLED', min(w, h)*.045, '#d8d9dc', 'start', 600)
        s += f'<path d="M{f(-w*.17)} {f(h/2 - .5)} h{f(w*.34)} v4.5 h{f(-w*.34)} Z" fill="url(#amber)"/>' + rectAt(0, h/2 + 5.2, w*.36, 2.2, '#0f2a1e', .3) + rectAt(0, h/2 + 5.2, w*.24, 1.4, '#1a1a1c', .2)
    else:
        s = rect(w + 2.6, h + 2.6, 'url(#ti)', r + 1.3) + rect(w - .4, h - .4, '#1d1e21', max(.5, r - .3))
        s += rect(w - 2, h - 2, '#26272a', max(.5, r - 1)) + ''.join(f'<rect x="{f(-w/2 + 2 + i*w/9)}" y="{f(-h/2 + 1.6)}" width="{f(w/12)}" height=".5" fill="#3b3c40" rx=".2"/>' for i in range(8))
        s += rectAt(w*.28, 0, w*.18, h - 4, '#b06a35', .4) + rectAt(w*.28, 0, w*.18, h - 4, 'url(#topL)', .4)
        s += text(-w*.38, h*.1, 'GRAPHITE HEAT SPREADER', min(w, h)*.05, '#55575c', 'start', 600, 'letter-spacing=".15"')
        s += f'<path d="M{f(-w*.17)} {f(h/2 - .5)} h{f(w*.34)} v4.5 h{f(-w*.34)} Z" fill="#111214"/>' + ''.join(rectAt(-w*.15 + i*w*.3/7, h/2 + 2.4, .3, 3.6, 'url(#gold)') for i in range(8)) + rectAt(0, h/2 + 5.2, w*.36, 2.2, '#1a1a1c', .3)
    return s
def scr_side(w, h, style):
    t = 3.2
    s = rect(t, h + 1.4, '#0b0b0c', .5) + rectAt(.9, 0, .6, h + 1.4, '#0a0a0c', .2) + rectAt(-.6, 0, .6, h + .2, 'url(#silver)' if style == 1 else 'url(#ti)', .2)
    return s

# ---------- CAMERA (72,8 × 47,2 × 33,1) ----------
CW, CH, CD = 72.8, 47.2, 33.1
def lens_art(cx, cy):
    s = f'<g transform="translate({cx} {cy})">' + circ(0, 0, 19.2, '#1a1b1e') + circ(0, 0, 19.2, 'url(#topL)')
    for i in range(72):
        a = i/72*2*math.pi
        s += f'<rect x="-.38" y="-18.4" width=".76" height="1.6" rx=".2" fill="#2e3035" transform="rotate({f(math.degrees(a))})"/>'
    s += circ(0, 0, 16.9, '#202125') + circ(0, 0, 16.9, 'url(#shine)') + circ(0, 0, 15.6, '#111214')
    s += '<path id="arcT" d="M-13.6 0 A13.6 13.6 0 0 1 13.6 0" fill="none"/><path id="arcB" d="M-14.6 0 A14.6 14.6 0 0 0 14.6 0" fill="none"/>'
    s += '<text font-size="1.25" fill="#d6d8dc" font-family="Inter" font-weight="500" letter-spacing=".15"><textPath href="#arcT" startOffset="50%" text-anchor="middle">F2.0 - 4.0</textPath></text>'
    s += '<text font-size="1.2" fill="#d6d8dc" font-family="Inter" font-weight="500" letter-spacing=".15"><textPath href="#arcB" startOffset="22%" text-anchor="middle">FOV 155°</textPath></text>'
    s += '<text x="12.4" y="3.2" font-size="1.2" fill="#d6d8dc" font-family="Inter" font-weight="500" transform="rotate(-78 12.4 3.2)">1/1.1"</text>'
    s += circ(0, 0, 12.4, 'url(#lensG)') + circ(0, 0, 12.4, 'none', 'stroke="#2a2d36" stroke-width=".3"')
    s += circ(0, 0, 8.8, 'none', 'stroke="#1b2030" stroke-width=".25"') + circ(0, 0, 5.2, '#06070a', 'stroke="#22283a" stroke-width=".2"')
    s += f'<ellipse cx="-4" cy="-4.6" rx="5.4" ry="2.4" fill="#8f7bff" opacity=".18" transform="rotate(-35 -4 -4.6)"/><ellipse cx="4.6" cy="5" rx="3" ry="1.2" fill="#46d6a0" opacity=".12" transform="rotate(-35 4.6 5)"/>'
    s += circ(-5.6, -6.2, .9, '#fff', 'opacity=".5"') + circ(-3.2, -3.4, .35, '#fff', 'opacity=".4"')
    return s + '</g>'
def cam_front():
    s = sand(CW, CH, 6.2) + f'<rect x="{-CW/2+.4}" y="{-CH/2+.4}" width="{CW-.8}" height="{CH-.8}" rx="5.8" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width=".3"/>'
    s += f'<g transform="translate(-20.5 -5.5)">' + rect(26.4, 27.4, '#0a0a0b', 3.7) + glass(25, 26, 3) + '</g>'
    s += lens_art(15, -8)
    s += text(-21.2, 13.6, 'ACTION', 4.1, '#1c1d20', 'middle', 300, 'stroke="#62656c" stroke-width=".14" letter-spacing=".3"')
    s += circ(-6.7, 12.2, .45, '#060607') + rectAt(-1.8, 11.7, 6.2, 4, '#222326', 1.7, 'stroke="#33353a" stroke-width=".2"') + rectAt(-1.8, 11.7, 3, 1.5, '#e8e8ea', .7)
    s += text(27.6, 13.6, '6', 10.5, '#1c1d20', 'middle', 300, 'stroke="#62656c" stroke-width=".16"')
    s += ''.join(rectAt(28.5, 17.8 - i*1.1, 4 - i*.3, .42, '#060607', .2) for i in range(4))
    for x in (-20.5, 10.5):
        s += rectAt(x, 19.6, 11.5, 5, '#070708', 1.0) + rectAt(x + 1.5, 19.6, 5.5, 3.6, '#202125', .6) + ''.join(rectAt(x + 1.5 - 1.4 + i*.9, 19.6, .5, 3, '#0a0a0b', .2) for i in range(4))
    return s
def cam_back():
    s = sand(CW, CH, 6.2) + f'<g transform="translate(0 -1.5)">' + rect(58.6, 34.6, '#0a0a0b', 4) + glass(57, 33, 3.2) + '</g>'
    s += circ(31.5, -19, .45, '#060607') + text(0, 20.4, 'OSMO ACTION 6', 1.2, '#3a3c41', 'middle', 500, 'letter-spacing=".5"')
    return s
def cam_top():
    s = sand(CW, CD, 6.2) + f'<g transform="translate(-17 -2)">' + circ(0, 0, 4.8, '#d0141f') + circ(0, 0, 4.0, '#1f2023') + circ(0, 0, 4.0, 'url(#shine)') + '</g>'
    s += ''.join(circ(-4 + i*1.3, 9, .35, '#060607') for i in range(3))
    return s
def cam_right():
    s = sand(CD, CH, 6.2)
    s += rectAt(5.5, -9.5, 11.5, 17.5, '#0b0b0c', 2.2)
    for y, lab in ((-12.2, '⏻'), (-6.4, 'QS')):
        s += rectAt(5.5, y, 9.2, 5.4, '#1f2023', 1.8, 'stroke="#2d2f33" stroke-width=".2"') + text(5.5, y + 1.3, lab, 3.4 if lab == '⏻' else 2.6, '#5b5d62', 'middle', 700)
    s += rectAt(-2, 9.5, 22.5, 18.5, '#060607', 2) + f'<g transform="translate(-2 9.5)">' + sand(21.8, 17.8, 1.8, '#141417') + '</g>'
    s += rectAt(-6.2 + 8, 6.2, 3.6, 6.2, '#202125', 1) + ''.join(rectAt(1.8, 4.2 + i*1.0, 2.8, .35, '#060607', .15) for i in range(5))
    return s
def cam_left():
    s = sand(CD, CH, 6.2) + rectAt(1, 6, 20, 16, '#060607', 2) + f'<g transform="translate(1 6)">' + sand(19.3, 15.3, 1.8, '#141417') + '</g>'
    s += rectAt(1, 13, 6, .6, '#060607', .3) + text(1, 2.2, 'USB-C', 1.3, '#3d3f44', 'middle', 600, 'letter-spacing=".3"')
    return s

# ---------- pagina's ----------
CSS = '''*{margin:0;padding:0;box-sizing:border-box}body{background:#0b0c0e;color:#e9e9ec;font-family:Inter,sans-serif}
.pg{width:1700px;padding:56px 64px 48px;background:radial-gradient(110% 80% at 60% 10%,#17191d 0,#0b0c0e 62%)}
.k{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#8e8e94}h1{font-weight:300;font-size:44px;letter-spacing:-.02em;margin:6px 0 34px}
.row{display:grid;grid-template-columns:230px 1fr 1fr 1fr;align-items:center;gap:20px;padding:22px 0;border-top:1px solid #1d2025}
.row.c4{grid-template-columns:230px 1fr 1fr 1fr 1fr}
.nm{font-size:22px;font-weight:400}.ds{font-size:13px;color:#9a9ca3;line-height:1.55;font-weight:300;margin-top:8px}
.v{display:flex;flex-direction:column;align-items:center;justify-content:center}.v svg{max-width:100%;height:auto}.cap{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#6c6f76;margin-top:6px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:26px 40px}
'''
def V(svg, cap): return f'<div class="v">{svg}<div class="cap">{cap}</div></div>'

def page(title, kicker, rows, cls=''):
    return f'<section class="pg"><div class="k">{kicker}</div><h1>{title}</h1>' + ''.join(f'<div class="row {cls}"><div><div class="nm">{n}</div><div class="ds">{d}</div></div>{"".join(vs)}</div>' for n, d, vs in rows) + '</section>'

def build():
    P = {}
    # chip
    rows = []
    for d in (designA(), designB(), designC()):
        top = ''.join(L['svg'] for L in d['layers'])
        hh = d['H'] + d.get('Hoff', 0)*2
        rows.append((f'{d["key"]} · {d["title"]}', d['sub'], [V(flat(d['W'], hh, f'<g transform="translate(0 {f(d.get("Hoff",0))})">{top}</g>', 9.2), 'bovenkant'), V(chip_iso(d), 'schuin'), V(chip_side(d), 'zijkant')]))
    P['chip'] = page('Sensor-chip — 3 ontwerpen', 'Osmo Action 6 · ontwerpvoorstellen', rows)
    # batterij
    rows = []
    for b in (batt1(), batt2(), batt3()):
        rows.append((b['n'], b['d'], [V(flat(BL, BW, b['front'][0], 7.6), 'voorkant'), V(iso_box(BL, BW, BD, b['front'], b['side'], b['top'], 6.2), 'schuin'), V(flat(BL, BW, b['back'][0], 7.6), 'achterkant'), V(flat(BD, BW, b['side'][0], 7.6), 'zijkant')]))
    P['batterij'] = page('Batterij — 3 ontwerpen', 'Osmo Action 6 · ontwerpvoorstellen', rows, 'c4')
    # schermen
    rows = []
    for st, n, d in ((1, '1 · AMOLED-module', 'Zwart glas met zachte reflecties en een dunne zwarte rand. Achteraan geborsteld staal met schroefjes, QR-sticker en een amber flexkabel.'),
                     (2, '2 · Titanium frame', 'Glas in een geborsteld titanium kader met zwarte pakking. Achteraan een grafiet-warmteplaat met koperfolie en een matzwarte flex met goud.')):
        big = f'<g transform="translate(-16 0)">{scr_front(57, 33, 3.2, st)}</g><g transform="translate(30 0)">{scr_front(25, 26, 3, st)}</g>'
        bk = f'<g transform="translate(-16 -3)">{scr_back(57, 33, 3.2, st)}</g><g transform="translate(30 -1)">{scr_back(25, 26, 3, st)}</g>'
        rows.append((n, d, [V(flat(92, 44, big, 5.6), 'voorkant (2,5″ + 1,46″)'), V(iso_box(57, 33, 3.2, (scr_front(57, 33, 3.2, st), 3.2), (scr_side(57, 33, st), .4), (rect(57, 3.2, '#0b0b0c', .4) + rectAt(0, -.6, 57, .6, 'url(#silver)' if st == 1 else 'url(#ti)'), .4), 4.6), 'schuin'), V(flat(92, 50, bk, 5.6), 'achterkant')]))
    P['schermen'] = page('Schermen — 2 ontwerpen', 'Osmo Action 6 · ontwerpvoorstellen', rows)
    # camera
    fr, bk, tp, rt, lf = cam_front(), cam_back(), cam_top(), cam_right(), cam_left()
    cam = '<div class="grid2">'
    cam += V(flat(CW, CH, fr, 9.4), 'voorkant') + V(iso_box(CW, CH, CD, (fr, 6.2), (rt, 6.2), (tp, 6.2), 7.4), 'schuin voor')
    cam += V(flat(CW, CH, bk, 9.4), 'achterkant') + V(iso_box(CD, CH, CW, (lf, 6.2), (bk, 6.2), (tp.replace('translate(-17 -2)', 'translate(-17 -2)'), 6.2), 7.4) if False else iso_box(CW, CH, CD, (bk, 6.2), (lf, 6.2), (tp, 6.2), 7.4), 'schuin achter')
    cam += '</div>'
    cam += '<div class="grid2" style="grid-template-columns:1fr 1fr 1fr;margin-top:24px">' + V(flat(CW, CD, tp, 6.4), 'bovenkant') + V(flat(CD, CH, rt, 6.4), 'rechterzijkant') + V(flat(CD, CH, lf, 6.4), 'linkerzijkant') + '</div>'
    P['camera'] = (f'<section class="pg"><div class="k">Osmo Action 6 · ontwerpvoorstel</div><h1>Camera — zo dicht mogelijk bij het echte toestel</h1>'
                   '<p class="ds" style="max-width:900px;margin:-18px 0 26px;font-size:15px">Gezandstraald zwart (fijne korrel over alle vlakken), grote lensring met 72 ribbels en print, vierkant voorscherm, ACTION en de grote 6 als reliëf, opnameknop met rode rand, aan/uit en QS aan de zijkant, deurtje met schuifje.</p>' + cam + '</section>')
    return P

async def shoot(P):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        pg = await b.new_page(viewport={'width': 1700, 'height': 1000}, device_scale_factor=2)
        for k, html in P.items():
            src = pathlib.Path(f'designs/_{k}.html'); src.write_text(f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{html}</body></html>')
            await pg.goto(src.resolve().as_uri()); await pg.wait_for_timeout(300)
            await (await pg.query_selector('section.pg')).screenshot(path=f'designs/{k}.png')
            print(f'designs/{k}.png')
        await b.close()

if __name__ == '__main__':
    asyncio.run(shoot(build()))
