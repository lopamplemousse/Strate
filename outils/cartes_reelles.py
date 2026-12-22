# Strate, par lopamplemousse : cartes réalistes de lieux réels pour Uncrashed.
# Données : empreintes et hauteurs des bâtiments, rues et largeurs, parcs, rives (données ouvertes de la ville de New York),
# arbres, lacs et allées de Central Park (© contributeurs OpenStreetMap, ODbL).
# Sortie : unc/<id>.json (objets en mètres + 3 courses) et unc/<id>.jpg (vignette), lus par l'app sans internet.
import json, math, sys, random, os
from shapely.geometry import shape, Polygon, MultiPolygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity
from PIL import Image, ImageDraw

DATA = sys.argv[1]; OUT = sys.argv[2]; ROWS = {k: v[1:] for k, v in json.load(open(sys.argv[3])).items()}
os.makedirs(OUT, exist_ok=True)
SOL = 0.1
def charge(n): return json.load(open(os.path.join(DATA, n)))
print('chargement…', flush=True)
BAT = charge('ring_buildings.json'); RUES = charge('ring_streets.json'); PARCS = charge('ring_parks.json') + charge('midtown_parks.json'); TERRE = charge('land_tracts.json')

# ---------- objets ----------
R = dict(brique=318, beton=303, verre=109, gris=256, bleu=79, blanc=13, citerne=111, cube=256, asphalte=182, trottoir=185, dalles=376, herbe=663, eau=183, gravier=181,
         lampe=3, lampeH=21, erable=269, chene=78, aulne=34, pin=279, buisson=164, voiture=103, fourgon=93, utilitaire=775, banc=204, ecranH=217, ecran=222, abribus=29, bateau=329, kiosque=229, barnum=245)
def bounds(r): b = ROWS[str(r)]; return b
class Carte:
    def __init__(s): s.o = []; s.courses = []
    def put(s, r, x, y, z, yaw=0.0, sx=1.0, sy=1.0, sz=1.0, struct=True, sol=False):
        s.o.append(dict(r=r, x=x, y=y, z=z, yaw=yaw, sx=sx, sy=sy, sz=sz, struct=struct, sol=sol)); return s.o[-1]
    def pose(s, r, x, y, yaw=0.0, sc=(1, 1, 1), base=SOL, struct=False):
        b = bounds(r); bas = (b[2] - b[5]) / 100 * sc[2]; return s.put(r, x, y, base - bas, yaw, *sc, struct=struct)
    def boite(s, r, cx, cy, lx, ly, h, yaw, base=0.0):
        """un pavé de lx × ly × h posé au sol, avec un objet du jeu étiré (brique, béton, cube)"""
        b = bounds(r); ex, ey, ez = b[3] * 2 / 100, b[4] * 2 / 100, b[5] * 2 / 100
        sx, sy, sz = lx / ex, ly / ey, h / ez; bas = (b[2] - b[5]) / 100 * sz
        return s.put(r, cx, cy, base - bas, yaw, sx, sy, sz)
    def dalle(s, r, cx, cy, lx, ly, yaw=0.0, z=None):
        zz = z if z is not None else (-0.12 if r == R['herbe'] else 0.16 if r == R['eau'] else 0.06)
        s.put(r, cx, cy, zz, yaw, lx / 4 + .005, ly / 4 + .005, 0.2 if r == R['eau'] else 1, struct=False, sol=True)

def mat(yaw):
    c, s_ = math.cos(yaw), math.sin(yaw); return [(c, s_, 0), (-s_, c, 0), (0, 0, 1)]
def obb(o):
    b = bounds(o['r']); M = mat(o['yaw']); l = (b[0] / 100 * o['sx'], b[1] / 100 * o['sy'], b[2] / 100 * o['sz']); h = (b[3] / 100 * abs(o['sx']), b[4] / 100 * abs(o['sy']), b[5] / 100 * abs(o['sz']))
    c = (o['x'] + M[0][0] * l[0] + M[1][0] * l[1], o['y'] + M[0][1] * l[0] + M[1][1] * l[1], o['z'] + l[2]); return c, M, h
def touche(a, b, B, m):
    c, M, h = B; d = [b[i] - a[i] for i in range(3)]; p = [a[i] - c[i] for i in range(3)]; t0, t1 = 0.0, 1.0
    for i in range(3):
        ax = M[i]; o = sum(p[k] * ax[k] for k in range(3)); v = sum(d[k] * ax[k] for k in range(3)); e = h[i] + m
        if abs(v) < 1e-9:
            if abs(o) > e: return False
            continue
        u0, u1 = (-e - o) / v, (e - o) / v
        if u0 > u1: u0, u1 = u1, u0
        t0 = max(t0, u0); t1 = min(t1, u1)
        if t0 > t1: return False
    return True

# ---------- géographie ----------
class Cadre:
    def __init__(s, lat0, lon0, rot=0.0): s.lat0, s.lon0, s.kx, s.ky, s.rot = lat0, lon0, math.cos(math.radians(lat0)) * 111320, 110540, math.radians(rot)
    def xy(s, lon, lat):
        x, y = (lon - s.lon0) * s.kx, (lat - s.lat0) * s.ky; c, n = math.cos(s.rot), math.sin(s.rot); return (x * c - y * n, x * n + y * c)
    def geom(s, g):
        def conv(c):
            if isinstance(c[0], (int, float)): return s.xy(c[0], c[1])
            return [conv(x) for x in c]
        return shape({'type': g['type'], 'coordinates': conv(g['coordinates'])})

def rectangles(poly, cell):
    """recouvre un polygone par quelques rectangles (dans le repère de son plus petit rectangle englobant)"""
    mrr = poly.minimum_rotated_rectangle; pts = list(mrr.exterior.coords)[:4]
    e1 = (pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]); ang = math.atan2(e1[1], e1[0])
    loc = affinity.rotate(poly, -ang, origin=(0, 0), use_radians=True); x0, y0, x1, y1 = loc.bounds
    nx, ny = max(1, int((x1 - x0) / cell + .5)), max(1, int((y1 - y0) / cell + .5)); cx, cy = (x1 - x0) / nx, (y1 - y0) / ny
    g = [[loc.contains(Point(x0 + (i + .5) * cx, y0 + (j + .5) * cy)) for i in range(nx)] for j in range(ny)]
    out = []; used = [[False] * nx for _ in range(ny)]
    for j in range(ny):
        i = 0
        while i < nx:
            if g[j][i] and not used[j][i]:
                i2 = i
                while i2 + 1 < nx and g[j][i2 + 1] and not used[j][i2 + 1]: i2 += 1
                j2 = j
                while j2 + 1 < ny and all(g[j2 + 1][k] and not used[j2 + 1][k] for k in range(i, i2 + 1)): j2 += 1
                for jj in range(j, j2 + 1):
                    for k in range(i, i2 + 1): used[jj][k] = True
                lx, ly = (i2 - i + 1) * cx, (j2 - j + 1) * cy; mx, my = x0 + (i + i2 + 1) / 2 * cx, y0 + (j + j2 + 1) / 2 * cy
                c, s_ = math.cos(ang), math.sin(ang); out.append((mx * c - my * s_, mx * s_ + my * c, lx, ly, ang)); i = i2 + 1
            else: i += 1
    return out

def batiments(C, fr, zone, rnd, ecrans=None):
    n = 0
    for f in BAT:
        try: g = fr.geom(f['the_geom'])
        except Exception: continue
        if g.is_empty or not zone.intersects(g.centroid): continue
        polys = list(g.geoms) if isinstance(g, MultiPolygon) else [g]
        h = float(f.get('height_roof') or 0) * 0.3048; h = max(h, 3.5) if h > 0 else 9.0
        an = int(f.get('construction_year') or 0) or 1930; key = int(f.get('bin') or 0) % 1000 / 1000
        moderne = an >= 1960 and h > 45
        r = R['verre'] if moderne and key < .7 else R['gris'] if moderne or (an >= 1950 and h > 25) else R['beton'] if (h > 40 and key < .6) or key < .3 else R['brique']
        for p in polys:
            p = p.buffer(0).simplify(.4)
            if p.area < 12: continue
            mrr = p.minimum_rotated_rectangle
            boxes = [(lambda q: (q.centroid.x, q.centroid.y))(mrr)] if p.area / mrr.area > .8 else None
            if boxes:
                pts = list(mrr.exterior.coords)[:4]; e1 = (pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]); e2 = (pts[2][0] - pts[1][0], pts[2][1] - pts[1][1])
                rs = [(mrr.centroid.x, mrr.centroid.y, math.hypot(*e1), math.hypot(*e2), math.atan2(e1[1], e1[0]))]
            else:
                rs = sorted(rectangles(p, 2.5 if p.area < 2000 else 4), key=lambda t: -t[2] * t[3])[:10]
            for (x, y, lx, ly, a) in rs:
                if lx * ly < 6: continue
                if h > 120 and not moderne and lx > 20 and ly > 20:  # tours d'avant-guerre : des retraits successifs
                    for (z0, z1, k) in [(0, .55, 1), (.55, .82, .78), (.82, 1, .55)]: C.boite(r, x, y, lx * k, ly * k, h * (z1 - z0), a, base=h * z0)
                else: C.boite(r, x, y, lx, ly, h, a)
                n += 1
                # toits : châteaux d'eau et cabanons, comme à New York
                if r in (R['brique'], R['beton']) and 18 < h < 90 and min(lx, ly) > 12 and rnd.random() < .35:
                    C.pose(R['citerne'], x + rnd.uniform(-lx / 4, lx / 4) * .5, y, a, (2.6, 2.6, 2.6), base=h, struct=True)
                if min(lx, ly) > 10 and rnd.random() < .5: C.boite(R['gris'], x - math.cos(a) * lx * .2, y - math.sin(a) * lx * .2, min(6, lx * .25), min(5, ly * .25), 3, a, base=h)
            if ecrans and any(Point(p.centroid).distance(Point(e[0], e[1])) < e[2] for e in ecrans) and h > 15:
                # écrans géants sur les façades qui donnent sur la place
                ext = list(p.exterior.coords)
                for k in range(len(ext) - 1):
                    (ax, ay), (bx, by) = ext[k], ext[k + 1]; L = math.hypot(bx - ax, by - ay)
                    if L < 9: continue
                    mx, my = (ax + bx) / 2, (ay + by) / 2
                    if not any(math.hypot(mx - e[0], my - e[1]) < e[2] for e in ecrans): continue
                    nxv, nyv = (by - ay) / L, -(bx - ax) / L
                    if p.contains(Point(mx + nxv * 2, my + nyv * 2)): nxv, nyv = -nxv, -nyv
                    sc = min(L / 3.2, 4.5)
                    for zz in [6, 6 + 9 * sc][: 1 + (h > 40)]:
                        if zz + 8 * sc < h: C.pose(R['ecranH'], mx + nxv * .9, my + nyv * .9, math.atan2(nyv, nxv) - math.pi / 2, (sc, 1, sc), base=zz, struct=True)
    return n

def rues(C, fr, zone, rnd, lampes=True, arbres=.35, voitures=.25):
    segs = []
    for f in RUES:
        if f.get('from_level_code') != '13' or f.get('rw_type') not in ('1', '2', '9'): continue
        w = float(f.get('streetwidth') or 30) * 0.3048; w = max(6, min(w, 45))
        for line in f['the_geom']['coordinates']:
            pts = [fr.xy(*c) for c in line]
            ls = LineString(pts)
            if not ls.intersects(zone): continue
            segs.append((f.get('stname_label', ''), pts, w, ls.intersection(zone)))
    for nom, _p, w, cl in segs:
      for part in (list(cl.geoms) if hasattr(cl, 'geoms') else [cl]):
        if part.is_empty or part.geom_type != 'LineString': continue
        pts = list(part.coords)
        for k in range(len(pts) - 1):
            (ax, ay), (bx, by) = pts[k], pts[k + 1]; L = math.hypot(bx - ax, by - ay)
            if L < .5: continue
            a = math.atan2(by - ay, bx - ax); ux, uy = (bx - ax) / L, (by - ay) / L
            C.dalle(R['asphalte'], (ax + bx) / 2, (ay + by) / 2, L + w * .4, w, a, z=0.1)
            if not zone.contains(Point((ax + bx) / 2, (ay + by) / 2)): continue
            for d in range(8, int(L) - 8, 30):  # lampadaires des deux côtés
                for sgn in (1, -1):
                    px, py = ax + ux * d - uy * sgn * (w / 2 + .8), ay + uy * d + ux * sgn * (w / 2 + .8)
                    if lampes and d % 60 == 8: C.pose(R['lampe'], px, py, a - sgn * math.pi / 2)
                    if rnd.random() < arbres * .5: C.pose(R['erable'], px + ux * 12, py + uy * 12, rnd.random() * 6, (1.2, 1.2, 1.2))
            for d in range(10, int(L) - 10, 7):  # voitures garées le long du trottoir
                if rnd.random() < voitures:
                    sgn = 1 if rnd.random() < .5 else -1; r = rnd.choice([R['voiture'], R['voiture'], R['utilitaire'], R['fourgon']])
                    C.pose(r, ax + ux * d - uy * sgn * (w / 2 - 1.4), ay + uy * d + ux * sgn * (w / 2 - 1.4), a + (math.pi / 2 if r == R['fourgon'] else 0))
    return segs

def croisement(segs, A, B, pres=(0, 0)):
    la = unary_union([LineString(p) for n, p, w, c in segs if n == A]); lb = unary_union([LineString(p) for n, p, w, c in segs if n == B])
    i = la.intersection(lb)
    if i.is_empty: raise SystemExit(f'pas de croisement {A} × {B}')
    pts = [i] if isinstance(i, Point) else [g for g in getattr(i, 'geoms', [i]) if isinstance(g, Point)]
    p = min(pts, key=lambda q: math.hypot(q.x - pres[0], q.y - pres[1])); return (p.x, p.y)

def eau_et_parcs(C, fr, zone, rnd, arbres_parcs=True):
    terre = unary_union([fr.geom(f['the_geom']).buffer(0) for f in TERRE if fr.geom(f['the_geom']).intersects(zone)])
    eau = zone.difference(terre)
    for g in (list(eau.geoms) if hasattr(eau, 'geoms') else [eau]):
        if g.area < 200: continue
        for (x, y, lx, ly, a) in rectangles(g, 12): C.dalle(R['eau'], x, y, lx, ly, a)
    pk = []
    for f in PARCS:
        try: g = fr.geom(f['the_geom']).buffer(0)
        except Exception: continue
        if not g.intersects(zone) or g.area < 150: continue
        g = g.intersection(zone); pk.append(g)
        for p in (list(g.geoms) if hasattr(g, 'geoms') else [g]):
            if p.area < 100: continue
            for (x, y, lx, ly, a) in rectangles(p, 6): C.dalle(R['herbe'], x, y, lx, ly, a, z=0.0)
            if arbres_parcs:
                n = int(p.area / 260); x0, y0, x1, y1 = p.bounds; k = 0
                while k < n * 4 and n:
                    k += 1; x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
                    if p.contains(Point(x, y)): C.pose(rnd.choice([R['erable'], R['chene'], R['aulne'], R['buisson']]), x, y, rnd.random() * 6)
    return terre, pk

# ---------- les courses ----------
GP = {'DefaultGate': dict(c=1, fly=0, w=2, h=2, oz=0, sc=3), 'InflRond02': dict(c=1, fly=0, w=3.5, h=3.5, oz=0, sc=1, u=1), 'DefaultOneW': dict(c=1, fly=0, w=2, h=2, oz=0, sc=3),
      'InflSimpl02': dict(fly=1.5, w=4.44, h=3.5, oz=1.75, sc=1.5, u=1), 'InflRound01': dict(fly=4.3, w=3.86, h=6.04, oz=3.02, sc=1.5, u=1), 'GateModul01': dict(fly=.746, w=2.32, h=1.84, oz=.92, sc=2)}
def course(nom, dep, portes, tours=3):
    """portes : (type, x, y, h) ; h = centre de l'ouverture au-dessus du sol (cadres) ou pieds (portes au sol)"""
    P = []
    for t, x, y, h, *sc in portes:
        g = GP[t]; s = sc[0] if sc else g['sc']; zc = SOL + h if g.get('c') else SOL + g['fly'] * s; P.append(dict(t=t, x=x, y=y, zc=zc, sc=s, g=g, h=h))
    d = dict(x=dep[0], y=dep[1], h=1.2); b0 = math.atan2(P[0]['y'] - d['y'], P[0]['x'] - d['x']); d['cap'] = b0; d['app'] = (d['x'] - 12 * math.cos(b0), d['y'] - 12 * math.sin(b0), SOL + 1.2)
    for i, p in enumerate(P):
        av = P[i - 1] if i else d; ap = P[i + 1] if i + 1 < len(P) else d; p['cap'] = math.atan2(ap['y'] - av['y'], ap['x'] - av['x'])
    pts = [d['app'], (d['x'], d['y'], SOL + 1.2)] + [(p['x'], p['y'], p['zc']) for p in P] + [(d['x'], d['y'], SOL + 1.2)]
    return dict(nom=nom, tours=tours, d=d, P=P, pts=pts, legs=list(zip(pts[:-1], pts[1:])))
def cadres(Co):
    L = []
    for j, p in enumerate(Co['P']):
        g = p['g']; M = mat(p['cap'] - math.pi / 2); w, h = g['w'] * p['sc'], g['h'] * p['sc']; e = .45 * p['sc'] / 1.5 if g.get('u') else .2 * p['sc']
        zf = p['zc'] if g.get('c') else p['zc'] - g['fly'] * p['sc'] + g['oz'] * p['sc']
        bx = lambda u, z, hx, hz: ((p['x'] + M[0][0] * u, p['y'] + M[0][1] * u, z), M, (hx, e, hz))
        L += [(j, bx(-w / 2, zf, e, h / 2)), (j, bx(w / 2, zf, e, h / 2)), (j, bx(0, zf + h / 2, w / 2, e))]
        if g.get('c'): L.append((j, bx(0, zf - h / 2, w / 2, e)))
    return L
def verifie(C, Co):
    E = []; Bs = [(o, obb(o)) for o in C.o if not o['sol'] and ROWS[str(o['r'])][6]]
    for i, (a, b) in enumerate(Co['legs']):
        for o, B in Bs:
            if touche(a, b, B, 1.5): E.append(f"{Co['nom']} tronçon {i} touche {o['r']} ({o['x']:.0f},{o['y']:.0f},{o['z']:.0f})"); break
    for j, B in cadres(Co):
        for i, (a, b) in enumerate(Co['legs']):
            if i in (j + 1, j + 2): continue
            if touche(a, b, B, 1): E.append(f"{Co['nom']} cadre {j + 1} / tronçon {i}"); break
    return E
def nettoie(C, courses, m=4):
    """les décors (pas les bâtiments) trop près d'une ligne de vol ou d'un départ s'en vont"""
    legs = [l for Co in courses for l in Co['legs']]; deps = [Co['d'] for Co in courses]; garde = []
    for o in C.o:
        if o['struct'] or o['sol']: garde.append(o); continue
        B = obb(o); r = max(B[2][0], B[2][1])
        if any(math.hypot(o['x'] - d['x'], o['y'] - d['y']) < 10 + r or math.hypot(o['x'] - d['app'][0], o['y'] - d['app'][1]) < 6 + r for d in deps): continue
        if any(touche(a, b, B, m) for a, b in legs): continue
        garde.append(o)
    n = len(C.o) - len(garde); C.o = garde; return n
def inverse(Co, nom='À rebours'):
    return course(nom, (Co['d']['x'], Co['d']['y']), [(p['t'], p['x'], p['y'], p['h'], p['sc']) for p in reversed(Co['P'])], Co['tours'])
def sur(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
def looping(a, b, h, cote=1, haut=22):
    L = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-u[1] * cote, u[0] * cote); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    at = lambda s, t: (m[0] + u[0] * s + n[0] * t, m[1] + u[1] * s + n[1] * t)
    return [('DefaultGate', *at(-4, 0), h, 2.5), ('DefaultGate', *at(10, 3.5), h + haut, 2.5), ('DefaultGate', *at(-10, 7.5), h, 2.5)]
def spirale(c, r, a0, tours, n, h0, h1, t='DefaultGate'):
    return [(t if k % 3 != 2 else 'InflRond02', c[0] + r * math.cos(a0 + k * tours * 2 * math.pi / n), c[1] + r * math.sin(a0 + k * tours * 2 * math.pi / n), h0 + (h1 - h0) * k / (n - 1)) + ((2.5,) if k % 3 != 2 else (1.3,)) for k in range(n)]

# ---------- vignette ----------
COUL = {318: (160, 83, 61), 303: (175, 172, 165), 109: (48, 56, 66), 256: (128, 133, 140), 79: (47, 111, 224), 182: (60, 63, 68), 185: (169, 163, 154), 663: (95, 154, 62), 183: (43, 127, 168), 376: (183, 165, 140), 181: (155, 150, 140)}
def vignette(C, Co, path, W=640, H=400, m=40):
    xs = [p[0] for p in Co['pts']]; ys = [p[1] for p in Co['pts']]; x0, x1, y0, y1 = min(xs) - m, max(xs) + m, min(ys) - m, max(ys) + m
    k = min(W / (x1 - x0), H / (y1 - y0)); ox, oy = (W - (x1 - x0) * k) / 2, (H - (y1 - y0) * k) / 2; S = 2
    im = Image.new('RGB', (W * S, H * S), (205, 202, 194)); dr = ImageDraw.Draw(im)
    X = lambda x: (ox + (x - x0) * k) * S; Y = lambda y: (H - (oy + (y - y0) * k)) * S
    for o in sorted(C.o, key=lambda o: (not o['sol'], o['z'] + bounds(o['r'])[5] / 100 * o['sz'])):
        c, M, h = obb(o); col = COUL.get(o['r'], (90, 130, 70) if o['r'] in (269, 78, 34, 164, 279) else (150, 150, 150))
        pts = [(X(c[0] + M[0][0] * h[0] * a + M[1][0] * h[1] * b), Y(c[1] + M[0][1] * h[0] * a + M[1][1] * h[1] * b)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        if not o['sol']:
            d = min(h[2] * k * .3, 12) * S; dr.polygon([(px + d, py + d) for px, py in pts], fill=(0, 0, 0, 60) if False else tuple(int(v * .55) for v in (205, 202, 194)))
        dr.polygon(pts, fill=col)
    dr.line([(X(p[0]), Y(p[1])) for p in Co['pts'][1:]], fill=(255, 255, 255), width=int(max(3, k * 2.2) * S), joint='curve')
    dr.line([(X(p[0]), Y(p[1])) for p in Co['pts'][1:]], fill=(255, 90, 42), width=int(max(1.5, k) * S))
    for p in Co['P']: r = 7 * S; dr.ellipse([X(p['x']) - r, Y(p['y']) - r, X(p['x']) + r, Y(p['y']) + r], fill=(255, 90, 42), outline=(255, 255, 255), width=2 * S)
    im.resize((W, H), Image.LANCZOS).save(path, quality=84)

def sortie(C, meta, courses):
    for Co in courses:
        E = verifie(C, Co)
        if E: print('ERREURS', meta['id'], len(E), E[:6]); return False
    rows = sorted({o['r'] for o in C.o}); obj = [[o['r'], round(o['x'], 2), round(o['y'], 2), round(o['z'], 2), round(o['yaw'], 4), round(o['sx'], 3), round(o['sy'], 3), round(o['sz'], 3), 1 if o['struct'] else 0] for o in C.o]
    js = dict(meta, objets=obj, courses=[dict(nom=Co['nom'], tours=Co['tours'], dep=[round(Co['d']['x'], 2), round(Co['d']['y'], 2)], portes=[[p['t'], round(p['x'], 2), round(p['y'], 2), round(p['h'], 2), p['sc']] for p in Co['P']]) for Co in courses])
    open(os.path.join(OUT, meta['id'] + '.json'), 'w').write(json.dumps(js, separators=(',', ':'), ensure_ascii=False))
    vignette(C, courses[0], os.path.join(OUT, meta['id'] + '.jpg'))
    print(meta['id'], len(obj), 'objets', os.path.getsize(os.path.join(OUT, meta['id'] + '.json')) // 1024, 'Ko', [len(Co['P']) for Co in courses]); return True

# ======================= les cartes =======================
def mid(a, b): return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
def fin_carte(C, meta, gp, sprint, deco_apres=None):
    courses = [gp, inverse(gp), sprint]; n = nettoie(C, courses); print(meta['id'], 'décors écartés :', n)
    return sortie(C, meta, courses)
QUI = sys.argv[4:] or ['timessquare', 'empire', 'wtc', 'hudson', 'williamsburg', 'centralpark']
rnd = random.Random(5)

if 'timessquare' in QUI:
    fr = Cadre(40.7577, -73.9857); zone = box(-560, -560, 560, 560); C = Carte()
    for x in range(-560, 561, 56):
        for y in range(-560, 561, 56): C.dalle(R['trottoir'], x, y, 56, 56)
    eau_et_parcs(C, fr, zone, rnd); segs = rues(C, fr, zone, rnd, arbres=.15, voitures=.3)
    I = lambda a, b: croisement(segs, a, b)
    print('bâtiments', batiments(C, fr, zone, rnd, ecrans=[(I('7 AVE', 'W 46 ST')[0], I('7 AVE', 'W 46 ST')[1], 150)]))
    A6 = 'AVE OF THE AMERICAS'
    dep = mid(I('7 AVE', 'W 43 ST'), I('7 AVE', 'W 44 ST'))
    P = [('DefaultGate', *I('7 AVE', 'W 45 ST'), 8)] + looping(I('7 AVE', 'W 45 ST'), I('7 AVE', 'W 47 ST'), 9, 1, 20) + [('InflRond02', *I('7 AVE', 'W 47 ST'), 12), ('DefaultGate', *I('8 AVE', 'W 47 ST'), 10), ('DefaultGate', *I('8 AVE', 'W 44 ST'), 7), ('DefaultGate', *I('8 AVE', 'W 42 ST'), 14),
         ('DefaultGate', *mid(I('8 AVE', 'W 42 ST'), I('7 AVE', 'W 42 ST')), 34), ('InflRond02', *mid(I('7 AVE', 'W 42 ST'), I(A6, 'W 42 ST')), 18), ('DefaultGate', *I(A6, 'W 42 ST'), 9), ('DefaultGate', *I(A6, 'W 40 ST'), 8), ('DefaultGate', *I('7 AVE', 'W 40 ST'), 9), ('DefaultGate', *I('7 AVE', 'W 42 ST'), 6)]
    gp = course('Grand Prix', dep, P)
    sp = course('Sprint', mid(I('8 AVE', 'W 44 ST'), I('8 AVE', 'W 45 ST')), [('DefaultGate', *I('8 AVE', 'W 46 ST'), 6), ('InflRond02', *I('8 AVE', 'W 48 ST'), 12), ('DefaultGate', *mid(I('8 AVE', 'W 48 ST'), I('7 AVE', 'W 48 ST')), 22), ('DefaultGate', *I('7 AVE', 'W 48 ST'), 10), ('DefaultGate', *I('7 AVE', 'W 46 ST'), 7), ('InflRond02', *I('7 AVE', 'W 44 ST'), 9), ('DefaultGate', *mid(I('7 AVE', 'W 44 ST'), I('8 AVE', 'W 44 ST')), 14), ('DefaultGate', *I('8 AVE', 'W 44 ST'), 5)], 5)
    fin_carte(C, dict(id='timessquare', nom='Times Square', titre='Times Square NYC', niveau=4, ambiance='New York, de nuit', lieu='Manhattan, New York', heure=21.3, nuages=.15,
        desc='Les vrais immeubles de Times Square et de Midtown, à leur vraie hauteur, rue par rue. Looping au milieu des écrans géants, montée sur la 42e rue, et retour par la 7e avenue.'), gp, sp)



def ville(fr, demi, ecrans=None, arbres=.2, voitures=.25, parcs=True):
    zone = box(-demi, -demi, demi, demi); C = Carte()
    for x in range(-demi, demi + 1, 60):
        for y in range(-demi, demi + 1, 60): C.dalle(R['trottoir'], x, y, 60, 60)
    terre, pk = eau_et_parcs(C, fr, zone, rnd, arbres_parcs=parcs)
    segs = rues(C, fr, zone, rnd, arbres=arbres, voitures=voitures)
    print('bâtiments', batiments(C, fr, zone, rnd, ecrans=ecrans(segs) if ecrans else None))
    return C, zone, segs, terre
def bateaux(C, terre, zone, n):
    eau = zone.difference(terre); x0, y0, x1, y1 = eau.bounds; k = 0
    while n > 0 and k < 4000:
        k += 1; x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if eau.contains(Point(x, y).buffer(12)): C.pose(R['bateau'], x, y, rnd.random() * 6, (2.2, 2.2, 2.2), base=0.16); n -= 1

if 'empire' in QUI:
    fr = Cadre(40.74844, -73.98566); C, zone, segs, terre = ville(fr, 560, arbres=.15, voitures=.3)
    I = lambda a, b: croisement(segs, a, b); A6 = 'AVE OF THE AMERICAS'; c = (0, 0)
    a0 = math.atan2(I('5 AVE', 'W 36 ST')[1] - c[1], I('5 AVE', 'W 36 ST')[0] - c[0])
    P = [('DefaultGate', *I('5 AVE', 'W 34 ST'), 10), ('DefaultGate', *I('5 AVE', 'W 36 ST'), 55)] + spirale(c, 110, a0 + .2, 1, 8, 110, 300) + [('InflRond02', *I(A6, 'W 34 ST'), 70, 1.4), ('DefaultGate', *I(A6, 'W 32 ST'), 22), ('DefaultGate', *I(A6, 'W 31 ST'), 10), ('DefaultGate', *I('5 AVE', 'W 31 ST'), 7)]
    gp = course('Grand Prix', mid(I('5 AVE', 'W 32 ST'), I('5 AVE', 'W 33 ST')), P)
    sp = course('Sprint', mid(I(A6, 'W 33 ST'), I(A6, 'W 34 ST')), [('DefaultGate', *I(A6, 'W 35 ST'), 8), ('InflRond02', *mid(I(A6, 'W 35 ST'), I('5 AVE', 'W 35 ST')), 16), ('DefaultGate', *I('5 AVE', 'W 35 ST'), 10), ('DefaultGate', *I('5 AVE', 'W 33 ST'), 8), ('DefaultGate', *I('5 AVE', 'W 32 ST'), 7), ('InflRond02', *mid(I('5 AVE', 'W 32 ST'), I(A6, 'W 32 ST')), 12), ('DefaultGate', *I(A6, 'W 32 ST'), 6)], 5)
    fin_carte(C, dict(id='empire', nom='Empire State Building', titre='Empire State NYC', niveau=4, ambiance='Fin d’après-midi', lieu='Manhattan, New York', heure=17.6, nuages=.25,
        desc='Le quartier de l’Empire State Building en vrai : une spirale qui monte à 300 m autour de la tour, puis un plongeon sur Herald Square et retour par la 5e avenue.'), gp, sp)

if 'wtc' in QUI:
    fr = Cadre(40.7150, -74.0110); C, zone, segs, terre = ville(fr, 470, arbres=.25, voitures=.25)
    I = lambda a, b: croisement(segs, a, b); c1 = (-183, -220)
    P = [('DefaultGate', *I('VESEY ST', 'WEST ST'), 10)] + spirale(c1, 78, math.radians(110), .55, 7, 60, 330) + [('InflRond02', *I('CHURCH ST', 'VESEY ST'), 90, 1.4), ('DefaultGate', *I('CHURCH ST', 'MURRAY ST'), 24), ('DefaultGate', *I('CHAMBERS ST', 'CHURCH ST'), 10),
         ('DefaultGate', *I('CHAMBERS ST', 'GREENWICH ST'), 12), ('InflRond02', *I('CHAMBERS ST', 'WEST ST'), 8), ('DefaultGate', *I('WARREN ST', 'WEST ST'), 6)]
    gp = course('Grand Prix', mid(I('MURRAY ST', 'WEST ST'), I('BARCLAY ST', 'WEST ST')), P)
    sp = course('Sprint', mid(I('GREENWICH ST', 'MURRAY ST'), I('GREENWICH ST', 'WARREN ST')), [('DefaultGate', *I('CHAMBERS ST', 'GREENWICH ST'), 7), ('InflRond02', *mid(I('CHAMBERS ST', 'GREENWICH ST'), I('CHAMBERS ST', 'CHURCH ST')), 14), ('DefaultGate', *I('CHAMBERS ST', 'CHURCH ST'), 9), ('DefaultGate', *I('CHURCH ST', 'MURRAY ST'), 10), ('DefaultGate', *I('GREENWICH ST', 'MURRAY ST'), 6)], 5)
    fin_carte(C, dict(id='wtc', nom='World Trade Center', titre='World Trade Center NYC', niveau=4, ambiance='Matin clair', lieu='Lower Manhattan, New York', heure=9.4, nuages=.15,
        desc='Le sud de Manhattan à l’échelle réelle : une montée en spirale jusqu’à 330 m le long de la plus haute tour de New York, une descente vers Church Street, et le retour par West Street.'), gp, sp)

if 'hudson' in QUI:
    fr = Cadre(40.7540, -74.0020); C, zone, segs, terre = ville(fr, 490, arbres=.2, voitures=.2)
    I = lambda a, b: croisement(segs, a, b); bateaux(C, terre, zone, 10); t = (92, -53)
    a, b = I('12 AVE', 'W 34 ST'), I('12 AVE', 'W 30 ST'); L = math.hypot(a[0] - b[0], a[1] - b[1]); n = (-(a[1] - b[1]) / L, (a[0] - b[0]) / L)
    if n[0] > 0: n = (-n[0], -n[1])
    W = lambda p, d: (p[0] + n[0] * d, p[1] + n[1] * d)
    P = [('DefaultGate', *I('11 AVE', 'W 34 ST'), 9), ('DefaultGate', *a, 8), ('InflRond02', *W(a, 95), 4), ('DefaultGate', *W(mid(a, b), 105), 3, 2), ('InflRond02', *W(b, 60), 4), ('DefaultGate', *b, 7),
         ('DefaultGate', *I('11 AVE', 'W 30 ST'), 14), ('InflRond02', *mid(I('11 AVE', 'W 30 ST'), I('10 AVE', 'W 30 ST')), 45, 1.4), ('DefaultGate', *I('10 AVE', 'W 30 ST'), 22), ('DefaultGate', *I('10 AVE', 'W 31 ST'), 12), ('InflRond02', *I('10 AVE', 'W 33 ST'), 9), ('DefaultGate', *I('10 AVE', 'W 34 ST'), 8)]
    gp = course('Grand Prix', mid(I('11 AVE', 'W 34 ST'), I('10 AVE', 'W 34 ST')), P)
    sp = course('Sprint', mid(I('11 AVE', 'W 33 ST'), I('11 AVE', 'W 34 ST')), [('DefaultGate', *I('11 AVE', 'W 34 ST'), 7), ('DefaultGate', *a, 6), ('InflRond02', *W(a, 95), 3), ('DefaultGate', *W(mid(a, b), 105), 4, 2), ('InflRond02', *W(b, 60), 3), ('DefaultGate', *b, 6), ('DefaultGate', *I('11 AVE', 'W 30 ST'), 10), ('DefaultGate', *I('11 AVE', 'W 33 ST'), 6)], 5)
    fin_carte(C, dict(id='hudson', nom='Hudson Yards et les quais', titre='Hudson Yards NYC', niveau=3, ambiance='Coucher de soleil', lieu='West Side, Manhattan', heure=18.7, nuages=.3,
        desc='Les nouvelles tours de Hudson Yards, les quais et le fleuve Hudson. On rase l’eau entre les bateaux, puis on grimpe autour de la plus haute tour avant de replonger dans la 10e avenue.'), gp, sp)

if 'williamsburg' in QUI:
    fr = Cadre(40.7160, -73.9650); C, zone, segs, terre = ville(fr, 490, arbres=.3, voitures=.25)
    I = lambda a, b: croisement(segs, a, b); bateaux(C, terre, zone, 16); eau = zone.difference(terre)
    def vers_eau(rue, d=70):
        p, q = I('KENT AVE', rue), I('WYTHE AVE', rue); L = math.hypot(p[0] - q[0], p[1] - q[1]); u = ((p[0] - q[0]) / L, (p[1] - q[1]) / L); x, y = p
        while x > -480 and not eau.contains(Point(x, y).buffer(20)): x += u[0] * 4; y += u[1] * 4
        return (x + u[0] * d, y + u[1] * d)
    r1, r2, r3 = vers_eau('N 3 ST'), vers_eau('N 1 ST', 90), vers_eau('S 5 ST')
    print('  rivière', r1, r2, r3)
    P = [('DefaultGate', *I('KENT AVE', 'GRAND ST'), 8), ('DefaultGate', *I('KENT AVE', 'N 1 ST'), 10), ('DefaultGate', *I('KENT AVE', 'N 3 ST'), 12), ('InflRond02', *r1, 6)] + looping(r1, r2, 5, -1, 22) + [('DefaultGate', *r2, 3, 2), ('InflRond02', *r3, 3), ('DefaultGate', *I('KENT AVE', 'S 5 ST'), 8), ('DefaultGate', *I('KENT AVE', 'S 4 ST'), 6)]
    gp = course('Grand Prix', mid(I('KENT AVE', 'S 3 ST'), I('KENT AVE', 'S 2 ST')), P)
    sp = course('Sprint', mid(I('WYTHE AVE', 'S 1 ST'), I('WYTHE AVE', 'GRAND ST')), [('DefaultGate', *I('WYTHE AVE', 'GRAND ST'), 6), ('DefaultGate', *I('WYTHE AVE', 'N 1 ST'), 8), ('DefaultGate', *I('WYTHE AVE', 'N 3 ST'), 7), ('InflRond02', *I('BERRY ST', 'N 3 ST'), 12), ('DefaultGate', *I('BERRY ST', 'N 1 ST'), 10), ('DefaultGate', *I('BERRY ST', 'GRAND ST'), 8), ('DefaultGate', *I('BERRY ST', 'S 1 ST'), 8), ('DefaultGate', *I('WYTHE AVE', 'S 1 ST'), 6)], 5)
    fin_carte(C, dict(id='williamsburg', nom='Les quais de Williamsburg', titre='Williamsburg Waterfront', niveau=2, ambiance='Fin de journée', lieu='Brooklyn, New York', heure=19.2, nuages=.35,
        desc='Le bord de l’East River à Brooklyn : une course au ras de l’eau face à Manhattan, un looping au-dessus du fleuve, puis les rues de Williamsburg.'), gp, sp)

def anneau(poly, pas):
    ring = poly.exterior; L = ring.length; n = max(6, int(L / pas)); return [ring.interpolate(L * k / n).coords[0] for k in range(n)]
if 'centralpark' in QUI:
    F = json.load(open(os.path.join(DATA, 'centralpark_features.json'))); zone = box(-450, -800, 560, 360); C = Carte()
    for x in range(-450, 561, 60):
        for y in range(-800, 361, 60): C.dalle(R['herbe'], x, y, 60, 60, z=-0.12)
    poly = lambda p: Polygon(p['pts']).buffer(0)
    lac = None; bassins = []
    for p in F['polys']:
        if len(p['pts']) < 3: continue
        g = poly(p)
        if g.is_empty or not g.intersects(zone): continue
        g = g.intersection(zone); k = p['kind']; parts = list(g.geoms) if hasattr(g, 'geoms') else [g]
        for q in parts:
            if q.geom_type != 'Polygon' or q.area < 20: continue
            if k == 'water':
                for (x, y, lx, ly, a) in rectangles(q, 6): C.dalle(R['eau'], x, y, lx, ly, a)
                if p.get('tags', {}).get('name') == 'The Lake': lac = q
                elif q.area > 3000: bassins.append(q)
            elif k == 'plaza':
                for (x, y, lx, ly, a) in rectangles(q, 3): C.dalle(R['dalles'], x, y, lx, ly, a)
            elif k == 'parking':
                for (x, y, lx, ly, a) in rectangles(q, 4): C.dalle(R['asphalte'], x, y, lx, ly, a)
            elif k == 'wood':
                x0, y0, x1, y1 = q.bounds
                for _ in range(int(q.area / 90)):
                    x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
                    if q.contains(Point(x, y)): C.pose(rnd.choice([R['chene'], R['aulne'], R['erable'], R['buisson'], R['buisson']]), x, y, rnd.random() * 6, (rnd.uniform(.8, 1.1),) * 3)
            elif k == 'rock': C.pose(71, *q.centroid.coords[0], rnd.random() * 6, (min(4, math.sqrt(q.area) / 2.5),) * 3)
            elif k in ('building', 'building_part'):
                t = p.get('tags', {}); h = None
                try: h = float(str(t.get('height', '')).replace('m', '').strip())
                except ValueError: pass
                if not h:
                    try: h = float(t.get('building:levels')) * 3.4
                    except (TypeError, ValueError): h = 14
                r = R['brique'] if h < 60 else R['beton'] if h < 120 else R['gris']
                for (x, y, lx, ly, a) in (rectangles(q, 3) if q.area / q.minimum_rotated_rectangle.area < .8 else [(q.minimum_rotated_rectangle.centroid.x, q.minimum_rotated_rectangle.centroid.y) + (lambda pts: (math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]), math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0])))(list(q.minimum_rotated_rectangle.exterior.coords))]):
                    if lx * ly > 6: C.boite(r, x, y, lx, ly, h, a)
    for l in F['lines']:
        k = l['kind']; w = {'footway': 3.5, 'pedestrian': 8, 'primary': 14, 'secondary': 12, 'tertiary': 10, 'residential': 9, 'service': 5}.get(k)
        if not w or len(l['pts']) < 2: continue
        ls = LineString(l['pts'])
        if not ls.intersects(zone): continue
        r = R['gravier'] if k == 'footway' else R['dalles'] if k == 'pedestrian' else R['asphalte']; pts = l['pts']
        for i in range(len(pts) - 1):
            (ax, ay), (bx, by) = pts[i], pts[i + 1]; L = math.hypot(bx - ax, by - ay)
            if L > .5 and zone.contains(Point(ax, ay)): C.dalle(r, (ax + bx) / 2, (ay + by) / 2, L + w * .3, w, math.atan2(by - ay, bx - ax), z=0.08 if r == R['gravier'] else 0.1)
    for p in F['points']:
        if not zone.contains(Point(p['x'], p['y'])): continue
        k = p['kind']
        if k == 'tree': C.pose(R['aulne'] if p.get('tags', {}).get('genus') == 'Ulmus' else rnd.choice([R['chene'], R['erable'], R['aulne']]), p['x'], p['y'], rnd.random() * 6, (rnd.uniform(.85, 1.15),) * 3)
        elif k == 'bench': C.pose(R['banc'], p['x'], p['y'], rnd.random() * 6)
        elif k == 'lamp': C.pose(R['lampe'], p['x'], p['y'], 0)
    bateaux_cp = 0
    while bateaux_cp < 12 and lac:
        x, y = rnd.uniform(*lac.bounds[0::2]), rnd.uniform(*lac.bounds[1::2])
        if lac.contains(Point(x, y).buffer(10)): C.pose(R['bateau'], x, y, rnd.random() * 6, base=0.16); bateaux_cp += 1
    def course_anneau(nom, poly, pas, tours, haut=None, figs=()):
        pts = anneau(poly, pas); dep = mid(pts[-1], pts[0]); P = []
        for i, q in enumerate(pts):
            for (k, f, *a) in figs:
                if k == i: P += f(pts[i - 1] if i else dep, q, *a)
            t = 'InflRond02' if i % 2 else 'DefaultGate'; h = haut(i, q) if haut else 3.5
            P.append((t, q[0], q[1], h) + ((2,) if t == 'DefaultGate' else ()))
        return course(nom, dep, P[:-1] if math.hypot(P[-1][1] - dep[0], P[-1][2] - dep[1]) < 25 else P, tours)
    interieur = lac.buffer(-24); interieur = max(interieur.geoms, key=lambda g: g.area) if hasattr(interieur, 'geoms') else interieur
    gp = course_anneau('Grand Prix', interieur.simplify(8), 52, 3, lambda i, q: 3.5 if i % 4 else 9, figs=[(6, looping, 5, 1, 20)])
    tp = lac.buffer(-48); tp = max(tp.geoms, key=lambda g: g.area) if hasattr(tp, 'geoms') else tp
    sp = course_anneau('Sprint', tp.simplify(6).convex_hull.intersection(lac.buffer(-20)), 38, 5, lambda i, q: 3 if i % 3 else 12)
    fin_carte(C, dict(id='centralpark', nom='Central Park', titre='Central Park NYC', niveau=2, ambiance='Matin de printemps', lieu='Manhattan, New York', heure=10.2, nuages=.35,
        desc='Le lac de Central Park, ses rives, ses milliers d’arbres à leur vraie place, ses allées et ses bancs, avec Manhattan tout autour. Une course au ras de l’eau, et un sprint autour d’un bassin.'), gp, sp)

# index lu par l'app (méta seulement ; les objets se chargent quand on ouvre la carte)
idx = []
for f in sorted(os.listdir(OUT)):
    if f.endswith('.json'):
        d = json.load(open(os.path.join(OUT, f))); idx.append({k: d[k] for k in ('id', 'nom', 'titre', 'niveau', 'ambiance', 'desc', 'lieu', 'heure', 'nuages')} | {'n': len(d['objets']), 'ko': os.path.getsize(os.path.join(OUT, f)) // 1024})
ordre = ['timessquare', 'empire', 'wtc', 'hudson', 'williamsburg', 'centralpark']; idx.sort(key=lambda m: ordre.index(m['id']) if m['id'] in ordre else 99)
open(os.path.join(os.path.dirname(OUT), 'js', 'data-reelles.js'), 'w').write("// Strate, par lopamplemousse. Les cartes de lieux réels (méta) ; les objets sont dans unc/<id>.json.\nconst REELLES = " + json.dumps(idx, ensure_ascii=False) + ";\n")
print('index :', [m['id'] for m in idx])
