"""Original, code-drawn artwork for the sample book: faceless figures, open settings.
Usage: python scripts/draw_sample_art.py [silhouette|ink] [output-dir]"""
import io, math, pathlib, random, sys
try:
    import cairo
except ImportError:
    import cairocffi as cairo
from PIL import Image

def rgb(h): return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
# sky top, sky horizon, light, far, middle, near
PAL = {
 "dawn":  ("3b4a6b","f3c48f","ffe2ad","8d7f97","5d5474","2c2942"),
 "day":   ("7ea6bd","f4e3bf","fff0c4","9db0a4","647f6e","2f4740"),
 "dusk":  ("2d2b4e","e8976f","ffd194","8a5f78","533e60","231c34"),
 "night": ("0d1230","34416e","f4ecd0","2b355c","1b2242","0a0e22"),
 "gold":  ("a9745a","f7d9a0","fff2c9","bd8c68","83604c","3d2d2a"),
}

class Scene:
    def __init__(self, w, h, pal, style, seed):
        self.w, self.h, self.ink, self.rnd = w, h, style == "ink", random.Random(seed)
        self.top, self.low, self.light, self.far, self.mid, self.near = [rgb(c) for c in PAL[pal]]
        self.night = pal == "night"
        self.s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); c = self.c = cairo.Context(self.s)
        c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
        if self.ink:
            c.set_source_rgb(*rgb("f4ecdb")); c.paint()
            for _ in range(w * h // 260):
                c.set_source_rgba(.35, .27, .15, self.rnd.uniform(.02, .09)); c.rectangle(self.rnd.random()*w, self.rnd.random()*h, 1.4, 1.4); c.fill()
        else:
            g = cairo.LinearGradient(0, 0, 0, h * .8); g.add_color_stop_rgb(0, *self.top); g.add_color_stop_rgb(1, *self.low); c.set_source(g); c.paint()
            if self.night:
                for _ in range(220):
                    c.set_source_rgba(1, .97, .86, self.rnd.uniform(.15, .9)); c.arc(self.rnd.random()*w, self.rnd.random()*h*.65, self.rnd.uniform(.6, 2.2), 0, 7); c.fill()
    # ---- primitives, rendered either as soft colour or as pen lines ----
    def stroke(self, pts, width=3, color=None, alpha=1.0):
        c = self.c
        for n in range(2 if self.ink else 1):
            j = 1.6 if self.ink else 0
            c.move_to(pts[0][0] + self.rnd.uniform(-j, j), pts[0][1] + self.rnd.uniform(-j, j))
            for a, b in zip(pts, pts[1:]):
                mx, my = (a[0]+b[0])/2 + self.rnd.uniform(-j, j), (a[1]+b[1])/2 + self.rnd.uniform(-j, j)
                c.curve_to(mx, my, mx, my, b[0] + self.rnd.uniform(-j, j), b[1] + self.rnd.uniform(-j, j))
            if self.ink: c.set_source_rgba(.14, .11, .09, min(1, alpha) * (.85 if n == 0 else .4)); c.set_line_width(max(1.1, width * (.55 if width > 4 else .75)))
            else: c.set_source_rgba(*(color or self.near), alpha); c.set_line_width(width)
            c.stroke()
    def poly(self, pts, color, alpha=1.0, shade=0.0):
        c = self.c
        def path():
            c.move_to(*pts[0])
            for p in pts[1:]: c.line_to(*p)
            c.close_path()
        if not self.ink:
            path(); c.set_source_rgba(*color, alpha); c.fill(); return
        path(); c.set_source_rgba(*rgb("f4ecdb"), min(1, alpha + .3)); c.fill()
        if shade:
            c.save(); path(); c.clip()
            xs, ys = [p[0] for p in pts], [p[1] for p in pts]; gap = 5 + (1 - shade) * 20
            x = min(xs) - (max(ys) - min(ys))
            while x < max(xs):
                c.move_to(x + self.rnd.uniform(-2, 2), max(ys)); c.line_to(x + (max(ys)-min(ys))*.8, min(ys)); x += gap
            c.set_source_rgba(.16, .12, .09, .25 + shade * .35); c.set_line_width(1.1); c.stroke(); c.restore()
        self.stroke(list(pts) + [pts[0]], 3, alpha=alpha)
    def oval(self, x, y, rx, ry, color, alpha=1.0, shade=0.0, rot=0.0):
        pts = []
        for i in range(36):
            a = i / 36 * math.tau; px, py = rx*math.cos(a), ry*math.sin(a)
            pts.append((x + px*math.cos(rot) - py*math.sin(rot), y + px*math.sin(rot) + py*math.cos(rot)))
        self.poly(pts, color, alpha, shade)
    def sun(self, x, y, r, moon=False):
        c = self.c
        if self.ink:
            self.stroke([(x + r*math.cos(a/30*math.tau), y + r*math.sin(a/30*math.tau)) for a in range(31)], 3)
            if not moon:
                for i in range(14):
                    a = i/14*math.tau; self.stroke([(x+math.cos(a)*r*1.35, y+math.sin(a)*r*1.35), (x+math.cos(a)*r*1.85, y+math.sin(a)*r*1.85)], 2, alpha=.6)
            return
        g = cairo.RadialGradient(x, y, r*.6, x, y, r*5); g.add_color_stop_rgba(0, *self.light, .65); g.add_color_stop_rgba(1, *self.light, 0); c.set_source(g); c.paint()
        c.set_source_rgb(*self.light); c.arc(x, y, r, 0, math.tau); c.fill()
    def ridge(self, y, amp, color, shade, phase=0.0, freq=1.6):
        pts = [(x, y + amp*math.sin(x/self.w*math.tau*freq + phase) + amp*.35*math.sin(x/self.w*math.tau*freq*2.7 + phase*2)) for x in range(-10, self.w + 30, 28)]
        self.poly(pts + [(self.w+20, self.h+20), (-20, self.h+20)], color, 1, shade)
        return lambda x: y + amp*math.sin(x/self.w*math.tau*freq + phase) + amp*.35*math.sin(x/self.w*math.tau*freq*2.7 + phase*2)
    def figure(self, x, y, h, color=None, lean=0.0, arm=None, alpha=.96):
        """A cloaked, faceless person standing with feet at (x, y)."""
        col = color or self.near; hx = x + lean*h
        body = [(x-h*.15, y), (x-h*.12, y-h*.34), (hx-h*.13, y-h*.66), (hx-h*.07, y-h*.75), (hx+h*.07, y-h*.75), (hx+h*.13, y-h*.66), (x+h*.11, y-h*.32), (x+h*.14, y)]
        self.poly(body, col, alpha, .8)
        self.oval(hx + lean*h*.12, y-h*.85, h*.085, h*.1, col, alpha, .8)
        if arm: self.stroke([(hx, y-h*.66), (hx+arm[0]*h*.6, y-h*.66+arm[1]*h*.6), (hx+arm[0]*h, y-h*.66+arm[1]*h)], h*.045, col, alpha)
    def leaf(self, x, y, r, ang, color): self.oval(x, y, r, r*.45, color, .95, .35, ang)
    def tree(self, x, y, h, color=None, foliage=True):
        col = color or self.near
        def branch(x0, y0, ang, ln, width, depth):
            x1, y1 = x0 + math.cos(ang)*ln, y0 + math.sin(ang)*ln
            self.stroke([(x0, y0), (x1, y1)], width, col)
            if depth == 0:
                if foliage:
                    for _ in range(5): self.leaf(x1+self.rnd.uniform(-ln*.5, ln*.5), y1+self.rnd.uniform(-ln*.5, ln*.4), h*.028, self.rnd.uniform(0, 3.1), col)
                return
            for d in (-.55, .48):
                branch(x1, y1, ang + d + self.rnd.uniform(-.18, .18), ln*.76, width*.62, depth-1)
        branch(x, y, -math.pi/2, h*.33, h*.06, 4)
    def sea(self, y, color, shimmer_x=None):
        self.poly([(-20, y), (self.w+20, y), (self.w+20, self.h+20), (-20, self.h+20)], color, 1, .15)
        for i in range(90):
            t = self.rnd.random(); yy = y + t*(self.h-y); x = self.rnd.random()*self.w
            if shimmer_x and i % 2: x = shimmer_x + self.rnd.uniform(-1, 1)*(20 + t*190)
            self.stroke([(x, yy), (x + 20 + t*80, yy)], 2 + t*2, self.light, .5 if shimmer_x and i % 2 else .18)
    def plant(self, x, y, h, color, leaves=5):
        self.stroke([(x, y), (x + h*.05, y-h*.55), (x, y-h)], max(3, h*.04), color)
        for i in range(leaves):
            yy = y - h*(.25 + .7*i/leaves); side = -1 if i % 2 else 1
            self.leaf(x + side*h*.15, yy, h*.15, -side*.6, color)
    def lighthouse(self, x, y, h, beam=None):
        if beam and not self.ink:
            self.poly([(x, y-h*.92), (beam[0], beam[1]-60), (beam[0], beam[1]+60)], self.light, .22)
        elif beam: self.stroke([(x, y-h*.92), (beam[0], beam[1]-60)], 2, alpha=.5); self.stroke([(x, y-h*.92), (beam[0], beam[1]+60)], 2, alpha=.5)
        self.poly([(x-h*.13, y), (x-h*.07, y-h*.84), (x+h*.07, y-h*.84), (x+h*.13, y)], self.near, 1, .5)
        self.oval(x, y-h*.92, h*.06, h*.07, self.light); self.poly([(x-h*.09, y-h*.97), (x, y-h*1.1), (x+h*.09, y-h*.97)], self.near, 1, .8)
    def boat(self, x, y, s, person=True):
        if person: self.figure(x+s*.15, y-s*.12, s*.6)
        self.poly([(x-s*.55, y-s*.16), (x+s*.55, y-s*.2), (x+s*.34, y+s*.08), (x-s*.36, y+s*.08)], self.near, 1, .8)
        self.stroke([(x-s*.18, y-s*.14), (x-s*.18, y-s*1.05)], s*.025)
        self.poly([(x-s*.15, y-s*1.02), (x-s*.15, y-s*.28), (x+s*.02, y-s*.3)], self.light, .8)
    def save(self, path):
        buf = io.BytesIO(); self.s.write_to_png(buf); buf.seek(0)
        Image.open(buf).convert("RGB").save(path, "WEBP", quality=80, method=5)

# ---- scenes. Each leaves faces and fine detail to the reader. ----
def land(s, far=.62, mid=.74, near=.87):
    W, H = s.w, s.h
    s.ridge(H*far, H*.05, s.far, .12, .7); f = s.ridge(H*mid, H*.045, s.mid, .3, 2.4, 1.2); g = s.ridge(H*near, H*.03, s.near, .6, 4.1, .9)
    return f, g

def cover(s):
    s.sun(s.w*.72, s.h*.45, s.h*.085); f, g = land(s); s.tree(s.w*.24, g(s.w*.24)+10, s.h*.6)
def c0001(s):
    W, H = s.w, s.h; s.sun(W*.68, H*.5, H*.07); land(s)
    wall = s.near if not s.ink else s.mid
    for pts in ([(0,0),(W*.14,0),(W*.14,H),(0,H)], [(W*.86,0),(W,0),(W,H),(W*.86,H)], [(0,0),(W,0),(W,H*.09),(0,H*.09)], [(0,H*.8),(W,H*.8),(W,H),(0,H)]): s.poly(pts, wall, 1, .7)
    s.stroke([(W*.5, H*.09), (W*.5, H*.8)], H*.018)
    s.poly([(W*.28,H*.82),(W*.4,H*.77),(W*.4,H*.85),(W*.28,H*.9)], s.low, 1, .1); s.poly([(W*.4,H*.77),(W*.52,H*.82),(W*.52,H*.9),(W*.4,H*.85)], s.light, 1)
    s.sun(W*.7, H*.73, H*.035, True); s.oval(W*.7, H*.73, H*.025, H*.045, s.light); s.poly([(W*.67,H*.8),(W*.73,H*.8),(W*.715,H*.765),(W*.685,H*.765)], s.mid, 1, .7)
def c0002(s):
    W, H = s.w, s.h; s.sun(W*.5, H*.36, H*.09); s.ridge(H*.64, H*.04, s.far, .1, 1)
    s.poly([(-20,H*.68),(W+20,H*.68),(W+20,H+20),(-20,H+20)], s.near, 1, .25)
    s.tree(W*.5, H*.69, H*.68, s.mid)
    for k in range(9):
        a = math.pi*(.12 + .76*k/8); pts = [(W*.5, H*.68)]
        for i in range(1, 6): pts.append((W*.5 + math.cos(a)*i*W*.045 + s.rnd.uniform(-18, 18), H*.68 + math.sin(a)*i*H*.055 + s.rnd.uniform(-9, 9)))
        s.stroke(pts, 5, s.light, .7)
    s.oval(W*.5, H*.72, 20, 28, s.light, 1, .5)
def c0002_1(s):
    W, H = s.w, s.h; s.sun(W*.66, H*.4, H*.1); f, g = land(s, .66, .76, .9)
    y = f(W*.66)+20
    s.poly([(W*.62,y),(W*.62,y-H*.42),(W*.66,y-H*.5),(W*.70,y-H*.42),(W*.70,y)], s.near, 1, .7)
    kx, ky = W*.45, H*.7
    s.stroke([(kx+40*math.cos(a/20*math.tau), ky+40*math.sin(a/20*math.tau)) for a in range(21)], 12, s.light); s.stroke([(kx+40,ky),(kx+170,ky),(kx+170,ky+38)], 12, s.light); s.stroke([(kx+128,ky),(kx+128,ky+30)], 12, s.light)
    s.figure(W*.27, g(W*.27)+20, H*.45)
def c0003(s):
    W, H = s.w, s.h; s.sun(W*.2, H*.3, H*.08); s.ridge(H*.56, H*.05, s.far, .1, 2)
    s.poly([(-20,H*.55),(W+20,H*.55),(W+20,H*.72),(-20,H*.72)], s.mid, 1, .4)
    for x in range(0, W, 64): s.stroke([(x, H*.56), (x, H*.71)], 3, s.near, .35)
    s.poly([(W*.44,H*.72),(W*.44,H*.52),(W*.5,H*.45),(W*.56,H*.52),(W*.56,H*.72)], s.low, 1)
    s.tree(W*.83, H*.75, H*.5)
    s.poly([(-20,H*.72),(W+20,H*.72),(W+20,H+20),(-20,H+20)], s.near, 1, .25)
    for row, y in enumerate((.8, .9, 1.0)):
        for x in range(60 + row*40, W, 130):
            if W*.28 < x < W*.45: continue
            s.plant(x, H*y, H*(.07 + .03*row), s.far); s.oval(x, H*y - H*(.07+.03*row), 9+row*4, 9+row*4, s.light, .95)
    s.figure(W*.36, H*.9, H*.36, s.low, lean=.14, arm=(.45, .42))
def c0003_1(s):
    W, H = s.w, s.h; s.sun(W*.8, H*.28, H*.1); s.ridge(H*.48, H*.04, s.far, .1, 1)
    s.poly([(-20,H*.52),(W+20,H*.52),(W+20,H+20),(-20,H+20)], s.near, 1, .3)
    for i in range(-7, 8): s.stroke([(W*.55 + i*22, H*.52), (W*.55 + i*230, H+20)], 7, s.mid)
    s.figure(W*.26, H*.93, H*.72, s.mid, arm=(.42, .02))
    for i in range(26):
        t = i/26; s.oval(W*.33 + t*W*.17 + s.rnd.uniform(-25,25), H*(.44 + .45*t*t) + s.rnd.uniform(-15,15), 6, 9, s.light)
def c0003_2(s):
    W, H = s.w, s.h; s.sun(W*.6, H*.22, H*.09, s.night); s.ridge(H*.4, H*.06, s.far, .15, .3); s.sea(H*.5, s.mid, W*.6)
    for r in range(1, 6): s.stroke([(W*.56 + r*90*math.cos(a/40*math.tau), H*.74 + r*20*math.sin(a/40*math.tau)) for a in range(41)], 3, s.light, .8 - r*.12)
    s.poly([(-20,H*.62),(W*.22,H*.66),(W*.3,H+20),(-20,H+20)], s.near, 1, .8); s.figure(W*.17, H*.67, H*.42)
    s.oval(W*.17, H*.85, H*.035, H*.04, s.near, .4); s.poly([(W*.14,H*.99),(W*.155,H*.89),(W*.185,H*.89),(W*.2,H*.99)], s.near, .4)
def c0003_3(s):
    W, H = s.w, s.h
    if not s.ink: s.c.set_source_rgb(*s.near); s.c.paint()
    s.poly([(W*.66,H*.08),(W*.82,H*.08),(W*.82,H*.86),(W*.66,H*.86)], s.light, 1)
    s.poly([(W*.66,H*.86),(W*.82,H*.86),(W*.72,H+20),(W*.4,H+20)], s.light, .28)
    s.figure(W*.27, H*.86, H*.62, s.mid, lean=.08, arm=(.4, .3))
    s.poly([(W*.2,H*.66),(W*.56,H*.66),(W*.56,H*.71),(W*.2,H*.71)], s.far, 1, .8)
    for x in (.23, .53): s.stroke([(W*x, H*.71), (W*x, H*.92)], 14, s.far)
    for x in (.36, .44, .5): s.oval(W*x, H*.645, 30, 13, s.low, 1)
def c0003_4(s):
    W, H = s.w, s.h; s.sun(W*.5, H*.28, H*.11); s.ridge(H*.62, H*.04, s.far, .1, 2)
    s.poly([(-20,H*.8),(W+20,H*.8),(W+20,H+20),(-20,H+20)], s.near, 1, .4)
    for x in range(70, int(W*.4), 75):
        h = H*s.rnd.uniform(.5, .66); s.plant(x, H*.9, h, s.mid, 6); s.oval(x, H*.9-h, 13, 38, s.light, 1, .2)
    for x in range(int(W*.62), W-30, 58):
        h = H*s.rnd.uniform(.22, .4); s.plant(x, H*.9, h, s.near, 9)
def c0003_5(s):
    W, H = s.w, s.h; s.sun(W*.62, H*.34, H*.09); s.ridge(H*.45, H*.08, s.far, .12, .4); s.ridge(H*.55, H*.05, s.mid, .3, 2.6)
    path = [(.62,.56),(.57,.62),(.66,.7),(.48,.8),(.56,.92),(.4,1.04)]
    left = [(W*x - 4 - i*i*7, H*y) for i,(x,y) in enumerate(path)]; right = [(W*x + 6 + i*i*11, H*y) for i,(x,y) in enumerate(path)]
    s.poly(left + right[::-1], s.low, 1)
    s.tree(W*.13, H*1.02, H*.72); s.tree(W*.88, H*.98, H*.55); s.figure(W*.52, H*.93, H*.27)
def c0003_6(s):
    W, H = s.w, s.h; s.sun(W*.5, H*.45, H*.08); s.ridge(H*.58, H*.03, s.far, .1, 1)
    s.poly([(-20,H*.62),(W+20,H*.62),(W+20,H+20),(-20,H+20)], s.near, 1, .25)
    for end in (-.05, .5, 1.05): s.poly([(W*.46,H+20),(W*end-12,H*.62),(W*end+12,H*.62),(W*.54,H+20)], s.mid, 1, .1)
    s.figure(W*.5, H*.96, H*.5)
    s.stroke([(W*.62,H*.92),(W*.62,H*.55)], 11)
    for y, d in ((.57, 1), (.65, -1)): s.poly([(W*.62,H*y),(W*(.62+d*.08),H*y),(W*(.62+d*.095),H*(y+.028)),(W*(.62+d*.08),H*(y+.056)),(W*.62,H*(y+.056))], s.far, 1, .5)
def c0004(s):
    W, H = s.w, s.h; s.sun(W*.66, H*.4, H*.1); f, g = land(s)
    x = W*.36; y = g(x)+8; s.figure(x, y, H*.42, arm=(.42, -.3)); s.stroke([(x, y-H*.277), (x-H*.15, y-H*.34), (x-H*.25, y-H*.4)], H*.019)
    for i in range(3): s.stroke([(x+H*.1+i*H*.02, y-H*.38-i*26), (x+H*.3+i*H*.04, y-H*.4-i*34), (x+H*.45+i*H*.06, y-H*.37-i*36)], 4, s.light, .7)
def c0004_1(s):
    W, H = s.w, s.h
    if not s.ink: s.c.set_source_rgb(*s.mid); s.c.paint()
    for x in (.14, .42, .7):
        s.poly([(W*x,H*.1),(W*(x+.16),H*.1),(W*(x+.16),H*.68),(W*x,H*.68)], s.low, 1)
        s.stroke([(W*(x+.08),H*.1),(W*(x+.08),H*.68)], 7, s.mid); s.stroke([(W*x,H*.36),(W*(x+.16),H*.36)], 7, s.mid)
        s.poly([(W*x,H*.78),(W*(x+.16),H*.78),(W*(x+.28),H+20),(W*(x+.08),H+20)], s.light, .3)
        s.poly([(W*x-6,H*.1),(W*x+W*.045,H*.1),(W*x+W*.012,H*.4),(W*x+W*.055,H*.68),(W*x-6,H*.68)], s.far, .9, .35)
    s.plant(W*.35, H*.82, H*.34, s.near, 8); s.poly([(W*.325,H*.8),(W*.375,H*.8),(W*.365,H*.93),(W*.335,H*.93)], s.near, 1, .7)
def c0005(s):
    W, H = s.w, s.h; s.sun(W*.13, H*.2, H*.05, True); s.sea(H*.62, s.mid)
    s.poly([(W*.68,H*.66),(W*.78,H*.55),(W*.88,H*.57),(W+20,H*.7),(W+20,H*.78),(W*.66,H*.74)], s.near, 1, .8)
    s.lighthouse(W*.82, H*.57, H*.38, (W*.18, H*.66)); s.boat(W*.24, H*.76, H*.2)
def c0005_1(s):
    W, H = s.w, s.h; s.sun(W*.86, H*.24, H*.11); s.ridge(H*.7, H*.07, s.far, .1, .8)
    pts = [(-20, H+20), (-20, H*.92)]; x, y = W*.12, H*.92
    for _ in range(11): pts += [(x, y), (x, y-H*.064)]; y -= H*.064; x += W*.062
    s.poly(pts + [(x, y), (W+20, y), (W+20, H+20)], s.near, 1, .65)
    s.figure(W*(.12+.062*5.5), H*(.92-.064*6), H*.3, s.mid, lean=.1, arm=(.3, .2))
def c0006(s):
    W, H = s.w, s.h; s.sun(W*.76, H*.26, H*.075)
    s.poly([(-20,H*.8),(W*.2,H*.45),(W*.32,H*.6),(W*.46,H*.38),(W*.72,H*.78),(W+20,H*.6),(W+20,H+20),(-20,H+20)], s.far, 1, .15)
    s.poly([(W*.06,H+20),(W*.42,H*.55),(W*.5,H*.6),(W*.64,H*.24),(W*.73,H*.45),(W*.8,H*.4),(W+20,H*.9),(W+20,H+20)], s.near, 1, .55)
    s.figure(W*.64, H*.255, H*.17); s.stroke([(W*.655,H*.2),(W*.67,H*.09)], 6); s.poly([(W*.67,H*.09),(W*.715,H*.11),(W*.668,H*.135)], s.light, 1)
def c0006_1(s):
    W, H = s.w, s.h; s.sun(W*.82, H*.3, H*.1); f, g = land(s, .7, .8, .92)
    cx, cy = W*.38, H*.22
    s.stroke([(cx, cy), (cx, H*.86)], 14); s.stroke([(cx-W*.17, cy+H*.09), (cx+W*.17, cy-H*.05)], 11)
    for x, y, n in ((cx-W*.17, cy+H*.09, 7), (cx+W*.17, cy-H*.05, 2)):
        s.stroke([(x-70, y+H*.28), (x, y), (x+70, y+H*.28)], 3)
        s.poly([(x-92,y+H*.28),(x+92,y+H*.28),(x+55,y+H*.35),(x-55,y+H*.35)], s.mid, 1, .6)
        for i in range(n): s.oval(x-52+i%4*35, y+H*.25-(i//4)*28, 16, 14, s.light, 1, .3)
    s.figure(W*.68, g(W*.68)+10, H*.46)
def c0007(s):
    W, H = s.w, s.h; s.sun(W*.74, H*.22, H*.065, True); f, g = land(s, .7, .8, .88)
    for x in range(int(W*.55), int(W*.86), 46):
        h = H*s.rnd.uniform(.05, .17); b = H*.73
        s.poly([(x,b),(x,b-h),(x+17,b-h-22),(x+34,b-h),(x+34,b)], s.far, .75, .2); s.oval(x+17, b-h*.6, 4, 6, s.light, .9)
    s.figure(W*.28, g(W*.28)+14, H*.44, arm=(.28, -.34), lean=-.04)
    s.stroke([(W*.33,H*.34),(W*.42,H*.24),(W*.52,H*.27),(W*.6,H*.14)], 3, s.light, .6)
def c0007_1(s):
    W, H = s.w, s.h; s.sun(W*.14, H*.24, H*.08); s.ridge(H*.62, H*.03, s.far, .1, 2)
    s.tree(W*.52, H*.68, H*.66, s.far)
    s.poly([(-20,H*.68),(W+20,H*.68),(W+20,H+20),(-20,H+20)], s.near, 1, .35)
    s.oval(W*.52, H*.82, 46, 62, s.light, 1, .2); s.oval(W*.52, H*.755, 52, 27, s.mid, 1, .8); s.stroke([(W*.52,H*.73),(W*.535,H*.695)], 9, s.mid)
    for d in (-1, 0, 1): s.stroke([(W*.52,H*.88),(W*(.52+d*.05),H*.94),(W*(.52+d*.1),H*1.0)], 5, s.light, .8)
def c0008(s):
    W, H = s.w, s.h; s.sun(W*.5, H*.5, H*.085); s.sea(H*.6, s.mid, W*.5)
    s.poly([(W*.74,H*.66),(W*.82,H*.56),(W*.9,H*.6),(W+20,H*.64),(W+20,H*.7),(W*.72,H*.7)], s.near, 1, .8)
    s.lighthouse(W*.84, H*.58, H*.36); s.boat(W*.3, H*.79, H*.23)

SCENES = {"cover":("dawn",cover),"c0001":("dawn",c0001),"c0002":("gold",c0002),"c0002-1":("dawn",c0002_1),"c0003":("day",c0003),"c0003-1":("gold",c0003_1),
 "c0003-2":("night",c0003_2),"c0003-3":("dusk",c0003_3),"c0003-4":("day",c0003_4),"c0003-5":("dawn",c0003_5),"c0003-6":("dusk",c0003_6),"c0004":("gold",c0004),
 "c0004-1":("day",c0004_1),"c0005":("night",c0005),"c0005-1":("dawn",c0005_1),"c0006":("day",c0006),"c0006-1":("gold",c0006_1),"c0007":("night",c0007),
 "c0007-1":("gold",c0007_1),"c0008":("dusk",c0008)}

def main(style="silhouette", out="illustrations/32"):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    for name, (pal, fn) in SCENES.items():
        inline = "-" in name
        s = Scene(1500 if inline else 1600, 500 if inline else 800, pal, style, name)
        fn(s); s.save(out / f"{name}.webp")

if __name__ == "__main__":
    main(*sys.argv[1:])
