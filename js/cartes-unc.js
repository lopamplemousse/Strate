// Strate, par lopamplemousse. Tous droits réservés.
// Les 20 cartes de course de Strate pour Uncrashed, et la fabrique de cartes nouvelles.
// Toutes sont posées sur le plateau vide du jeu (sol plat) : sol, décors, portes, puis la ligne de vol est vérifiée.
const CU = (() => {
  const P = Math.PI, { Scene } = UNC;
  /* ---------- outils de décor ---------- */
  // parcourt le tracé (départ, portes, retour) décalé de `off` mètres à gauche (+) ou à droite (−), un point tous les `pas` mètres
  const bord = (S, off, pas, fn, o = {}) => { const T = [[S.depart.x, S.depart.y], ...S.portes.map(p => [p.x, p.y]), [S.depart.x, S.depart.y]]; let reste = o.debut ?? pas / 2, n = 0;
    for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      for (let d = reste; d < L; d += pas) { const x = a[0] + ux * d - uy * off, y = a[1] + uy * d + ux * off; fn(x, y, Math.atan2(uy, ux), n++, i); reste = d + pas - L; }
      if (reste < 0) reste = 0; } };
  const trace = S => [[S.depart.app[0], S.depart.app[1]], [S.depart.x, S.depart.y], ...S.portes.map(p => [p.x, p.y]), [S.depart.x, S.depart.y]];
  // sème des objets au hasard dans une zone, en gardant la ligne de vol libre
  function seme(S, noms, n, z, o = {}) { const r = S.rnd, pos = []; let k = 0, e = 0;
    while (k < n && e++ < n * 10) { let x, y; if (z.r != null) { const a = r() * 2 * P, d = (z.r0 || 0) + Math.sqrt(r()) * (z.r - (z.r0 || 0)); x = z.cx + Math.cos(a) * d; y = z.cy + Math.sin(a) * d; } else { x = z.x0 + r() * (z.x1 - z.x0); y = z.y0 + r() * (z.y1 - z.y0); }
      if (o.ecart && pos.some(p => Math.hypot(p[0] - x, p[1] - y) < o.ecart)) continue; if (o.tube && !S.libre(x, y, o.tube)) continue; if (o.ok && !o.ok(x, y)) continue;
      const nom = Array.isArray(noms) ? noms[Math.floor(r() * noms.length)] : noms, s = o.ech ? o.ech[0] + r() * (o.ech[1] - o.ech[0]) : 1;
      if (S.pose(nom, x, y, o.yaw ?? r() * 2 * P, s, { marge: o.marge ?? 4 })) { pos.push([x, y]); k++; } } return k; }
  // une rangée d'objets entre deux points
  const rang = (S, nom, a, b, pas, o = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]) + (o.yaw || 0);
    for (let d = o.debut ?? pas / 2; d <= L; d += pas) S.pose(o.alterne ? o.alterne[Math.round(d / pas) % o.alterne.length] : nom, a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L, yaw, o.ech || 1, { marge: o.marge ?? 3, struct: o.struct }); };
  // un mur (tuiles de 4 m du jeu) entre deux points
  const mur = (S, nom, a, b, h, o = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) return; S.put(nom, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, UNC.SOL, Math.atan2(b[1] - a[1], b[0] - a[0]) - P / 2, [o.ep || 1, L / 4, h / 4], { struct: o.struct ?? true }); };
  // pile de conteneurs (3 m par étage)
  const pile = (S, x, y, yaw, n, o = {}) => { for (let k = 0; k < n; k++) { const nom = o.noms ? o.noms[((k + Math.floor(x + y)) % o.noms.length + o.noms.length) % o.noms.length] : 'conteneur'; if (!S.pose(nom, x, y, yaw, 1, { z: UNC.SOL + k * 3.02, struct: o.struct, marge: o.marge ?? 4 })) break; } };
  // portique : deux piliers et un linteau, en cubes (struct), ouverture larg × haut, centré en x, y, tourné vers `cap`
  const portique = (S, x, y, cap, larg, haut, cols = ['cubeRouge', 'cubeJaune'], ep = 2) => { const ux = Math.cos(cap + P / 2), uy = Math.sin(cap + P / 2), o = larg / 2 + ep / 2;
    [-1, 1].forEach(s => S.posebloc(cols[0], x + ux * o * s, y + uy * o * s, ep, ep, haut, cap, { struct: true }));
    S.bloc(cols[1] || cols[0], x, y, UNC.SOL + haut + ep / 2, ep, larg + 2 * ep, ep, cap, { struct: true }); };
  // dalle posée sur des piliers : un pont, une terrasse
  const tablier = (S, x, y, lx, ly, z, yaw, o = {}) => { S.bloc(o.dalle || 'cubeGris', x, y, z + .3, lx, ly, .6, yaw, { struct: true });
    const M = UNC.mat(yaw), px = lx / 2 - 1, py = ly / 2 - 1; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => S.posebloc(o.pilier || 'cylGris', x + M[0][0] * px * a + M[1][0] * py * b, y + M[0][1] * px * a + M[1][1] * py * b, 1.2, 1.2, z, 0, { struct: true })); };
  // coin des pilotes près du départ : tentes, tables, pilotes
  const stands = (S, cote = -1) => { const d = S.depart, c = d.cap, ux = Math.cos(c), uy = Math.sin(c), nx = -uy * cote, ny = ux * cote;
    [[-14, 16, 'barnum'], [-6, 16, 'barnum'], [-22, 18, 'tente'], [-10, 22, 'stand']].forEach(([a, b, n]) => S.pose(n, d.x + ux * a + nx * b, d.y + uy * a + ny * b, c, 1, { marge: 2 }));
    [[-12, 13, 'pilote'], [-9, 13, 'pilote2'], [-4, 13, 'pilote3']].forEach(([a, b, n]) => S.pose(n, d.x + ux * a + nx * b, d.y + uy * a + ny * b, c - P / 2 * cote, 1, { marge: 1 }));
    S.pose('pancarte', d.x + ux * 4 + nx * 12, d.y + uy * 4 + ny * 12, c, 2, { marge: 1 }); };
  const sol = (S, nom, cx, cy, l, h) => S.dalle(nom, cx, cy, l, h);
  const lampes = (S, off, pas, nom = 'lampadaire') => [off, -off].forEach(o => bord(S, o, pas, (x, y, yaw) => S.pose(nom, x, y, yaw + (o > 0 ? -P / 2 : P / 2), 1, { marge: 3 })));
  const neons = (S, off, h, noms, pas = 14) => [off, -off].forEach((o, j) => bord(S, o, pas, (x, y, yaw, n) => { const L = pas * .8; S.neon(noms[(n + j) % noms.length], [x - Math.cos(yaw) * L / 2, y - Math.sin(yaw) * L / 2, UNC.SOL + h], [x + Math.cos(yaw) * L / 2, y + Math.sin(yaw) * L / 2, UNC.SOL + h], { marge: 2 }); }));
  const poteauxNeon = (S, off, pas, h, noms) => [off, -off].forEach((o, j) => bord(S, o, pas, (x, y, yaw, n) => S.neon(noms[(n + j) % noms.length], [x, y, UNC.SOL], [x, y, UNC.SOL + h], { marge: 2 })));
  // supports de « grand huit » : un pilier sous chaque cadre flottant
  const supports = (S, nom = 'cylGris', neon) => S.portes.forEach(p => { if (!p.g.c || p.g.inv) return; const bas = p.zc - p.g.h * p.sc / 2 - .4; if (bas < 3) return; if (S.posebloc(nom, p.x, p.y, .9, .9, bas - UNC.SOL, 0, { marge: 1.6 }) && neon) S.neon(neon, [p.x + .8, p.y, UNC.SOL], [p.x + .8, p.y, bas], { marge: 1.6 }); });

  /* les cartes de course sont dans unc/<id>.json (voir data-reelles.js) ; ici restent les outils de décor et la fabrique */
  const L = [];

  /* ---------- les figures : looping, slalom, chicane, posés au milieu d'un tronçon du Grand Prix ---------- */
  // [k, type, côté, hauteur] : k = numéro du tronçon (0 = du départ à la porte 1, 1 = de la porte 1 à la porte 2…)
  function figure(A, B, type, cote = 1, haut = 22) { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], n = [-u[1] * cote, u[0] * cote], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], h = Math.max(4, (A[2] + B[2]) / 2);
    const at = (a, b) => [m[0] + u[0] * a + n[0] * b, m[1] + u[1] * a + n[1] * b];
    if (type === 'loop') return [['DefaultGate', ...at(-4, 0), h, 2.5], ['DefaultGate', ...at(10, 3.5), h + haut, 2.5], ['DefaultGate', ...at(-10, 7.5), h, 2.5]];
    if (type === 'slalom') return [-24, -8, 8, 24].map((a, i) => ['GateModul01', ...at(a, (i % 2 ? -1 : 1) * 6)]);
    if (type === 'chicane') return [['DefaultGate', ...at(-9, 7), 3.2, 2], ['DefaultGate', ...at(9, -7), 3.2, 2]];
    if (type === 'tour') return [['InflRond02', ...at(0, 14), h + 6], ['DefaultGate', ...at(16, 0), h + 14, 2.5]];
    return []; }
  function avecFigures(S, figs) { if (!figs?.length) return; const R = S.courses[0], pts = [[R.depart.x, R.depart.y, R.depart.h], ...R.portes.map(p => [p.x, p.y, p.zc - UNC.SOL])], src = R.portes.map(p => p.src);
    const out = []; src.forEach((g, i) => { figs.filter(f => f[0] === i).forEach(f => out.push(...figure(pts[i], pts[i + 1], f[1], f[2], f[3]))); out.push(g); });
    S.courses.length = 0; S.course([R.depart.x, R.depart.y, R.depart.h], out, R.tours, R.nom); }
  /* le sprint : une boucle courte tracée là où les structures de la carte laissent la place */
  function sprint(S, graine) { const R1 = S.courses[0], types = [...new Set(R1.portes.map(p => p.t))].filter(t => t !== 'Invisible' && t !== 'DefaultOneW');
    const sol_ = types.filter(t => !UNC.GP[t].c), air = types.filter(t => UNC.GP[t].c), hmax = Math.max(...R1.portes.map(p => p.zc)), r = UNC.hasard(graine * 31 + 5);
    for (let e = 0; e < 120; e++) { const N = 7 + Math.floor(r() * 3), R0 = 32 + r() * 42 + e * .5, k = 2 + Math.floor(r() * 2), amp = .1 + r() * .22, ph = r() * 6, sg = r() < .5 ? 1 : -1, Rr = t => R0 * (1 + amp * Math.sin(k * t + ph)), L2 = [];
      for (let i = 1; i <= N; i++) { const t = 2 * P * i / (N + 1), R = Rr(t), x = R * Math.sin(t) * 1.15, y = sg * (Rr(0) - R * Math.cos(t)), enAir = air.length && (!sol_.length || (i % 2 === 0 && i < N));
        L2.push(enAir ? [air[i % air.length], x, y, 3 + r() * Math.min(16, Math.max(3, hmax * .5))] : [i === N && sol_.includes('InflSimpl02') ? 'InflSimpl02' : sol_[i % sol_.length], x, y]); }
      if (S.essai([0, 0], L2)) return L2; }
    return null; }
  /* deux passes : la première pose les structures et trouve la place du sprint ; la seconde habille autour des trois courses */
  function bati(c) { const S1 = Scene(c.o); c.course(S1); avecFigures(S1, c.o.fig); c.deco(S1); const sp = sprint(S1, c.o.graine || 1);
    const S = Scene(c.o); c.course(S); avecFigures(S, c.o.fig); S.inverse(0); if (sp) S.course([0, 0], sp, 5, 'Sprint'); else S.inverse(0, 'Sprint'); S.choix(0); c.deco(S); return S; }
  const CARTES = L;

  /* ---------- la fabrique : des cartes nouvelles, au hasard mais toujours volables ---------- */
  const THEMES = {
    foret: { nom: 'Forêt', heure: 9, sol: 'herbe', chemin: 'terre', semis: [['pin', 'pinHaut', 'sapin', 'aulne'], 700, 6.5, 6], plus: [['buisson', 'rocher'], 120] },
    ville: { nom: 'Ville de nuit', heure: 21.5, sol: 'pave3', chemin: 'asphalte', semis: [['immeubleB', 'immeubleE', 'immeubleG', 'bureauB', 'bureauD', 'tourMoyD'], 60, 48, 16], neons: 1, lampes: 'lampadaireHaut' },
    port: { nom: 'Port', heure: 18.5, sol: 'asphalte', semis: [['conteneur', 'conteneur6', 'citerne'], 300, 14, 7], piles: 1, lampes: 'lampadaireHaut' },
    canyon: { nom: 'Canyon', heure: 12.5, sol: 'sable', chemin: 'gravier', semis: [['falaise'], 90, 22, 18], plus: [['rocher', 'palmier'], 80] },
    ferme: { nom: 'Campagne', heure: 16.5, sol: 'herbe', chemin: 'terre', semis: [['grange', 'silo', 'moulin', 'eolienneVieille', 'tracteur'], 24, 40, 12], plus: [['erable', 'chene', 'buisson'], 160] },
    plage: { nom: 'Bord de mer', heure: 17.8, sol: 'sable', semis: [['palmier'], 90, 10, 8], plus: [['barnum', 'kiosque', 'bateau'], 30] },
    usine: { nom: 'Industrie', heure: 17, sol: 'asphalte', semis: [['cuve', 'silo', 'hangarLong', 'atelier', 'tuyaux', 'conteneur6', 'futs', 'echafaudage'], 160, 12, 7], lampes: 'lampadaire' },
    formes: { nom: 'Formes géantes', heure: 14, sol: 'herbe', chemin: 'dalles', semis: [['cubeRouge', 'cubeBleu', 'cubeJaune', 'cubeVert', 'cylViolet', 'pyramide', 'sphere', 'cone'], 80, 14, 10], ech: [3, 12] },
  };
  function fabrique({ theme = 'foret', portes = 12, niveau = 2, taille = 1, graine = 1 }) {
    const T = THEMES[theme] || THEMES.foret, S = Scene({ heure: T.heure, nuages: .25, graine }), r = S.rnd, N = portes, R0 = 90 * taille;
    const ph = r() * 6, k = 2 + Math.floor(r() * 2), amp = .25 + r() * .2, hmax = [6, 14, 30, 55][niveau - 1] || 14;
    const Rr = t => R0 * (1 + amp * Math.sin(k * t + ph) - amp * Math.sin(ph) * Math.cos(t / 2) ** 2 * 0);
    const pt = t => { const R = Rr(t) * (t === 0 ? 1 : 1); return [R * Math.sin(t) * 1.1, Rr(0) - R * Math.cos(t)]; };
    const sol_ = ['InflSimpl02', 'InflSimpl01', 'InflRound01', 'GateModul01', 'ClassicRound', 'InflDive01'], air = ['DefaultGate', 'InflRond02', 'DefaultOneW'];
    const L2 = []; for (let i = 1; i <= N; i++) { const t = 2 * P * i / (N + 1), [x, y] = pt(t); const haut = niveau > 1 && r() < .2 + niveau * .12 && i > 1 && i < N;
      if (haut) { const h = 4 + r() * hmax; L2.push([air[Math.floor(r() * air.length)], x, y, h]); } else L2.push([i === N ? 'InflSimpl02' : sol_[Math.floor(r() * (niveau > 1 ? sol_.length : 3))], x, y]); }
    // le départ regarde vers +x : la dernière porte arrive par l'arrière, la première est devant
    S.course([0, 0], L2); S.inverse(0); const sp = sprint(S, graine); if (sp) S.course([0, 0], sp, 5, 'Sprint'); else S.inverse(0, 'Sprint'); S.choix(0);
    S.dalle(T.sol, 0, R0, R0 * 3.4, R0 * 3.4); if (T.chemin) S.chemin(T.chemin, trace(S), 8);
    const z = { x0: -R0 * 1.6, y0: -R0 * .7, x1: R0 * 1.6, y1: R0 * 2.7 };
    if (T.piles) { for (let i = 0; i < T.semis[1] / 2; i++) { const x = z.x0 + r() * (z.x1 - z.x0), y = z.y0 + r() * (z.y1 - z.y0); if (S.libre(x, y, 9)) pile(S, x, y, Math.floor(r() * 2) * P / 2, 1 + Math.floor(r() * 4), { noms: T.semis[0] }); } }
    else seme(S, T.semis[0], T.semis[1], z, { ecart: T.semis[2], tube: T.semis[3], ech: T.ech });
    if (T.plus) seme(S, T.plus[0], T.plus[1], z, { tube: 6, ecart: 6 });
    if (T.neons) neons(S, 9, 3, ['neonBleu', 'neonRose', 'neonBlanc'], 12);
    if (T.lampes) lampes(S, 11, 30, T.lampes);
    supports(S, theme === 'ville' ? 'cylNoir' : 'cylGris', T.neons ? 'neonRose' : null); stands(S);
    return S;
  }
  return { CARTES, THEMES, bati, fabrique, trace };
})();
