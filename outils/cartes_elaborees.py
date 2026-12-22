# Strate, par lopamplemousse : cartes Uncrashed très élaborées, avec de vrais bâtiments à traverser.
# Un bâtiment = une grille de pièces (longueur × largeur × étages). La course va de pièce en pièce :
# là où une ligne de vol traverse un mur ou un plancher, une ouverture est percée à sa mesure. Puis tout est vérifié en 3D.
import sys, math, random, os, json
sys.argv = [sys.argv[0], '/home/claude/ext/um/data', '/home/claude/strate/unc', '/home/claude/unc/rows.json', '-'] + sys.argv[1:]
exec(open('outils/cartes_reelles.py').read().split('# ======================= les cartes')[0].replace("BAT = charge('ring_buildings.json'); RUES = charge('ring_streets.json'); PARCS = charge('ring_parks.json') + charge('midtown_parks.json'); TERRE = charge('land_tracts.json')", ''))
QUI = sys.argv[5:]
R.update(neon=346, neonB=343, neonR=4, neonO=148, table=353, tableCafe=208, caisse=195, caisses=242, futs=308, chariot=196, pilote=252, pilote2=801, pilote3=802, conteneur=1, conteneur6=190, grueR=335, grueJ=338,
         cubeB=13, cubeJ=46, cubeBl=79, cubeR=84, cubeV=268, cubeG=256, cubeVi=378, cubeN=109, cyl=14, cylG=261, cylR=89, cylN=113, murB=192, mur=318, dalleB=303, pneus=291, tribune=271, plancher=341, wagon=50, cuve=49, silo=322, tuyaux=200, tuyaux2=199,
         echaf=198, plot=202, barriere=150, stand=246, kiosque=229, lampe=3, lampeH=21, ecranH=217, ecran=222, sable=662, terre=180, gravier=181, bois=184, pave=185, dalles=376, sapin=281, palmier=265, rocher=71, falaise=175, voiture=103, fourgon=93, utilitaire=775, escalier=106, angle=235, standNoel=236, murC=94, murC2=124, murC3=130, murC4=133, barnum=245, banc=204, tracteur=297, bateau=329)

GP.update({'InflSimpl01': dict(fly=1.5, w=3.5, h=3.5, oz=1.75, sc=1.5, u=1), 'ClassicRound': dict(fly=1.45, w=3.8, h=2.9, oz=1.45, sc=1.5, u=1), 'Invisible': dict(c=1, fly=0, w=4, h=3, oz=0, sc=2, inv=1),
           'InflElev01': dict(fly=4.75, w=4.46, h=6.5, oz=3.25, sc=1, u=1), 'InflDive01': dict(fly=3.84, w=3.48, h=4.44, oz=2.22, sc=1.5, u=1), 'InflDive02': dict(fly=4.81, w=4.46, h=6.38, oz=3.19, sc=1, u=1)})
_cadres = cadres
def cadres(Co): return [c for c in _cadres(Co) if not Co['P'][c[0]]['g'].get('inv')]

# ---------------- le bâtiment ----------------
class Bat:
    def __init__(s, C, ox, oy, yaw, nx, ny, nz, sx, sy, hz, ext=R['cubeB'], inte=R['murB'], dalle=R['cubeG'], z0=0.0, ep=.4, vides=(), sans=(), toit=True, nom='', plancher=True, ouvert=False, mur_h=None):
        s.C, s.ox, s.oy, s.a, s.nx, s.ny, s.nz, s.sx, s.sy, s.hz, s.ext, s.inte, s.dalle, s.z0, s.ep, s.toit, s.nom = C, ox, oy, yaw, nx, ny, nz, sx, sy, hz, ext, inte, dalle, z0, ep, toit, nom
        s.plancher = plancher; s.ouvert = ouvert; s.L, s.W = nx * sx, ny * sy; s.vides = list(vides); s.sans = set(sans)  # vides : (i0,i1,j0,j1,k0,k1) fusionnés ; sans : cellules absentes
    def grp(s, i, j, k):
        for n, (i0, i1, j0, j1, k0, k1) in enumerate(s.vides):
            if i0 <= i <= i1 and j0 <= j <= j1 and k0 <= k <= k1: return n
        return None
    def existe(s, i, j, k): return 0 <= i < s.nx and 0 <= j < s.ny and 0 <= k < s.nz and (i, j, k) not in s.sans
    def monde(s, x, y): c, n = math.cos(s.a), math.sin(s.a); return (s.ox + x * c - y * n, s.oy + x * n + y * c)
    def local(s, x, y): c, n = math.cos(s.a), math.sin(s.a); dx, dy = x - s.ox, y - s.oy; return (dx * c + dy * n, -dx * n + dy * c)
    def cl(s, i, j, k, dz=0.0, di=0.0, dj=0.0):
        x, y = (i + .5 + di) * s.sx - s.L / 2, (j + .5 + dj) * s.sy - s.W / 2; X, Y = s.monde(x, y); return (X, Y, s.z0 + k * s.hz + s.hz / 2 + dz)
    def porte(s, i, j, k, t='DefaultGate', sc=1.4, dz=0.0, di=0.0, dj=0.0):
        x, y, z = s.cl(i, j, k, dz, di, dj); return (t, x, y, z - SOL, sc)
    # faces : (axe, valeur, (u0,u1), (v0,v1), extérieur ?, toit ?) en repère local ; axe 0 : mur x = valeur, 1 : mur y = valeur, 2 : plancher z = valeur
    def faces(s):
        F = []
        for k in range(s.nz):
            z0, z1 = s.z0 + k * s.hz, s.z0 + (k + 1) * s.hz
            for i in range(s.nx + 1):
                for j in range(s.ny):
                    a, b = s.existe(i - 1, j, k), s.existe(i, j, k)
                    if not (a or b): continue
                    if a and b and s.grp(i - 1, j, k) is not None and s.grp(i - 1, j, k) == s.grp(i, j, k): continue
                    F.append((0, i * s.sx - s.L / 2, (j * s.sy - s.W / 2, (j + 1) * s.sy - s.W / 2), (z0, z1), not (a and b), False))
            for j in range(s.ny + 1):
                for i in range(s.nx):
                    a, b = s.existe(i, j - 1, k), s.existe(i, j, k)
                    if not (a or b): continue
                    if a and b and s.grp(i, j - 1, k) is not None and s.grp(i, j - 1, k) == s.grp(i, j, k): continue
                    F.append((1, j * s.sy - s.W / 2, (i * s.sx - s.L / 2, (i + 1) * s.sx - s.L / 2), (z0, z1), not (a and b), False))
        for k in range(s.nz + 1):
            for i in range(s.nx):
                for j in range(s.ny):
                    a, b = s.existe(i, j, k - 1), s.existe(i, j, k)
                    if not (a or b): continue
                    if a and b and s.grp(i, j, k - 1) is not None and s.grp(i, j, k - 1) == s.grp(i, j, k): continue
                    if k == s.nz and not s.toit: continue
                    if k == 0 and (s.z0 < .5 or not s.plancher): continue  # le sol (ou le bâtiment du dessous) suffit
                    F.append((2, s.z0 + k * s.hz, (i * s.sx - s.L / 2, (i + 1) * s.sx - s.L / 2), (j * s.sy - s.W / 2, (j + 1) * s.sy - s.W / 2), not (a and b), not b))
        return F
    def construit(s, legs, rc=2.4):
        """pose les murs et les planchers, avec une ouverture partout où une ligne de vol passe"""
        L = []
        for (a, b) in legs:
            pa, pb = s.local(a[0], a[1]), s.local(b[0], b[1]); L.append(((pa[0], pa[1], a[2]), (pb[0], pb[1], b[2])))
        n = 0
        for (ax, val, (u0, u1), (v0, v1), ext, toit) in s.faces():
            ui, vi = [(1, 2), (0, 2), (0, 1)][ax]; ouv = []
            for (a, b) in L:
                da, db = a[ax] - val, b[ax] - val
                if da * db > 0 or da == db: continue
                t = da / (da - db); P = [a[q] + (b[q] - a[q]) * t for q in range(3)]
                d = [b[q] - a[q] for q in range(3)]; ln = math.sqrt(sum(x * x for x in d)) or 1; d = [x / ln for x in d]; dn = max(abs(d[ax]), .3)
                pl = math.hypot(d[ui], d[vi]) + 1e-9; e = rc / dn
                hu = min(16, rc + (e - rc) * abs(d[ui]) / pl + s.ep / 2 * abs(d[ui]) / dn); hv = min(16, rc + (e - rc) * abs(d[vi]) / pl + s.ep / 2 * abs(d[vi]) / dn)
                if P[ui] + hu < u0 or P[ui] - hu > u1 or P[vi] + hv < v0 or P[vi] - hv > v1: continue
                ouv.append((P[ui] - hu, P[ui] + hu, P[vi] - hv, P[vi] + hv))
            if ext and ax != 2 and s.ouvert: v1 = v0 + 1.1  # façade ouverte : un simple garde-corps
            for (a0, a1, b0, b1) in decoupe((u0, u1, v0, v1), ouv):
                if (a1 - a0) < .05 or (b1 - b0) < .05: continue
                r = s.dalle if ax == 2 else (s.ext if ext else s.inte); cu, cv = (a0 + a1) / 2, (b0 + b1) / 2
                if ax == 0: X, Y = s.monde(val, cu); o = s.C.boite(r, X, Y, s.ep, a1 - a0, b1 - b0, s.a, base=b0)
                elif ax == 1: X, Y = s.monde(cu, val); o = s.C.boite(r, X, Y, a1 - a0, s.ep, b1 - b0, s.a, base=b0)
                else: X, Y = s.monde(cu, cv); o = s.C.boite(r, X, Y, a1 - a0, b1 - b0, s.ep, s.a, base=val - s.ep / 2)
                if toit: o['toit'] = True
                n += 1
        return n
    def meuble(s, rnd, choix, dens=.6, plafond=True):
        """meubles et lumières dans chaque pièce (enlevés tout seuls s'ils gênent la ligne)"""
        for k in range(s.nz):
            for i in range(s.nx):
                for j in range(s.ny):
                    if not s.existe(i, j, k): continue
                    zf = s.z0 + k * s.hz + s.ep / 2
                    for _ in range(int(dens * 4)):
                        x, y = (i + rnd.uniform(.15, .85)) * s.sx - s.L / 2, (j + rnd.uniform(.15, .85)) * s.sy - s.W / 2; X, Y = s.monde(x, y)
                        r = rnd.choice(choix); s.C.pose(r, X, Y, s.a + rnd.choice([0, math.pi / 2]), base=zf)
                    if plafond and s.grp(i, j, k) is None:
                        x, y = (i + .5) * s.sx - s.L / 2, (j + .5) * s.sy - s.W / 2; X, Y = s.monde(x, y)
                        neon(s.C, X, Y, s.z0 + (k + 1) * s.hz - s.ep - .25, s.a, min(s.sx, s.sy) * .6)

def decoupe(rect, ouv):
    u0, u1, v0, v1 = rect; ouv = [(max(u0, a), min(u1, b), max(v0, c), min(v1, d)) for a, b, c, d in ouv if a < u1 and b > u0 and c < v1 and d > v0]
    if not ouv: return [rect]
    us = sorted({u0, u1, *[x for o in ouv for x in o[:2]]}); vs = sorted({v0, v1, *[x for o in ouv for x in o[2:]]})
    plein = [[not any(o[0] <= (us[i] + us[i + 1]) / 2 <= o[1] and o[2] <= (vs[j] + vs[j + 1]) / 2 <= o[3] for o in ouv) for i in range(len(us) - 1)] for j in range(len(vs) - 1)]
    out = []; pris = [[False] * (len(us) - 1) for _ in vs[:-1]]
    for j in range(len(vs) - 1):
        for i in range(len(us) - 1):
            if plein[j][i] and not pris[j][i]:
                i2 = i
                while i2 + 1 < len(us) - 1 and plein[j][i2 + 1] and not pris[j][i2 + 1]: i2 += 1
                j2 = j
                while j2 + 1 < len(vs) - 1 and all(plein[j2 + 1][q] and not pris[j2 + 1][q] for q in range(i, i2 + 1)): j2 += 1
                for jj in range(j, j2 + 1):
                    for q in range(i, i2 + 1): pris[jj][q] = True
                out.append((us[i], us[i2 + 1], vs[j], vs[j2 + 1]))
    return out
def neon(C, x, y, z, yaw, L, r=R['neon']):
    C.put(r, x, y, z, yaw - math.pi / 2, 1.2, L / 2, 1.2, struct=False)
def pilier(C, x, y, h, r=R['cylG'], d=1.0, base=0.0): C.boite(r, x, y, d, d, h, 0, base=base)
def seme(C, rows, n, zone, rnd, ok=None, ech=(1, 1), base=SOL):
    x0, y0, x1, y1 = zone; k = 0
    for _ in range(n * 5):
        if k >= n: break
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if ok and not ok(x, y): continue
        e = rnd.uniform(*ech); C.pose(rnd.choice(rows), x, y, rnd.random() * 6, (e, e, e), base=base); k += 1
def sol(C, r, cx, cy, lx, ly, z=None, pas=60):
    nx, ny = max(1, math.ceil(lx / pas)), max(1, math.ceil(ly / pas))
    for i in range(nx):
        for j in range(ny): C.dalle(r, cx - lx / 2 + (i + .5) * lx / nx, cy - ly / 2 + (j + .5) * ly / ny, lx / nx, ly / ny, 0, z)
def serp(b, k, ordre='x', inverse=False, cols=None, rangs=None, **kw):
    """parcours en serpentin d'un étage : toutes les pièces, rangée par rangée"""
    rangs = rangs if rangs is not None else list(range(b.ny if ordre == 'x' else b.nx)); out = []
    for n, r in enumerate(rangs):
        seq = list(cols if cols is not None else range(b.nx if ordre == 'x' else b.ny))
        if (n % 2 == 1) != inverse: seq = seq[::-1]
        for c in seq:
            i, j = (c, r) if ordre == 'x' else (r, c)
            if b.existe(i, j, k): out.append(b.porte(i, j, k, **kw))
    return out

def allege(L, j):
    """une porte dont le cadre gêne un autre passage : plus petite, puis invisible (la course reste la même)"""
    t, x, y, h, *sc = L[j]; g = GP[t]; sc = sc[0] if sc else g['sc']
    if g.get('inv'): return False
    if t == 'DefaultGate' and sc > 1.05: L[j] = (t, x, y, h, 1.0); return True
    L[j] = ('Invisible', x, y, h if g.get('c') else g['fly'] * sc, 2); return True
def assemble(meta, C, bats, gp_p, gp_dep, sp_p, sp_dep, deco=None, tours=(3, 5)):
    """crée les courses, construit les bâtiments autour, habille, vérifie ; agrandit les ouvertures, allège les portes qui gênent"""
    nm = lambda L: [p if len(p) > 3 else p + (0,) for p in L]; gp_p, sp_p = nm(gp_p), nm(sp_p); base = list(C.o)
    for essai in range(8):
        gp = course('Grand Prix', gp_dep, gp_p, tours[0]); sp = course('Sprint', sp_dep, sp_p, tours[1]); courses = [gp, inverse(gp), sp]
        legs = [l for Co in courses for l in Co['legs']]
        for rc in (2.4, 2.9, 3.4, 3.9):
            C.o = list(base); n = sum(b.construit(legs, rc) for b in bats)
            if deco: deco(C)
            for b in bats:
                if getattr(b, 'meubles', None): b.meuble(*b.meubles)
            nettoie(C, courses, 3.2)
            E = [e for Co in courses for e in verifie(C, Co)]
            if not E or all(' cadre ' in e for e in E): break
            print('  ouvertures', rc, '→', len(E), E[:3])
        if not E: break
        ch = False
        for e in [e for e in E if ' cadre ' in e]:
            j = int(e.split(' cadre ')[1].split(' ')[0]) - 1
            if e.startswith('Grand Prix'): ch |= allege(gp_p, j)
            elif e.startswith('À rebours'): ch |= allege(gp_p, len(gp_p) - 1 - j)
            else: ch |= allege(sp_p, j)
        print('  portes allégées', len(E))
        if not ch: break
    if E: print('ÉCHEC', meta['id'], E[:8]); return False
    meta.setdefault('type', 'elabore'); return sortie(C, meta, courses)

# ======================= les cartes =======================
rnd = random.Random(11)
def M(id, nom, titre, niveau, ambiance, lieu, heure, nuages, desc): return dict(id=id, nom=nom, titre=titre, niveau=niveau, ambiance=ambiance, lieu=lieu, heure=heure, nuages=nuages, desc=desc)

if 'paquebot' in QUI:
    C = Carte(); sol(C, R['eau'], 0, 0, 520, 420, pas=40); sol(C, R['asphalte'], 0, -95, 520, 110, z=.3)
    coque = Bat(C, 0, 0, 0, 10, 3, 3, 14, 11, 6, z0=.6, ext=R['cubeN'], inte=R['murB'], dalle=R['cubeG'], vides=[(4, 5, 1, 1, 0, 2)])
    pont = Bat(C, -14, 0, 0, 6, 3, 3, 14, 9, 5.5, ext=R['cubeB'], inte=R['cubeB'], dalle=R['cubeG'], z0=18.6, plancher=False)
    coque.meubles = (rnd, [R['table'], R['banc'], R['caisses'], R['futs'], R['tableCafe'], R['caisse']], .8); pont.meubles = (rnd, [R['table'], R['banc'], R['pilote'], R['pilote2'], R['tableCafe']], .7)
    gp = [('InflSimpl02', -70, -62), ('DefaultGate', -40, -55, 6), ('InflRond02', -88, 0, 4)] + [coque.porte(i, 1, 0) for i in (0, 1, 2, 3, 4)] + [coque.porte(5, 1, 1), coque.porte(5, 1, 2)] + \
         [coque.porte(i, 0, 2) for i in (4, 3, 2, 1, 0)] + [coque.porte(i, 2, 2) for i in range(10)] + [('DefaultGate', 96, 0, 14), ('InflRond02', 84, 4, 30)] + \
         [pont.porte(5, 1, 2), pont.porte(4, 1, 2), pont.porte(3, 2, 2), pont.porte(2, 2, 2), pont.porte(1, 1, 2), pont.porte(0, 1, 2)] + \
         [('DefaultGate', -80, 0, 30), ('InflRond02', -60, -24, 7), ('DefaultGate', -10, -23.5, 4, 2), ('DefaultGate', 45, -23.5, 4, 2), ('InflSimpl01', 40, -62), ('DefaultGate', 0, -88, 8), ('InflRond02', -60, -90, 6), ('DefaultGate', -150, -76, 5)]
    sp = [('DefaultGate', 0, -60, 5)] + [coque.porte(6, 0, 0), coque.porte(7, 0, 0), coque.porte(7, 1, 0), coque.porte(8, 1, 0), coque.porte(8, 1, 1), coque.porte(7, 1, 1), coque.porte(6, 1, 1), coque.porte(6, 0, 1)] + [('InflRond02', 20, -50, 4), ('DefaultGate', -60, -62, 5)]
    def deco(C):
        pilier(C, -30, 0, 14, R['cylR'], 9, base=35.3); pilier(C, -30, 0, 2, R['cylN'], 9.4, base=47.3)
        for x in range(-50, 30, 12):
            for y in (-14.8, 14.8): C.pose(R['bateau'], x, y, 0, (1.3, 1.3, 1.3), base=24.6)
        sol(C, R['bois'], 50, 0, 40, 30, z=18.9, pas=40); sol(C, R['eau'], 50, 0, 20, 14, z=19.0, pas=20)
        for x in range(-240, 241, 24): C.pose(R['conteneur'], x, -125, 0, base=.4); C.pose(R['conteneur6'], x + 8, -138, 0, base=.4)
        for x in (-160, 140): C.pose(R['grueR'], x, -110, math.pi / 2, base=.4)
        for x in range(-240, 241, 30): C.pose(R['lampeH'], x, -45, 0, base=.4)
        seme(C, [R['caisses'], R['futs'], R['chariot'], R['voiture']], 60, (-240, -150, 240, -45), rnd, base=.4)
        seme(C, [R['bateau']], 10, (-250, 40, 250, 200), rnd, ech=(1.5, 3), base=.16)
    assemble(M('paquebot', 'Le paquebot', 'Cruise Ship', 4, 'Escale au port', 'Port de croisière', 17.4, .25,
        'Un paquebot à quai, à visiter pièce par pièce : la salle des machines, l’atrium sur trois ponts, les coursives du pont supérieur d’un bout à l’autre, la passerelle, puis un passage au ras de l’eau entre la coque et le quai.'),
        C, [coque, pont], gp, (-110, -60), sp, (-30, -60), deco)

if 'tour' in QUI:
    C = Carte(); sol(C, R['pave'], 20, 30, 420, 360); sol(C, R['asphalte'], 20, -70, 420, 24)
    T = Bat(C, 0, 60, 0, 4, 3, 10, 12, 12, 5, ext=R['cubeBl'], inte=R['murB'], dalle=R['cubeG'], vides=[(1, 1, 1, 1, 0, 9)])
    T2 = Bat(C, 90, 60, 0, 3, 3, 7, 12, 12, 5, ext=R['cubeN'], inte=R['murB'], dalle=R['cubeG'])
    Pt = Bat(C, 48, 60, 0, 4, 1, 1, 12, 8, 5, z0=25, ext=R['cubeB'], inte=R['cubeB'], dalle=R['cubeG'])
    for b in (T, T2): b.meubles = (rnd, [R['table'], R['tableCafe'], R['banc'], R['caisses'], R['pilote'], R['pilote2']], .7)
    gp = [('InflSimpl02', -20, -40), ('DefaultGate', 20, -15, 5), T.porte(1, 0, 0), T.porte(1, 1, 0), T.porte(1, 1, 3), T.porte(1, 1, 6), T.porte(2, 1, 6), T.porte(3, 1, 6), T.porte(3, 2, 6), T.porte(2, 2, 6), T.porte(1, 2, 6), T.porte(0, 2, 6), T.porte(0, 1, 6), T.porte(0, 0, 6),
          T.porte(1, 0, 6), T.porte(2, 0, 6), T.porte(3, 0, 6), T.porte(3, 1, 5)] + [Pt.porte(i, 0, 0) for i in range(4)] + [T2.porte(0, 1, 5), T2.porte(1, 1, 5), T2.porte(2, 1, 5), T2.porte(2, 2, 5), T2.porte(1, 2, 5), T2.porte(1, 2, 2), T2.porte(1, 1, 2), T2.porte(1, 0, 2),
          ('DefaultGate', 90, 20, 12), ('InflRond02', 140, 0, 25), ('DefaultGate', 60, -25, 4, 2), ('DefaultGate', -10, -55, 5), ('DefaultGate', -100, -45, 4)]
    sp = [('DefaultGate', -40, 20, 6), T.porte(0, 1, 1), T.porte(0, 2, 1), T.porte(1, 2, 1), T.porte(2, 2, 1), T.porte(3, 2, 1), T.porte(3, 1, 1), T.porte(3, 0, 1), T.porte(2, 0, 2), T.porte(1, 0, 2), T.porte(0, 0, 2), ('DefaultGate', -60, 45, 12), ('DefaultGate', -100, -45, 4)]
    def deco(C):
        for x in range(-180, 220, 40): C.pose(R['erable'], x, -50, 0); C.pose(R['lampe'], x + 20, -55, 0)
        for x in range(-180, 220, 16): C.pose(rnd.choice([R['voiture'], R['utilitaire'], R['fourgon']]), x, -66 + rnd.choice([0, 6]), 0)
        for (x, y, w, h) in [(-120, 110, 30, 40), (180, 120, 30, 55), (-150, 20, 26, 30), (190, 10, 24, 45), (40, 160, 40, 35)]: C.boite(R['cubeG'], x, y, w, w, h, 0)
        seme(C, [R['banc'], R['kiosque'], R['erable'], R['buisson']], 40, (-150, -40, 200, 20), rnd)
    assemble(M('tour', 'Les tours de bureaux', 'Office Towers', 4, 'Fin de journée', 'Quartier d’affaires', 18.2, .2,
        'Deux tours de bureaux reliées par une passerelle. On monte dans le puits central, on fait le tour complet du 7e étage, on traverse la passerelle, on redescend dans l’autre tour et on sort par la façade.'),
        C, [T, T2, Pt], gp, (-60, -40), sp, (-60, -40), deco)

if 'parking' in QUI:
    C = Carte(); sol(C, R['asphalte'], 0, 30, 360, 300)
    P = Bat(C, 0, 50, 0, 6, 4, 5, 12, 12, 4.4, ext=R['murB'], inte=R['murB'], dalle=R['dalleB'], vides=[(0, 5, 0, 3, k, k) for k in range(5)], ouvert=True, toit=False)
    P.meubles = (rnd, [R['voiture'], R['voiture'], R['utilitaire'], R['fourgon']], 1.0)
    def cols(C):
        for i in range(1, 6):
            for j in range(1, 4):
                X, Y = P.monde(i * 12 - 36, j * 12 - 24); pilier(C, X, Y, 22, R['cylG'], .9)
    zz = lambda i, j, k: P.porte(i, j, k, dj=(.22 if i % 2 else -.22))
    gp = [('DefaultGate', -20, -20, 4), zz(0, 0, 0), zz(1, 0, 0), zz(2, 0, 0), zz(3, 0, 0), zz(4, 0, 0), zz(5, 0, 0), P.porte(5, 1, 1), zz(4, 1, 1), zz(3, 1, 1), zz(2, 1, 1), zz(1, 1, 1), zz(0, 1, 1), P.porte(0, 2, 2), zz(1, 2, 2), zz(2, 2, 2), zz(3, 2, 2), zz(4, 2, 2), zz(5, 2, 2),
          P.porte(5, 3, 3), zz(4, 3, 3), zz(3, 3, 3), zz(2, 3, 3), zz(1, 3, 3), zz(0, 3, 3), P.porte(0, 3, 4), P.porte(0, 0, 4), P.porte(2, 1, 4), P.porte(4, 2, 4), P.porte(5, 2, 4, dz=4), ('InflRond02', 70, 110, 14), ('DefaultGate', 70, 0, 5), ('InflSimpl01', 20, -40), ('DefaultGate', -90, -35, 4)]
    sp = [zz(0, 0, 0), zz(1, 0, 0), zz(2, 0, 0), P.porte(2, 1, 1), P.porte(1, 1, 1), P.porte(1, 2, 1), P.porte(0, 2, 1), P.porte(0, 3, 1), P.porte(0, 3, 0), ('DefaultGate', -60, 60, 4), ('DefaultGate', -90, -35, 4)]
    def deco(C):
        cols(C); seme(C, [R['voiture'], R['utilitaire'], R['fourgon'], R['lampe']], 60, (-170, -110, 170, -10), rnd)
        for (x, y, w, h) in [(-120, 90, 40, 30), (110, 100, 30, 45), (-130, -60, 30, 18)]: C.boite(R['murB'], x, y, w, w, h, 0)
    assemble(M('parking', 'Le parking à étages', 'Parking Garage', 3, 'Après-midi', 'Centre-ville', 15.5, .3,
        'Cinq niveaux de parking sous un plafond bas : slalom entre les piliers et les voitures, une rampe à chaque bout, la traversée en diagonale du dernier niveau, puis le grand saut dans le vide.'),
        C, [P], gp, (-50, -20), sp, (-50, -20), deco)

if 'entrepot' in QUI:
    C = Carte(); sol(C, R['asphalte'], 0, 20, 400, 300)
    E = Bat(C, 0, 60, 0, 8, 5, 1, 12, 12, 16, ext=R['cubeG'], inte=R['cubeG'], dalle=R['cubeG'], vides=[(0, 7, 0, 4, 0, 0)])
    O = Bat(C, 66, 60, 0, 2, 5, 2, 10, 12, 4.6, ext=R['cubeB'], inte=R['murB'], dalle=R['cubeG']); O.meubles = (rnd, [R['table'], R['tableCafe'], R['caisses'], R['pilote']], .7)
    def racks(C):
        for j in range(1, 5):
            for i in range(1, 7):
                X, Y = E.monde(i * 12 - 48 + 6, j * 12 - 30); C.boite(R['cubeJ'], X, Y, 11, 2.4, 9.5, 0)
                for z in (2.4, 4.8, 7.2): C.pose(R['caisses'], X + rnd.uniform(-4, 4), Y, 0, base=z)
    ail = lambda i, j, h=4: E.porte(i, j, 0, dz=h - 8)
    allee = [ail(i, 0) for i in (0, 2, 4, 6, 7)] + [ail(i, 1) for i in (7, 5, 3, 1, 0)] + [ail(0, 2), ail(2, 2), ail(3, 2, 13), ail(3, 3, 13), ail(1, 3, 5), ail(0, 3)] + [ail(i, 4) for i in (0, 2, 4, 6, 7)]
    gp = [('InflSimpl02', -30, -30), ('DefaultGate', -20, 10, 4)] + allee + [O.porte(0, 4, 0), O.porte(1, 4, 0), O.porte(1, 4, 1), O.porte(1, 3, 1), O.porte(1, 2, 1), O.porte(1, 1, 1), O.porte(1, 1, 0), O.porte(0, 1, 0), O.porte(0, 0, 0),
          ('DefaultGate', 70, -10, 5), ('InflRond02', 110, -40, 12), ('DefaultGate', 40, -60, 4), ('DefaultGate', -90, -35, 4)]
    sp = [('DefaultGate', -20, 10, 4), ail(0, 0), ail(2, 0), ail(3, 0, 13), ail(3, 1, 13), ail(3, 2, 13), ail(1, 2, 5), ail(0, 2), ail(0, 1), ('DefaultGate', -60, -10, 5), ('DefaultGate', -90, -35, 4)]
    def deco(C):
        racks(C)
        for x in range(-40, 50, 16): C.pose(R['fourgon'], x, -25, math.pi / 2); C.pose(R['chariot'], x + 6, -12, 0)
        seme(C, [R['conteneur6'], R['caisses'], R['futs'], R['chariot']], 50, (-190, -120, 190, -40), rnd)
    assemble(M('entrepot', 'L’entrepôt', 'Mega Warehouse', 3, 'Matin', 'Zone logistique', 9.2, .4,
        'Un entrepôt géant : on serpente dans les cinq allées de rayonnages, on saute par-dessus deux fois, on traverse les bureaux sur deux étages, puis on file entre les camions des quais.'),
        C, [E, O], gp, (-50, -40), sp, (-50, -40), deco)

if 'chateau' in QUI:
    C = Carte(); sol(C, R['herbe'], 0, 0, 420, 420, z=-.12); sol(C, R['eau'], 0, 0, 132, 132, pas=33); sol(C, R['terre'], 0, 0, 104, 104, z=.2)
    W = Bat(C, 0, 0, 0, 9, 9, 2, 10, 10, 6, ext=R['murB'], inte=R['murB'], dalle=R['murB'], sans=[(i, j, k) for i in range(1, 8) for j in range(1, 8) for k in range(2)])
    Tw = [Bat(C, x, y, 0, 1, 1, 5, 11, 11, 6, ext=R['murB'], inte=R['murB'], dalle=R['murB']) for (x, y) in [(-50.5, 50.5), (50.5, 50.5), (50.5, -50.5), (-50.5, -50.5)]]
    K = Bat(C, 0, 8, 0, 3, 3, 4, 9, 9, 6, ext=R['murB'], inte=R['murB'], dalle=R['murB'], vides=[(1, 1, 1, 1, 0, 3)]); K.meubles = (rnd, [R['table'], R['banc'], R['futs'], R['caisses']], .6)
    gp = [('InflSimpl02', 0, -110), ('DefaultGate', 0, -75, 4), W.porte(4, 0, 0), ('DefaultGate', -20, -25, 4), W.porte(1, 1, 0) if W.existe(1, 1, 0) else W.porte(0, 1, 0)] + [W.porte(0, j, 1) for j in (1, 3, 5, 7)] + [Tw[0].porte(0, 0, 1), Tw[0].porte(0, 0, 4), ('DefaultGate', -20, 52, 19),
          ('DefaultGate', 25, 52, 19), Tw[1].porte(0, 0, 4), Tw[1].porte(0, 0, 0), W.porte(8, 7, 0), W.porte(8, 5, 0), ('InflRond02', 25, 0, 10), K.porte(1, 0, 0), K.porte(1, 1, 0), K.porte(1, 1, 3), K.porte(2, 1, 3), K.porte(2, 2, 3), K.porte(1, 2, 3), K.porte(0, 2, 3), K.porte(0, 1, 3), K.porte(0, 0, 3),
          ('DefaultGate', -30, -10, 21), Tw[3].porte(0, 0, 4), Tw[3].porte(0, 0, 1), ('InflRond02', -90, -90, 5), ('DefaultGate', -40, -140, 4)]
    sp = [('DefaultGate', 0, -75, 4), W.porte(4, 0, 0), W.porte(5, 0, 1), W.porte(7, 0, 1), Tw[2].porte(0, 0, 1), Tw[2].porte(0, 0, 3), ('DefaultGate', 70, -90, 8), ('DefaultGate', 0, -150, 4)]
    def deco(C):
        seme(C, [R['chene'], R['erable'], R['aulne'], R['rocher']], 160, (-200, -200, 200, 200), rnd, ok=lambda x, y: max(abs(x), abs(y)) > 75)
        seme(C, [R['stand'], R['futs'], R['caisses'], R['banc']], 25, (-30, -30, 30, 30), rnd, base=.3)
    assemble(M('chateau', 'Le château fort', 'Castle Keep', 4, 'Fin d’après-midi', 'Campagne', 17.0, .4,
        'Un château entouré de douves : on franchit la porte, on file dans les galeries des remparts, on monte dans une tour, on court sur le haut des murs, on grimpe dans le donjon puis on plonge par une autre tour.'),
        C, [W, *Tw, K], gp, (0, -140), sp, (0, -110), deco)

if 'mall' in QUI:
    C = Carte(); sol(C, R['pave'], 0, 20, 400, 320); sol(C, R['asphalte'], 0, -70, 400, 40)
    Mb = Bat(C, 0, 50, 0, 8, 5, 3, 12, 10, 6, ext=R['cubeB'], inte=R['murB'], dalle=R['cubeG'], vides=[(0, 7, 2, 2, 0, 2)]); Mb.meubles = (rnd, [R['stand'], R['kiosque'], R['tableCafe'], R['banc'], R['pilote'], R['pilote2'], R['pilote3'], R['caisses']], .8)
    g = lambda i, j, k, **kw: Mb.porte(i, j, k, **kw)
    gp = [('InflSimpl02', -30, -40), ('DefaultGate', -20, -5, 4), g(0, 2, 0), g(1, 1, 0), g(1, 0, 0), g(2, 0, 0), g(2, 1, 0), g(3, 2, 0, dz=1), g(3, 3, 0), g(3, 4, 0), g(4, 4, 0), g(4, 3, 0), g(5, 2, 1), g(5, 1, 1), g(6, 1, 1), g(6, 0, 1), g(7, 0, 1), g(7, 1, 1),
          g(7, 2, 2), g(6, 3, 2), g(6, 4, 2), g(5, 4, 2), g(5, 3, 2), g(4, 2, 1, dz=2), g(3, 1, 2), g(2, 1, 2), g(2, 2, 2, dz=1), g(1, 3, 1), g(0, 3, 1), g(0, 4, 1), ('DefaultGate', -70, 90, 10), ('InflRond02', -80, 20, 6), ('DefaultGate', -90, -30, 4)]
    sp = [('DefaultGate', -20, -5, 4), g(0, 2, 0), g(2, 2, 1), g(4, 2, 2), g(6, 2, 1), g(7, 2, 0), g(6, 2, 2, dj=.25), g(4, 2, 0, dj=-.25), g(2, 2, 2, dj=.25), g(0, 2, 1, dj=-.25), ('DefaultGate', -60, 40, 6), ('DefaultGate', -90, -30, 4)]
    def deco(C):
        seme(C, [R['voiture'], R['utilitaire'], R['fourgon'], R['lampe']], 50, (-190, -90, 190, -50), rnd); seme(C, [R['erable'], R['banc'], R['kiosque']], 30, (-190, -45, 190, 15), rnd)
        for i in range(8):
            for k in range(3): X, Y = Mb.monde(i * 12 - 42, -4.6); C.pose(R['ecran'], X, Y, 0, base=k * 6 + 3)
    assemble(M('mall', 'Le centre commercial', 'Shopping Mall', 3, 'Samedi après-midi', 'Centre commercial', 15.2, .2,
        'Trois niveaux de boutiques autour d’une grande galerie : on entre dans les magasins et on en ressort, on traverse la galerie en diagonale d’un étage à l’autre, comme sur des escalators, jusqu’aux restaurants du dernier niveau.'),
        C, [Mb], gp, (-60, -40), sp, (-60, -40), deco)

if 'gare' in QUI:
    C = Carte(); sol(C, R['pave'], 40, 20, 460, 300); sol(C, R['gravier'], 120, 64, 460, 40, z=.12)
    H = Bat(C, 0, 64, 0, 8, 4, 1, 14, 12, 16, ext=R['murB'], inte=R['murB'], dalle=R['cubeG'], vides=[(0, 7, 0, 3, 0, 0)])
    Tn = Bat(C, 140, 64, 0, 6, 1, 1, 14, 12, 8, ext=R['murB'], inte=R['murB'], dalle=R['murB'], vides=[(0, 5, 0, 0, 0, 0)])
    Of = Bat(C, 0, 18, 0, 6, 1, 3, 14, 10, 5.2, ext=R['cubeB'], inte=R['murB'], dalle=R['cubeG']); Of.meubles = (rnd, [R['table'], R['banc'], R['pilote'], R['tableCafe']], .7)
    def trains(C):
        for y in (58, 70):
            for x in range(-50, 220, 15):
                if 97 < x < 103: continue
                C.pose(R['wagon'], x, y, 0, base=.2, struct=True)
    hal = lambda i, j, h, **kw: H.porte(i, j, 0, dz=h - 8, **kw)
    gp = [('InflSimpl02', -60, -30), ('DefaultGate', -55, 5, 2.6), Of.porte(0, 0, 0), Of.porte(1, 0, 0), Of.porte(1, 0, 1), Of.porte(2, 0, 1), Of.porte(3, 0, 1), Of.porte(3, 0, 2), Of.porte(4, 0, 2), Of.porte(5, 0, 2), hal(7, 0, 5), hal(5, 0, 5, dj=-.2), hal(3, 0, 5, dj=-.2), hal(1, 0, 8), hal(0, 2, 10, dj=-.5), hal(2, 2, 9, dj=-.5), hal(4, 2, 3, dj=-.5),
          hal(6, 2, 9, dj=-.5), hal(7, 1, 5, dj=.5)] + [Tn.porte(i, 0, 0, dz=-1) for i in range(6)] + [('DefaultGate', 260, 64, 6), ('InflRond02', 250, 100, 20), ('DefaultGate', 160, 90, 22), ('DefaultGate', 60, 105, 25), ('InflRond02', -40, 100, 18), ('DefaultGate', -100, 95, 12), ('DefaultGate', -90, 40, 8), ('DefaultGate', -75, -100, 4)]
    sp = [('DefaultGate', -55, 8, 4), hal(0, 0, 4), hal(2, 0, 4), hal(4, 1, 9), hal(6, 0, 4), hal(7, 0, 9), hal(5, 0, 12), hal(3, 0, 12), hal(1, 0, 12), ('DefaultGate', -80, 60, 8), ('DefaultGate', -90, 0, 5), ('DefaultGate', -75, -100, 4)]
    def deco(C):
        trains(C); seme(C, [R['voiture'], R['lampe'], R['banc'], R['erable']], 50, (-180, -110, 260, -5), rnd)
        for x in range(-50, 50, 14): C.pose(R['ecran'], x, 40.5, 0, base=6)
    assemble(M('gare', 'La gare', 'Grand Station', 3, 'Heure de pointe', 'Gare centrale', 8.3, .5,
        'De la salle des guichets à la grande halle : on zigzague entre deux trains, on passe par-dessus, on s’engouffre dans le tunnel ferroviaire, puis on revient par les toits de la gare.'),
        C, [H, Tn, Of], gp, (-60, -60), sp, (-60, -40), deco)

if 'usine' in QUI:
    C = Carte(); sol(C, R['asphalte'], 0, 40, 420, 320); sol(C, R['gravier'], 0, 160, 420, 80, z=.12)
    T = Bat(C, 20, 60, 0, 6, 2, 1, 14, 14, 18, ext=R['cubeG'], inte=R['cubeG'], dalle=R['cubeG'], vides=[(0, 5, 0, 1, 0, 0)])
    Ct = Bat(C, -60, 60, 0, 2, 3, 3, 10, 10, 4.6, ext=R['cubeB'], inte=R['murB'], dalle=R['cubeG']); Ct.meubles = (rnd, [R['table'], R['ecran'], R['pilote'], R['caisses']], .8)
    def machines(C):
        for i in range(1, 5): X, Y = T.monde(i * 14 - 35, 0); C.boite(R['cylG'], X, Y, 6, 6, 7, 0, base=0); pilier(C, X, Y, 3, R['cylR'], 3, base=7)
        for x in (70, 100, 130): pilier(C, x, 150, 70, R['cylG'], 7); pilier(C, x, 150, 6, R['cylR'], 7.4, base=60)
        for x in range(-100, 160, 20): pilier(C, x, 118, 9, R['cylG'], .8); C.boite(R['cubeG'], x + 10, 118, 20, 3, 1.2, 0, base=9)
    gp = [('InflSimpl02', -60, -40), ('DefaultGate', -60, 0, 4), Ct.porte(0, 0, 0), Ct.porte(1, 0, 0), Ct.porte(1, 1, 0), Ct.porte(0, 1, 0), Ct.porte(0, 2, 0), Ct.porte(0, 2, 1), Ct.porte(1, 2, 1), Ct.porte(1, 1, 1), Ct.porte(1, 1, 2), Ct.porte(0, 1, 2), Ct.porte(0, 0, 2), Ct.porte(1, 0, 2), Ct.porte(1, 0, 1),
          *[T.porte(i, 0, 0, dz=-4, dj=-.1) for i in range(6)], T.porte(5, 1, 0, dz=-3, dj=.1), T.porte(4, 1, 0, dj=.1), T.porte(2, 1, 0, dz=4, dj=.1), T.porte(0, 1, 0, dz=6, dj=.1), T.porte(0, 1, 0, dz=12),
          ('DefaultGate', 30, 100, 6), ('DefaultGate', 30, 118, 4.5, 2), ('DefaultGate', 30, 138, 5), ('InflRond02', 70, 135, 30), ('DefaultGate', 100, 165, 50), ('InflRond02', 130, 135, 60), ('DefaultGate', 160, 150, 30), ('DefaultGate', 140, 100, 8), ('InflRond02', 80, 0, 5), ('DefaultGate', -70, -105, 4)]
    sp = [('DefaultGate', -20, 0, 4), *[T.porte(i, 0, 0, dz=-4, dj=-.1) for i in range(6)], T.porte(5, 1, 0, dz=2, dj=.1), T.porte(3, 1, 0, dz=-3, dj=.1), T.porte(1, 1, 0, dz=5, dj=.1), ('DefaultGate', -45, 62, 8), ('DefaultGate', -70, -105, 4)]
    def deco(C):
        machines(C); seme(C, [R['tuyaux'], R['tuyaux2'], R['futs'], R['caisses'], R['chariot'], R['conteneur6'], R['cuve']], 90, (-200, -110, 200, 200), rnd)
    assemble(M('usine', 'La centrale', 'Power Plant', 4, 'Fin de journée', 'Zone industrielle', 18.0, .5,
        'On visite toute la salle de contrôle, étage par étage, on slalome entre les turbines de la grande halle, on passe sous la passerelle de tuyaux, puis on monte entre les trois cheminées avant de replonger.'),
        C, [T, Ct], gp, (-60, -60), sp, (-60, -60), deco)

if 'bando' in QUI:
    C = Carte(); sol(C, R['terre'], 0, 30, 360, 300); sol(C, R['gravier'], 0, 30, 140, 90, z=.12)
    trous = [(0, 2, 3), (3, 0, 3), (4, 2, 2), (2, 1, 3)]
    B1 = Bat(C, 0, 50, 0, 5, 3, 4, 10, 10, 4.6, ext=R['murB'], inte=R['murB'], dalle=R['dalleB'], sans=trous, toit=False, vides=[(1, 1, 1, 1, 0, 3)])
    B2 = Bat(C, 70, 40, .35, 2, 2, 3, 10, 10, 4.6, ext=R['mur'], inte=R['murB'], dalle=R['dalleB'], toit=False)
    for b in (B1, B2): b.meubles = (rnd, [R['futs'], R['caisses'], R['escalier'], R['murC'], R['murC2'], R['murC3']], .9, False)
    gp = [('GateModul01', -40, -10), ('DefaultGate', -20, 15, 4), B1.porte(0, 0, 0), B1.porte(1, 0, 0), B1.porte(1, 1, 0), B1.porte(1, 1, 2), B1.porte(2, 1, 2), B1.porte(2, 2, 2), B1.porte(3, 2, 2), B1.porte(3, 1, 2), B1.porte(4, 1, 2), B1.porte(4, 0, 2), B1.porte(4, 0, 1),
          B1.porte(3, 0, 1), B1.porte(2, 0, 1), B1.porte(2, 0, 0), B1.porte(3, 0, 0), B1.porte(4, 0, 0), B1.porte(4, 1, 0), B1.porte(4, 2, 0), B2.porte(0, 1, 0), B2.porte(1, 1, 0), B2.porte(1, 1, 2), B2.porte(0, 1, 2), B2.porte(0, 0, 2), B2.porte(0, 0, 1),
          ('DefaultGate', 80, 0, 6), ('InflRond02', 45, 50, 17), B1.porte(4, 1, 3), B1.porte(3, 1, 3), B1.porte(1, 1, 3), ('InflRond02', -45, 60, 17), ('DefaultGate', -60, -20, 4)]
    sp = [('DefaultGate', -20, 15, 4), B1.porte(0, 0, 0), B1.porte(0, 1, 0), B1.porte(0, 2, 0), B1.porte(0, 2, 1), B1.porte(0, 1, 1), B1.porte(0, 0, 1), ('DefaultGate', -30, 20, 6), ('DefaultGate', -60, -20, 4)]
    def deco(C):
        seme(C, [R['murC'], R['murC2'], R['murC3'], R['murC4'], R['futs'], R['caisses'], R['buisson'], R['rocher']], 140, (-170, -110, 170, 170), rnd)
    assemble(M('bando', 'Le bando', 'The Bando', 4, 'Fin de journée', 'Friche industrielle', 18.4, .55,
        'Un immeuble abandonné sans toit, aux planchers crevés : on monte par la cage d’escalier, on traverse chaque étage, on redescend par l’autre bout, on visite l’annexe de fond en comble et on finit par le toit à ciel ouvert.'),
        C, [B1, B2], gp, (-40, -40), sp, (-40, -40), deco)

if 'plateforme' in QUI:
    C = Carte(); sol(C, R['eau'], 0, 0, 480, 480, pas=40)
    Pf = Bat(C, 0, 40, 0, 4, 4, 3, 14, 14, 8, z0=14, ext=R['cubeJ'], inte=R['cubeG'], dalle=R['cubeG'], vides=[(0, 3, 0, 3, k, k) for k in range(3)], ouvert=True, toit=True)
    def pieds(C):
        for i in range(5):
            for j in range(5):
                X, Y = Pf.monde(i * 14 - 28, j * 14 - 28)
                if (i in (0, 4) or j in (0, 4)) or (i, j) == (2, 2): pilier(C, X, Y, 14 + (24 if (i, j) != (2, 2) else 0), R['cylJ'] if False else R['cylG'], 2.2 if (i in (0, 4) and j in (0, 4)) else 1.4)
        C.boite(R['cubeG'], 0, 40, 26, 26, .6, 0, base=38.4); pilier(C, 20, 62, 34, R['cylR'], 3, base=38.4); C.pose(R['grueJ'], -26, 60, 0, base=38.4)
    pf = lambda i, j, k, **kw: Pf.porte(i, j, k, **kw)
    gp = [('InflRond02', 50, -40, 4), ('DefaultGate', 25, -5, 6), ('DefaultGate', 7, 12, 6), ('InflRond02', -7, 30, 7), ('DefaultGate', -20, 52, 6), ('DefaultGate', -7, 68, 8), pf(2, 3, 0), pf(3, 2, 0), pf(3, 1, 0), pf(2, 0, 0), pf(1, 0, 0), pf(0, 1, 0), pf(0, 2, 0), pf(1, 2, 1), pf(2, 2, 1), pf(2, 1, 1), pf(1, 1, 1),
          pf(1, 1, 2), pf(2, 1, 2), pf(3, 1, 2), pf(3, 3, 2), pf(0, 3, 2), ('DefaultGate', -10, 40, 46), ('InflRond02', -60, 40, 30), ('DefaultGate', -60, -10, 8), ('DefaultGate', 20, -60, 4)]
    sp = [('DefaultGate', 25, 0, 6), ('DefaultGate', 21, 20, 5), ('InflRond02', 7, 34, 6), ('DefaultGate', 21, 48, 6), ('DefaultGate', 21, 75, 8), ('InflRond02', 60, 60, 6), ('DefaultGate', 60, -10, 5), ('DefaultGate', 20, -60, 4)]
    def deco(C):
        pieds(C); seme(C, [R['bateau']], 8, (-220, -220, 220, 220), rnd, ok=lambda x, y: math.hypot(x, y - 40) > 70, ech=(2, 3.5), base=.16)
        for k in range(3):
            for _ in range(10): X, Y = Pf.monde(rnd.uniform(-26, 26), rnd.uniform(-26, 26)); C.pose(rnd.choice([R['futs'], R['caisses'], R['conteneur6'], R['tuyaux']]), X, Y, 0, base=14 + k * 8 + .2)
    assemble(M('plateforme', 'La plateforme en mer', 'Offshore Rig', 4, 'Mer agitée', 'Large des côtes', 13.0, .8,
        'Une plateforme pétrolière sur pilotis : slalom entre les piliers au ras des vagues, on remonte dans le premier pont, on fait le tour de chaque niveau entre les machines, puis on sort par l’hélistation pour plonger vers la mer.'),
        C, [Pf], gp, (20, -40), sp, (20, -40), deco)

if 'arena' in QUI:
    C = Carte(); sol(C, R['asphalte'], 0, 40, 420, 340)
    A = Bat(C, 0, 60, 0, 7, 5, 2, 14, 14, 10, ext=R['cubeG'], inte=R['murB'], dalle=R['cubeG'], vides=[(1, 5, 1, 3, 0, 1)])
    A.meubles = (rnd, [R['stand'], R['kiosque'], R['pilote'], R['pilote2'], R['banc']], .6)
    def gradins(C):
        for i in range(1, 6):
            for j in (1, 3):
                X, Y = A.monde(i * 14 - 42, (j + (.15 if j == 3 else .85)) * 14 - 35); C.pose(R['tribune'], X, Y, (0 if j == 3 else math.pi), base=0)
        X, Y = A.monde(0, 0); C.boite(R['cubeV'], X, Y, 50, 26, .2, 0, base=.1)
        for x in (-20, 20): X, Y = A.monde(x, 0); C.pose(R['ecranH'], X, Y, math.pi / 2, (2, 2, 2), base=13)
    a = lambda i, j, k, **kw: A.porte(i, j, k, **kw)
    gp = [('InflSimpl02', -40, -40), ('DefaultGate', -10, -15, 4), a(1, 0, 0), a(2, 0, 0), a(3, 0, 0), a(4, 0, 0), a(5, 0, 0), a(6, 0, 0), a(6, 1, 0), a(6, 2, 0), a(6, 3, 0), a(6, 4, 0), a(5, 4, 0), a(4, 4, 0), a(3, 4, 0), a(3, 3, 0, dz=-2), a(3, 2, 0, dz=-2),
          a(1, 1, 0, dz=0), a(2, 3, 1, dz=-4), a(4, 1, 1, dz=2), a(5, 3, 0, dz=-2), a(3, 2, 1, dz=0), a(1, 3, 0, dz=-2), a(0, 3, 1), a(0, 2, 1), a(0, 1, 1), a(0, 0, 1), a(1, 0, 1), a(2, 0, 1), a(2, 0, 1, dz=10), ('InflRond02', -10, 120, 30), ('DefaultGate', -80, 60, 8), ('DefaultGate', -70, -40, 4)]
    sp = [('DefaultGate', -10, -15, 4), a(1, 0, 0), a(1, 1, 0), a(3, 2, 0, dz=4), a(5, 3, 1, dz=-2), a(5, 1, 0), a(2, 2, 1, dz=-2), a(1, 3, 0, dz=2), a(0, 3, 0), a(0, 2, 0), a(0, 1, 0), ('DefaultGate', -50, 50, 6), ('DefaultGate', -70, -40, 4)]
    def deco(C):
        gradins(C); seme(C, [R['voiture'], R['utilitaire'], R['lampeH'], R['barnum']], 60, (-200, -120, 200, -20), rnd)
    assemble(M('arena', 'L’aréna', 'Indoor Arena', 4, 'Soir de match', 'Salle de spectacle', 20.6, .1,
        'On fait le tour complet des coursives, on entre par un tunnel dans la salle, on dessine un huit qui se croise trois fois à des hauteurs différentes au-dessus du terrain, puis on ressort par l’étage et le toit.'),
        C, [A], gp, (-40, -60), sp, (-40, -60), deco)

if 'lycee' in QUI:
    C = Carte(); sol(C, R['pave'], 30, 40, 420, 320); sol(C, R['herbe'], 30, 30, 90, 60, z=.2)
    Lc = Bat(C, 0, 90, 0, 6, 3, 3, 10, 9, 5.6, ext=R['cubeJ'], inte=R['murB'], dalle=R['cubeG']); Lc.meubles = (rnd, [R['table'], R['table'], R['banc'], R['pilote']], .9)
    Gy = Bat(C, 95, 60, 0, 3, 2, 1, 14, 14, 11, ext=R['cubeBl'], inte=R['murB'], dalle=R['cubeG'], vides=[(0, 2, 0, 1, 0, 0)])
    Ca = Bat(C, -20, 0, 0, 3, 2, 1, 12, 12, 5.5, ext=R['cubeR'], inte=R['murB'], dalle=R['cubeG'], vides=[(0, 2, 0, 1, 0, 0)]); Ca.meubles = (rnd, [R['table'], R['tableCafe'], R['banc']], 1.2, False)
    l = lambda i, j, k: Lc.porte(i, j, k); g = lambda i, j, dz=0: Gy.porte(i, j, 0, dz=dz)
    gp = [('InflSimpl02', -80, -40), ('DefaultGate', -70, 10, 4), Ca.porte(0, 1, 0), Ca.porte(1, 0, 0), Ca.porte(2, 1, 0), ('DefaultGate', 20, 40, 5), ('InflRond02', 0, 65, 4), l(0, 1, 0), l(0, 0, 0), l(1, 0, 0), l(1, 1, 0), l(2, 1, 0), l(2, 2, 0), l(3, 2, 0), l(3, 1, 0), l(4, 1, 0), l(4, 0, 0), l(5, 0, 0), l(5, 1, 0), l(5, 1, 1), l(4, 1, 1), l(4, 2, 1),
          l(3, 2, 1), l(3, 1, 1), l(2, 1, 1), l(2, 0, 1), l(1, 0, 1), l(1, 1, 1), l(0, 1, 1), l(0, 1, 2), l(1, 1, 2), l(2, 1, 2), l(3, 1, 2), l(4, 1, 2), l(5, 1, 2), g(0, 1, 2), g(1, 0, -3), g(2, 1, 1), g(2, 0, 3), g(1, 1, -2), g(0, 0, 2), ('DefaultGate', 70, 20, 6), ('InflRond02', 30, -40, 12), ('DefaultGate', -105, -45, 4)]
    sp = [('DefaultGate', -70, 10, 4), Ca.porte(0, 1, 0), Ca.porte(2, 0, 0), Ca.porte(2, 1, 0), ('DefaultGate', 25, 30, 6), g(0, 0, -2), g(2, 0, 2), g(2, 1, -2), g(0, 1, 3), ('DefaultGate', 40, 66, 7), ('DefaultGate', -60, 60, 5), ('DefaultGate', -105, -45, 4)]
    def deco(C):
        seme(C, [R['erable'], R['chene'], R['banc']], 30, (-10, 5, 70, 55), rnd); seme(C, [R['voiture'], R['lampe'], R['erable']], 50, (-200, -120, 220, -30), rnd)
    assemble(M('lycee', 'Le lycée', 'High School', 3, 'Récréation', 'Un lycée de quartier', 10.3, .3,
        'La cantine, la cour, puis toutes les salles de classe du rez-de-chaussée et du premier en entrant et sortant par le couloir, le couloir du deuxième à fond, et pour finir des figures dans le gymnase.'),
        C, [Lc, Gy, Ca], gp, (-80, -60), sp, (-80, -60), deco)

if 'cathedrale' in QUI:
    C = Carte(); sol(C, R['pave'], 0, 40, 420, 320); sol(C, R['dalles'], 0, 60, 120, 60, z=.12)
    N = Bat(C, 0, 60, 0, 8, 3, 3, 12, 10, 10, ext=R['beton'], inte=R['beton'], dalle=R['beton'], vides=[(0, 7, 0, 2, 0, 2)])
    Tg = Bat(C, -54, 47, 0, 1, 1, 6, 8, 8, 9, ext=R['beton'], inte=R['beton'], dalle=R['beton']); Td = Bat(C, -54, 73, 0, 1, 1, 6, 8, 8, 9, ext=R['beton'], inte=R['beton'], dalle=R['beton'])
    def nef(C):
        for i in range(1, 8):
            for y in (-5, 5): X, Y = N.monde(i * 12 - 48, y); pilier(C, X, Y, 26, R['cylG'], 2)
        for i in range(1, 7):
            for y in (-11, 11): X, Y = N.monde(i * 12 - 46, y * .9); C.pose(R['banc'], X, Y, 0, base=.2)
        X, Y = N.monde(44, 0); C.boite(R['cubeJ'], X, Y, 4, 8, 2, 0, base=.2)
    n = lambda i, j, z, **kw: N.porte(i, j, 0, dz=z - 5, **kw)
    gp = [('InflSimpl02', -110, 60), ('DefaultGate', -80, 60, 5), n(0, 1, 4), n(0, 0, 5), n(1, 0, 6), n(1, 2, 8), n(2, 2, 6), n(2, 0, 10), n(3, 0, 8), n(3, 2, 12), n(4, 2, 10), n(4, 0, 14),
          n(5, 0, 12), n(5, 2, 16), n(6, 2, 14), n(6, 0, 18), n(7, 0, 16), n(7, 1, 24), n(7, 0, 26), n(5, 0, 26), n(2, 0, 23), n(0, 0, 20, dj=-.2),
          Tg.porte(0, 0, 2), Tg.porte(0, 0, 5), ('DefaultGate', -54, 60, 58), Td.porte(0, 0, 5), Td.porte(0, 0, 1), ('InflRond02', -90, 100, 6), ('DefaultGate', -150, 70, 4)]
    sp = [('DefaultGate', -80, 60, 5), n(0, 1, 5), n(0, 2, 6), n(2, 2, 7), n(2, 0, 9), n(4, 0, 10), n(4, 2, 12), n(6, 2, 13), n(6, 0, 15), n(7, 0, 17), n(7, 1, 22), n(4, 1, 25), n(1, 1, 20), n(0, 1, 20), ('DefaultGate', -95, 72, 22), ('DefaultGate', -140, 70, 6)]
    def deco(C):
        nef(C); seme(C, [R['erable'], R['banc'], R['lampe'], R['kiosque']], 60, (-200, -110, 200, 20), rnd); seme(C, [R['erable'], R['lampe']], 40, (-200, 100, 200, 190), rnd)
    assemble(M('cathedrale', 'La cathédrale', 'Cathedral', 4, 'Lumière du matin', 'Vieille ville', 9.0, .3,
        'Par le grand portail, on slalome entre les colonnes de la nef jusqu’au chœur, on remonte sous les voûtes à 26 m, on revient par le bas-côté, on file dans le clocher nord, on passe de l’un à l’autre au-dessus du parvis, et on redescend par le clocher sud.'),
        C, [N, Tg, Td], gp, (-120, 40), sp, (-120, 40), deco)

if 'hotel' in QUI:
    C = Carte(); sol(C, R['pave'], 0, 40, 400, 340); sol(C, R['eau'], 0, -45, 60, 24, z=.25)
    H = Bat(C, 0, 60, 0, 5, 5, 8, 10, 10, 6, ext=R['cubeB'], inte=R['murB'], dalle=R['cubeG'], vides=[(1, 3, 1, 3, 0, 7)]); H.meubles = (rnd, [R['table'], R['banc'], R['tableCafe'], R['pilote2']], .7)
    h = lambda i, j, k, **kw: H.porte(i, j, k, **kw)
    tour = [(2, 0), (3, 0), (4, 1), (4, 2), (4, 3), (3, 4), (2, 4), (1, 4), (0, 3), (0, 2), (0, 1), (1, 0)]
    gp = [('InflSimpl02', -40, -30), ('DefaultGate', 0, -5, 3), h(2, 0, 0), h(2, 2, 0, dz=1)]
    for k in range(1, 8):
        i, j = tour[(k * 5) % len(tour)]; gp += [h(i, j, k), h(2, 2, k, dz=2.5 if k < 7 else 0)]
    gp += [h(2, 2, 7, dz=8), ('DefaultGate', 60, 110, 52), ('InflRond02', 70, 0, 15), ('DefaultGate', 30, -45, 4), ('DefaultGate', -80, -50, 4)]
    sp = [('DefaultGate', 0, -5, 3), h(2, 0, 0), h(2, 2, 0, dz=1), h(3, 3, 1), h(1, 3, 2), h(1, 1, 3), h(3, 1, 4), h(3, 3, 5), h(2, 4, 5), ('DefaultGate', 0, 120, 25), ('DefaultGate', -70, 60, 10), ('DefaultGate', -80, -50, 4)]
    def deco(C):
        seme(C, [R['palmier'], R['banc'], R['tableCafe'], R['lampe']], 40, (-180, -100, 180, 25), rnd, ok=lambda x, y: not (abs(x) < 32 and abs(y + 45) < 14)); seme(C, [R['voiture'], R['fourgon']], 30, (-180, 130, 180, 190), rnd)
    assemble(M('hotel', 'Le grand hôtel', 'Grand Hotel', 4, 'Nuit étoilée', 'Station balnéaire', 21.8, .05,
        'Un hôtel autour d’un immense atrium de huit étages : on monte en spirale dans le vide central en plongeant à chaque étage dans une chambre différente, puis on sort par la verrière du toit.'),
        C, [H], gp, (-40, -60), sp, (-40, -60), deco)

# index lu par l'app (méta seulement ; les objets se chargent quand on ouvre la carte)
idx = []
for f in sorted(os.listdir(OUT)):
    if f.endswith('.json'):
        d = json.load(open(os.path.join(OUT, f))); idx.append({k: d[k] for k in ('id', 'nom', 'titre', 'niveau', 'ambiance', 'desc', 'lieu', 'heure', 'nuages')} | {'type': d.get('type', 'reel'), 'n': len(d['objets']), 'ko': os.path.getsize(os.path.join(OUT, f)) // 1024})
ordre = ['timessquare', 'empire', 'wtc', 'hudson', 'williamsburg', 'centralpark', 'paquebot', 'hotel', 'tour', 'mall', 'cathedrale', 'chateau', 'arena', 'lycee', 'gare', 'usine', 'entrepot', 'parking', 'bando', 'plateforme']; idx.sort(key=lambda m: ordre.index(m['id']) if m['id'] in ordre else 99)
open(os.path.join(os.path.dirname(OUT), 'js', 'data-reelles.js'), 'w').write("// Strate, par lopamplemousse. Les cartes de lieux réels (méta) ; les objets sont dans unc/<id>.json.\nconst REELLES = " + json.dumps(idx, ensure_ascii=False) + ";\n")
print('index :', [m['id'] for m in idx])
