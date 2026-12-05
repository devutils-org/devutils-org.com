#!/usr/bin/env python3
"""Isometric illustrations for the blueprint art direction (the explainer
videos' look: outlined paper blocks, hatched right faces, violet accents,
boxed mono labels). Writes public/iso/<name>.svg. No dependencies.

    python3 -I scripts/iso-art.py
"""
from math import cos, sin, radians
from pathlib import Path

INK, PAPER, TOP, LEFT, RIGHT = '#17162a', '#f4f2fb', '#fdfcff', '#e6e3f3', '#f6f5fc'
ACCENT, ACCENT_TOP, ACCENT_LEFT, ACCENT2 = '#6c5cf0', '#a99bff', '#7d6ef2', '#8fb3ff'
C, S = cos(radians(30)), sin(radians(30))


class Scene:
    def __init__(self, unit, ox, oy):
        self.u, self.ox, self.oy, self.parts, self.labels = unit, ox, oy, [], []
        self.box = [1e9, 1e9, -1e9, -1e9]

    def grow(self, x, y):
        b = self.box
        b[:] = [min(b[0], x), min(b[1], y), max(b[2], x), max(b[3], y)]

    def p(self, x, y, z=0):
        return (self.ox + (x - y) * C * self.u, self.oy + (x + y) * S * self.u - z * self.u)

    def poly(self, pts, fill, extra=''):
        for a, b in pts:
            self.grow(a, b)
        d = ' '.join(f'{a:.1f},{b:.1f}' for a, b in pts)
        return f'<polygon points="{d}" fill="{fill}" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"{extra}/>'

    def platform(self, w, d, pad=0.6):
        p = self.p
        self.parts.append((-99, self.poly([p(-pad, -pad), p(w + pad, -pad), p(w + pad, d + pad), p(-pad, d + pad)], 'url(#grid)')))

    def block(self, x, y, h=1.0, w=0.82, accent=False, hatch=True, tone=None):
        p, o = self.p, (1 - w) / 2
        x0, y0, x1, y1 = x + o, y + o, x + o + w, y + o + w
        top = [p(x0, y0, h), p(x1, y0, h), p(x1, y1, h), p(x0, y1, h)]
        left = [p(x0, y1, 0), p(x1, y1, 0), p(x1, y1, h), p(x0, y1, h)]
        right = [p(x1, y0, 0), p(x1, y1, 0), p(x1, y1, h), p(x1, y0, h)]
        t, l, r = (ACCENT_TOP, ACCENT_LEFT, ACCENT) if accent else (tone or TOP, LEFT, RIGHT)
        svg = self.poly(left, l) + self.poly(right, r)
        if hatch:
            d = ' '.join(f'{a:.1f},{b:.1f}' for a, b in right)
            svg += f'<polygon points="{d}" fill="url(#{"hatch-a" if accent else "hatch"})" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/>'
        svg += self.poly(top, t)
        self.parts.append((x + y, svg))
        return p(x + 0.5, y + 0.5, h)

    def label(self, anchor, text, accent=False, dx=0, dy=-26):
        x, y = anchor[0] + dx, anchor[1] + dy
        w = 9.2 * len(text) + 22
        fill, color = (ACCENT, '#fff') if accent else ('#fff', INK)
        self.grow(x - w / 2, y - 12)
        self.grow(x + w / 2, y + 14)
        self.labels.append(
            f'<g><line x1="{anchor[0]:.1f}" y1="{anchor[1]:.1f}" x2="{x:.1f}" y2="{y + 11:.1f}" stroke="{INK}" stroke-width="1.4"/>'
            f'<rect x="{x - w / 2:.1f}" y="{y - 12:.1f}" width="{w:.1f}" height="26" fill="{fill}" stroke="{INK}" stroke-width="1.6"/>'
            f'<text x="{x:.1f}" y="{y + 5.5:.1f}" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="14" font-weight="500" fill="{color}">{text}</text></g>')

    def svg(self, title, pad=6):
        x0, y0, x1, y1 = self.box
        vb = f'{x0 - pad:.0f} {y0 - pad:.0f} {x1 - x0 + 2 * pad:.0f} {y1 - y0 + 2 * pad:.0f}'
        body = ''.join(s for _, s in sorted(self.parts, key=lambda t: t[0])) + ''.join(self.labels)
        return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}">
<defs>
<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="7" stroke="{INK}" stroke-opacity=".28" stroke-width="1.2"/></pattern>
<pattern id="hatch-a" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="7" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/></pattern>
<pattern id="grid" width="{self.u * C * 2:.2f}" height="{self.u:.2f}" patternUnits="userSpaceOnUse" x="{self.ox:.2f}" y="{self.oy:.2f}"><path d="M0 {self.u / 2:.2f} L{self.u * C:.2f} 0 L{self.u * C * 2:.2f} {self.u / 2:.2f} L{self.u * C:.2f} {self.u:.2f} Z" fill="{PAPER}" stroke="{INK}" stroke-opacity=".1" stroke-width="1"/></pattern>
</defs>
{body}
</svg>
'''


def home():
    # A machine as a field of processes; one question singled out.
    s = Scene(46, 400, 70)
    s.platform(7, 6)
    heights = [[1.2, .8, 1.6, .9, 1.1, .7, 1.3], [.9, 1.4, 1.0, 1.8, .8, 1.2, .9], [1.5, .7, 1.1, 1.3, 2.2, .9, 1.0],
               [.8, 1.2, 1.9, 1.0, 1.4, 1.1, .7], [1.1, .9, .8, 1.5, 1.0, 1.6, 1.2], [.7, 1.3, 1.0, .9, 1.2, .8, 1.4]]
    marks = {}
    for y, row in enumerate(heights):
        for x, h in enumerate(row):
            a = (x, y) == (4, 2)
            marks[(x, y)] = s.block(x, y, h, accent=a)
    s.label(marks[(4, 2)], 'your question', accent=True, dy=-40)
    s.label(marks[(1, 1)], 'cpu', dx=-30, dy=-34)
    s.label(marks[(6, 0)], 'memory', dx=36, dy=-30)
    s.label(marks[(2, 3)], 'packages', dx=-40, dy=-34)
    s.label(marks[(5, 5)], 'kernel', dx=40, dy=-30)
    return s.svg('Isometric illustration: a machine as a field of blocks, one highlighted as your question')


def tools():
    # The eight instruments as stations on one platform, two rows of four.
    s = Scene(34, 300, 96)
    s.platform(9.2, 4.2, pad=0.6)
    names = ['omn', 'atfq', 'distroproof', 'xpac', 'vmanyware', 'aegis', 'archi-bench', 'ui-ux-bench']
    hs = [1.5, 1.1, 1.7, 1.2, 1.4, 1.0, 1.3, 1.1]
    for i, n in enumerate(names):
        x, y = (i % 4) * 2.75, (i // 4) * 3.2
        s.block(x + .9, y + .9, .3, w=.6, hatch=False)
        top = s.block(x, y, hs[i], accent=i == 0)
        s.label(top, n, accent=i == 0, dy=-30 - (i % 2) * 22)
    return s.svg('Isometric illustration: the eight devutils tools as stations on one platform')


def chain():
    # The chain of the together page: one guest, five steps in a row.
    s = Scene(40, 120, 60)
    s.platform(13.4, 1.6, pad=0.5)
    names = ['build', 'boot', 'provision', 'cross', 'judge']
    hs = [0.9, 1.3, 1.1, 1.7, 1.0]
    for i, n in enumerate(names):
        x = i * 2.9
        if i:
            s.block(x - 1.25, .45, .18, w=.5, hatch=False)
        top = s.block(x, 0, hs[i], w=.9, accent=n == 'cross')
        s.label(top, n, accent=n == 'cross', dy=-34)
    return s.svg('Isometric illustration: the chain, five steps in a row: build, boot, provision, cross, judge')


out = Path(__file__).resolve().parent.parent / 'public' / 'iso'
out.mkdir(parents=True, exist_ok=True)
for name, make in [('home', home), ('tools', tools), ('chain', chain)]:
    (out / f'{name}.svg').write_text(make())
    print('wrote', out / f'{name}.svg')
