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

  /* ---------- les 20 cartes ---------- */
  // chaque carte : course(S) pose le départ et les portes ; deco(S) habille autour (les décors gênants sont écartés tout seuls)
  const L = [];
  const carte = (id, nom, titre, niveau, ambiance, desc, o, course, deco) => L.push({ id, nom, titre, niveau, ambiance, desc, o, course, deco });

  carte('neon', 'Néon nocturne', 'Neon Nocturne', 3, 'Nuit en ville', 'Une course de nuit dans les rues d’un centre-ville, entre les écrans et les lignes de néon. Montée entre deux tours puis grand plongeon vers la rue.', { heure: 21.6, nuages: .1, graine: 11, fig: [[1, 'loop', 1, 20]] },
    S => S.course([0, 0], [['DefaultGate', 60, 0, 6], ['InflRond02', 130, 12, 8], ['DefaultGate', 180, 62, 10], ['DefaultGate', 186, 140, 14], ['InflRond02', 150, 200, 26], ['DefaultGate', 92, 215, 52], ['DefaultOneW', 40, 214, 46], ['InflRond02', -18, 188, 20], ['DefaultGate', -60, 140, 8], ['DefaultGate', -72, 70, 6], ['InflRond02', -62, 16, 5], ['DefaultGate', -38, 2, 4]]),
    S => { sol(S, 'pave3', 60, 100, 520, 460); S.chemin('asphalte', trace(S), 22);
      S.pose('tourMoy', 96, 250, 0, 1, { marge: 3 }); S.pose('tourMoy', 96, 178, P, 1, { marge: 3 });
      for (let x = -200; x <= 300; x += 58) for (let y = -110; y <= 330; y += 56) S.pose(['immeubleB', 'immeubleE', 'immeubleG', 'bureauB', 'bureauD', 'bureauC', 'tourMoyD'][Math.floor(S.rnd() * 7)], x + S.rnd() * 10, y + S.rnd() * 10, Math.floor(S.rnd() * 4) * P / 2, 1, { marge: 6 });
      neons(S, 10, 3.2, ['neonBleu', 'neonRose', 'neonBlanc'], 12); lampes(S, 12, 26, 'lampadaireHaut');
      bord(S, 15, 40, (x, y, yaw) => S.pose('ecranHaut', x, y, yaw + P, 1, { marge: 3 })); bord(S, -15, 52, (x, y, yaw) => S.pose('ecranHaut', x, y, yaw, 1, { marge: 3 }));
      seme(S, ['voiture', 'utilitaire', 'fourgon'], 30, { x0: -150, y0: -80, x1: 260, y1: 300 }, { tube: 9 }); stands(S); });

  carte('port', 'Port des conteneurs', 'Container Port', 2, 'Coucher de soleil', 'Des allées de conteneurs empilés, un tunnel de conteneurs à traverser au ras du sol et les grandes grues du port au loin.', { heure: 18.6, nuages: .35, graine: 22, fig: [[0, 'chicane'], [9, 'slalom']] },
    S => S.course([0, 0], [['InflSimpl02', 50, 0], ['GateModul01', 110, -20], ['Invisible', 175, -20, 3], ['DefaultGate', 245, -20, 6], ['InflRound01', 285, 30], ['DefaultGate', 255, 100, 22], ['InflRond02', 175, 128, 12], ['DefaultGate', 105, 100, 8], ['InflDive01', 42, 72], ['GateModul01', -28, 58], ['InflSimpl01', -70, 22], ['DefaultGate', -38, 0, 4]]),
    S => { sol(S, 'asphalte', 90, 60, 560, 440); sol(S, 'eau', 90, 330, 620, 120);
      for (let x = 147; x <= 204; x += 2.62) S.pose('conteneur', x, -20, 0, 1, { z: UNC.SOL + 6.04, struct: true }); // toit du tunnel
      [-26.3, -13.7].forEach(y => { for (let x = 150; x <= 202; x += 12.3) { pile(S, x, y, -P / 2, 2, { struct: true, noms: ['conteneur', 'conteneur6'] }); } });
      for (let x = -160; x <= 360; x += 15) for (let y = -150; y <= 250; y += 32) if (S.rnd() < .78) pile(S, x, y, -P / 2 + (S.rnd() < .2 ? P / 2 : 0), 1 + Math.floor(S.rnd() * 4), { noms: ['conteneur', 'conteneur6', 'citerne'], marge: 5 });
      S.pose('grueRouge', 330, 170, 0, 1, { marge: 8 }); S.pose('grueJaune', -150, 190, 0, 1, { marge: 8 }); S.pose('grueRouge', 120, 300, P / 2, 1, { marge: 8 });
      seme(S, 'bateau', 10, { x0: -150, y0: 300, x1: 330, y1: 370 }, { ech: [1, 2.5] }); seme(S, ['chariot', 'caisse', 'futs'], 40, { x0: -150, y0: -150, x1: 350, y1: 260 }, { tube: 7 });
      lampes(S, 14, 45, 'lampadaireHaut'); stands(S); });

  carte('foret', 'Forêt de pins', 'Pine Forest', 2, 'Matin brumeux', 'Un chemin de terre qui serpente dans une forêt dense. Les arbres frôlent la ligne : il faut rester précis du début à la fin.', { heure: 8.4, nuages: .55, graine: 33, fig: [[6, 'slalom']] },
    S => S.course([0, 0], [['InflSimpl02', 50, 0], ['InflSimpl01', 100, 30], ['InflRound01', 140, 82], ['GateModul01', 128, 142], ['InflSimpl01', 80, 172], ['InflDive01', 20, 150], ['InflSimpl02', -32, 190], ['InflRound01', -92, 160], ['GateModul01', -122, 100], ['InflSimpl01', -108, 42], ['InflSimpl02', -44, 2]]),
    S => { sol(S, 'herbe', 10, 90, 460, 400); S.chemin('terre', trace(S), 9);
      seme(S, ['pin', 'pinHaut', 'sapin', 'sapin', 'aulne'], 900, { x0: -210, y0: -90, x1: 230, y1: 280 }, { ecart: 6.5, tube: 6, marge: 2.4 });
      seme(S, ['buisson', 'buisson2', 'rocher'], 160, { x0: -200, y0: -80, x1: 220, y1: 270 }, { tube: 4.5, ech: [.8, 1.6], marge: 1.5 }); stands(S); });

  carte('canyon', 'Canyon ocre', 'Ochre Canyon', 3, 'Plein soleil', 'Un canyon de falaises qui ondule, au ras du sable, avec une oasis au milieu. Les murs de roche ne pardonnent pas.', { heure: 12.6, nuages: .05, graine: 44, fig: [[0, 'chicane'], [6, 'loop', -1, 18]] },
    S => S.course([0, 0], [['ClassicRound', 60, 0], ['InflSimpl02', 122, 26], ['GateModul01', 162, 82], ['DefaultGate', 150, 150, 6], ['InflRound01', 98, 200], ['DefaultGate', 30, 212, 10], ['InflDive02', -40, 182], ['ClassicRound', -82, 122], ['GateModul01', -92, 60], ['InflSimpl02', -44, 2]]),
    S => { sol(S, 'sable', 30, 100, 440, 400); S.chemin('gravier', trace(S), 7);
      [27, -27, 50, -50].forEach((o, j) => bord(S, o, 20 + j * 4, (x, y) => S.pose('falaise', x, y, S.rnd() * 2 * P, 1 + S.rnd() * .9, { marge: 5 })));
      sol(S, 'eau', 40, 105, 36, 26); seme(S, 'palmier', 14, { cx: 40, cy: 105, r: 34, r0: 20 }, { ech: [.8, 1.2], tube: 6 });
      seme(S, ['rocher', 'rocher', 'buisson2'], 120, { x0: -180, y0: -90, x1: 240, y1: 290 }, { ech: [1, 3], tube: 5 }); stands(S); });

  carte('ferme', 'Les moulins', 'Windmill Farm', 1, 'Fin d’après-midi', 'Des champs, des granges, des silos et des moulins. Un circuit large et fluide, idéal pour se mettre en jambes.', { heure: 16.4, nuages: .3, graine: 55, fig: [[1, 'loop', -1, 22], [7, 'slalom']] },
    S => S.course([0, 0], [['InflSimpl02', 60, 0], ['InflRound01', 130, -30], ['GateModul01', 190, 10], ['InflElev01', 212, 80], ['DefaultGate', 160, 140, 12], ['InflSimpl01', 90, 152], ['InflDive01', 30, 122], ['InflRound01', -30, 142], ['GateModul01', -90, 90], ['InflSimpl01', -80, 30], ['InflSimpl02', -40, 0]]),
    S => { sol(S, 'herbe', 60, 60, 520, 460); for (let i = 0; i < 9; i++) sol(S, i % 2 ? 'terre' : 'gravier', -150 + i * 50, 250, 44, 90); S.chemin('terre', trace(S), 6);
      [['grange', 60, 70, 0], ['grange2', 260, 170, P / 2], ['silo', 95, 70, 0], ['siloPetit', 104, 62, 0], ['silo', 240, -40, 0], ['moulin', -20, 70, 0], ['moulin', 140, 60, 0], ['eolienneVieille', 260, 60, 0], ['moulin', -150, 150, 0], ['eolienneVieille', 30, -60, 0], ['grange', -150, 30, P / 3]].forEach(([n, x, y, a]) => S.pose(n, x, y, a, 1, { marge: 5 }));
      seme(S, ['tracteur', 'fourgon'], 6, { x0: -120, y0: -60, x1: 250, y1: 200 }, { tube: 8 });
      [[-200, -80, 300, -80], [-200, 300, 300, 300], [-200, -80, -200, 300]].forEach(([a, b, c, d]) => rang(S, 'erable', [a, b], [c, d], 9, { marge: 3 }));
      seme(S, ['buisson', 'buisson2', 'chene'], 70, { x0: -180, y0: -70, x1: 280, y1: 290 }, { tube: 6, ecart: 8 }); stands(S); });

  carte('stade', 'Stade lumière', 'Light Stadium', 2, 'Nuit sous les projecteurs', 'Un huit dans un stade éclairé : tribunes pleines d’écrans, murs de pneus, et un anneau perché au-dessus du croisement.', { heure: 20.8, nuages: .1, graine: 66, fig: [[2, 'loop', 1, 18]] },
    S => S.course([0, 0], [['InflSimpl02', 45, 0], ['InflRound01', 95, 30], ['DefaultGate', 140, 5, 8], ['InflSimpl01', 100, -32], ['InflRond02', 62, -2, 18], ['DefaultGate', 15, 32, 8], ['InflSimpl01', -40, 32], ['InflRound01', -78, 0], ['GateModul01', -42, -18]]),
    S => { sol(S, 'herbe', 30, 0, 260, 150); sol(S, 'asphalte', 30, 0, 330, 210);
      for (let a = 0; a < 2 * P; a += P / 9) { const x = 30 + 150 * Math.cos(a), y = 92 * Math.sin(a); S.pose('tribune', x, y, a + P / 2, 1, { marge: 6 }); }
      for (let a = 0; a < 2 * P; a += P / 30) { const x = 30 + 128 * Math.cos(a), y = 74 * Math.sin(a); S.pose('grillage', x, y, a + P / 2 + .05, 1, { marge: 3 }); }
      [2.6, -2.6].forEach(o => bord(S, 6 * Math.sign(o), 8, (x, y, yaw) => S.pose('pneus', x, y, yaw, 1, { marge: 2 })));
      [[30, 80, 0], [30, -80, P], [-112, 0, -P / 2], [172, 0, P / 2]].forEach(([x, y, a]) => S.pose('ecranHaut', x, y, a, 2, { marge: 5 }));
      for (let a = P / 4; a < 2 * P; a += P / 2) S.pose('lampadaireHaut', 30 + 140 * Math.cos(a), 84 * Math.sin(a), a + P, 2, { marge: 5 });
      neons(S, 7, 1.2, ['neonOrange', 'neonBlanc'], 10); stands(S, 1); });

  carte('tours', 'Gratte-ciel', 'Skyscraper Spiral', 4, 'Après-midi clair', 'Une spirale qui grimpe à 170 m autour d’une tour géante, puis un plongeon interminable entre les buildings jusqu’au sol.', { heure: 15.2, nuages: .2, graine: 77, fig: [[0, 'chicane']] },
    S => { const sp = [-90, -30, 30, 90, 150, 210].map((d, i) => ['DefaultGate', 150 + 82 * Math.cos(d * P / 180), 150 + 82 * Math.sin(d * P / 180), 22 + i * 30]);
      S.course([0, 0], [['DefaultGate', 50, 0, 8], ...sp, ['InflRond02', 12, 82, 92], ['InflRond02', -52, 50, 30], ['InflDive02', -46, 2]]); },
    S => { sol(S, 'pave', 100, 120, 600, 560); S.chemin('asphalte', [[-40, 0], [60, 0], [150, 70]], 20);
      S.pose('gratteCielH', 150, 150, 0, 1, { struct: true });
      [['gratteCielB', 340, 120], ['gratteCielD', 150, -100], ['gratteCielE', -150, 230], ['gratteCielB', 330, -90], ['tourMoy', -110, -70], ['tourMoy', 40, 330], ['gratteCielD', 300, 330], ['tourMoyD', -150, 80], ['immeubleG', 250, 260], ['immeubleC', -20, -110]].forEach(([n, x, y]) => S.pose(n, x, y, 0, 1, { marge: 8 }));
      seme(S, ['immeubleB', 'immeubleE', 'bureauB', 'bureauD'], 40, { x0: -220, y0: -170, x1: 420, y1: 400 }, { ecart: 50, tube: 30, yaw: 0 }); seme(S, ['erable', 'voiture'], 40, { x0: -80, y0: -40, x1: 120, y1: 60 }, { tube: 6 }); stands(S); });

  carte('riviere', 'La rivière aux ponts', 'River Bridges', 2, 'Fin de matinée', 'Au ras de l’eau sur une rivière qui serpente, sous une série de ponts, puis un retour rapide par les hauteurs.', { heure: 11.3, nuages: .4, graine: 88, fig: [[7, 'loop', 1, 24]] },
    S => { const yR = x => 40 * Math.sin(x / 60); const ri = [60, 120, 180, 240, 300].map((x, i) => [i % 2 ? 'InflRond02' : 'DefaultGate', x, yR(x), 3, i % 2 ? 1 : 2]);
      S.course([0, 0], [...ri, ['InflRound01', 350, -40], ['DefaultGate', 300, -120, 12], ['DefaultGate', 200, -150, 16], ['InflRond02', 100, -130, 12], ['DefaultGate', 20, -100, 8], ['InflSimpl01', -50, -50], ['InflSimpl02', -40, 0]]); S.yR = yR; },
    S => { sol(S, 'herbe', 150, -20, 620, 420); for (let x = -20; x < 380; x += 10) S.dalle('eau', x, S.yR(x), 12, 30, Math.atan(40 / 60 * Math.cos(x / 60)));
      [90, 150, 210, 270].forEach(x => tablier(S, x, S.yR(x), 7, 44, 8, Math.atan(40 / 60 * Math.cos(x / 60)), { dalle: 'cubeGris' }));
      for (let x = -10; x < 380; x += 14) [24, -24].forEach(o => S.pose(['aulne', 'chene', 'erable'][Math.floor(S.rnd() * 3)], x, S.yR(x) + o + S.rnd() * 6, S.rnd() * 6, 1, { marge: 4 }));
      seme(S, 'bateau', 6, { x0: 20, y0: -30, x1: 360, y1: 30 }, { tube: 4 }); seme(S, ['maison', 'maison2', 'maison3', 'cafe'], 22, { x0: -100, y0: -260, x1: 400, y1: -60 }, { tube: 14, ecart: 26 });
      seme(S, ['chene', 'erable', 'buisson'], 150, { x0: -120, y0: -250, x1: 420, y1: 200 }, { tube: 7, ecart: 7 }); stands(S); });

  carte('fete', 'Fête foraine', 'Funfair', 2, 'Crépuscule', 'Entre les tentes, les stands et les montgolfières d’une fête foraine. Un passage en hauteur autour du grand ballon.', { heure: 19.4, nuages: .25, graine: 99, fig: [[0, 'slalom']] },
    S => S.course([0, 0], [['InflSimpl02', 45, 0], ['InflSimpl01', 90, 26], ['GateModul01', 120, 72], ['InflRound01', 90, 118], ['InflRond02', 40, 140, 16], ['DefaultGate', 0, 96, 24], ['InflRond02', -40, 130, 14], ['InflDive01', -90, 100], ['InflSimpl01', -90, 40], ['GateModul01', -44, 6]]),
    S => { sol(S, 'gravier', 10, 60, 340, 280); S.chemin('dalles', trace(S), 8); S.pose('montgolfiere', 30, 75, 0, 1, { struct: true });
      for (let x = -150; x <= 170; x += 16) for (let y = -50; y <= 200; y += 18) S.pose(['barnum', 'stand', 'tente', 'stand', 'barnum'][Math.floor(S.rnd() * 5)], x + S.rnd() * 4, y + S.rnd() * 4, Math.floor(S.rnd() * 4) * P / 2, 1, { marge: 4 });
      [[-120, 190, 40], [150, 200, 55], [180, -40, 35], [-160, -40, 60]].forEach(([x, y, z]) => S.pose('montgolfiere', x, y, 0, 1, { z, marge: 8 }));
      neons(S, 6, 2.6, ['neonRose', 'neonOrange', 'neonBleu'], 9); poteauxNeon(S, 7.5, 18, 4, ['neonBlanc', 'neonRose']); stands(S); });

  carte('ballons', 'Course des montgolfières', 'Balloon Sky Race', 3, 'Lever du soleil', 'Une course dans le ciel, entre des montgolfières suspendues de 30 à 110 m. Grandes montées, grandes descentes, et du vide partout.', { heure: 6.9, nuages: .3, graine: 111, fig: [[1, 'loop', 1, 26], [7, 'loop', -1, 24]] },
    S => S.course([0, 0], [['DefaultGate', 55, 0, 12], ['InflRond02', 120, 30, 34, 1.4], ['DefaultGate', 170, 100, 60], ['InflRond02', 140, 190, 92, 1.4], ['DefaultGate', 60, 230, 110], ['InflRond02', -20, 190, 80, 1.4], ['DefaultGate', -60, 120, 50], ['InflRond02', -80, 50, 22, 1.4], ['DefaultGate', -42, 4, 6]]),
    S => { sol(S, 'herbe', 40, 100, 520, 480); [[110, 70, 40], [195, 155, 70], [95, 220, 100], [20, 230, 85], [-60, 175, 60], [-30, 90, 30], [200, 40, 25], [-110, 110, 95], [60, 120, 55], [150, 260, 30]].forEach(([x, y, z]) => S.pose('montgolfiere', x, y, S.rnd() * 6, 1, { z, marge: 7 }));
      supports(S, 'cyl'); seme(S, ['chene', 'aulne', 'erable', 'buisson'], 260, { x0: -200, y0: -120, x1: 280, y1: 330 }, { ecart: 9, tube: 6 }); seme(S, ['maison', 'grange'], 8, { x0: -200, y0: -120, x1: 280, y1: 330 }, { tube: 12, ecart: 40 }); stands(S); });

  carte('usine', 'L’usine', 'The Factory', 3, 'Fin de journée', 'Une zone industrielle : passage sous un pont de tuyaux, slalom entre les cuves, montée au-dessus du derrick puis plongeon.', { heure: 17.3, nuages: .45, graine: 122, fig: [[7, 'loop', 1, 20]] },
    S => S.course([0, 0], [['GateModul01', 50, 0], ['DefaultGate', 110, 0, 3.5, 2], ['InflSimpl01', 160, 40], ['GateModul01', 150, 100], ['InflSimpl02', 100, 130], ['DefaultGate', 40, 160, 46], ['InflDive02', -20, 120], ['InflSimpl01', -70, 70], ['GateModul01', -40, 2]]),
    S => { sol(S, 'asphalte', 40, 60, 400, 360); sol(S, 'gravier', 40, 240, 400, 60);
      // pont de tuyaux au-dessus de la porte 2 : deux piliers et trois tuyaux couchés en travers
      [-9, 9].forEach(o => S.posebloc('cylGris', 110, o, 1.6, 1.6, 9, 0, { struct: true })); [7.2, 8.2, 9.2].forEach((z, i) => S.put(['cylRouge', 'cylJaune', 'cylGris'][i], 110, 0, UNC.SOL + z, P / 2, [.9, .9, 20], { pitch: P / 2, struct: true }));
      S.pose('derrick', 40, 165, 0, 1, { z: UNC.SOL, struct: true, marge: 0 }) || S.pose('derrick', 40, 190, 0, 1, { marge: 6 });
      [[200, 80], [205, 130], [120, 60], [70, 60], [-60, 150], [-110, 120]].forEach(([x, y]) => S.pose('cuve', x, y, 0, 1, { marge: 4 }));
      [['hangarLong', 60, -60, 0], ['atelier', 150, -50, 0], ['hangarLong', -80, -40, P / 2], ['silo', 220, 20, 0], ['silo', 230, 0, 0], ['atelier', -140, 40, 0]].forEach(([n, x, y, a]) => S.pose(n, x, y, a, 1, { marge: 5 }));
      seme(S, ['tuyaux', 'tuyaux2', 'futs', 'caisses', 'chariot', 'conteneur6', 'echafaudage'], 120, { x0: -150, y0: -110, x1: 240, y1: 260 }, { tube: 6 });
      lampes(S, 11, 34, 'lampadaire'); stands(S); });

  carte('falaises', 'Éoliennes des falaises', 'Cliff Wind Farm', 3, 'Vent et nuages', 'Un parc d’éoliennes en bord de mer, posé sur des falaises. Passages au ras des vagues, puis remontée entre les pales.', { heure: 13.4, nuages: .75, graine: 133, fig: [[2, 'loop', -1, 24]] },
    S => S.course([0, 0], [['InflSimpl02', 55, 0], ['DefaultGate', 115, 30, 18], ['InflRond02', 170, 85, 30], ['DefaultGate', 160, 165, 12], ['Invisible', 95, 200, 3], ['InflRond02', 25, 205, 3], ['DefaultGate', -45, 170, 14], ['InflRound01', -80, 95], ['InflSimpl01', -70, 35], ['InflSimpl02', -40, 2]]),
    S => { sol(S, 'herbe', 40, 40, 520, 300); sol(S, 'eau', 40, 280, 700, 200); sol(S, 'sable', 40, 175, 520, 24);
      for (let x = -220; x <= 300; x += 26) S.pose('falaise', x, 158 + S.rnd() * 8, S.rnd() * 6, 1.4, { marge: 4 });
      [[90, 100], [20, 120], [-40, 60], [220, 140], [230, 20], [120, -40], [-140, 130], [-150, 0], [40, -70]].forEach(([x, y]) => S.pose(S.rnd() < .7 ? 'eolienne' : 'eolienneVieille', x, y, S.rnd() * 6, 1, { marge: 6 }));
      seme(S, 'bateau', 8, { x0: -200, y0: 220, x1: 300, y1: 360 }, { ech: [1.5, 3] }); seme(S, ['buisson', 'rocher', 'buisson2'], 160, { x0: -220, y0: -100, x1: 300, y1: 150 }, { tube: 5 }); stands(S); });

  carte('spirale', 'La spirale', 'The Spiral', 4, 'Après-midi', 'Une tour rayée de 100 m et deux tours complets de spirale qui grimpent autour d’elle, puis la redescente en piqué.', { heure: 16, nuages: .15, graine: 144, fig: [[16, 'loop', 1, 22]] },
    S => { const sp = []; for (let i = 0; i < 12; i++) { const a = -P / 2 + i * P / 3; sp.push([i % 3 === 2 ? 'InflRond02' : 'DefaultGate', 160 + 32 * Math.cos(a), 60 + 32 * Math.sin(a), 8 + i * 7.5, i % 3 === 2 ? 1.2 : 2.5]); }
      S.course([0, 0], [['InflSimpl02', 50, 0], ['DefaultGate', 105, 15, 6], ...sp, ['InflRond02', 90, 110, 70, 1.3], ['DefaultGate', 20, 90, 30], ['InflDive01', -45, 50], ['InflSimpl02', -40, 2]]); },
    S => { sol(S, 'herbe', 60, 50, 420, 320); sol(S, 'dalles', 160, 60, 40, 40); for (let k = 0; k < 10; k++) S.bloc(['cylViolet', 'cyl'][k % 2], 160, 60, UNC.SOL + 5 + k * 10, 14, 14, 10, 0, { struct: true });
      for (let k = 1; k < 10; k++) for (let a = 0; a < 2 * P; a += P / 6) S.neon(k % 2 ? 'neonRose' : 'neonBleu', [160 + 7.6 * Math.cos(a), 60 + 7.6 * Math.sin(a), UNC.SOL + k * 10], [160 + 7.6 * Math.cos(a + P / 6), 60 + 7.6 * Math.sin(a + P / 6), UNC.SOL + k * 10], { struct: true });
      supports(S, 'cylGris'); seme(S, ['erable', 'buisson', 'buisson2', 'chene'], 200, { x0: -150, y0: -110, x1: 270, y1: 210 }, { ecart: 8, tube: 6 }); stands(S); });

  carte('labyrinthe', 'Le labyrinthe', 'Concrete Maze', 4, 'Matin', 'Des couloirs de béton à angle droit, à hauteur d’homme. Aucun répit : virage, virage, virage. Pour les pilotes précis.', { heure: 10.2, nuages: .2, graine: 155, fig: [] },
    S => { const g = [[50, 0], [80, 0], [80, 40], [120, 40], [120, 0], [160, 0], [160, 80], [110, 80], [110, 120], [40, 120], [40, 70], [-20, 70], [-20, 120], [-80, 120], [-80, 30], [-40, 30], [-40, 0]];
      S.course([0, 0], g.map(([x, y], i) => [i % 4 === 3 ? 'GateModul01' : i % 2 ? 'DefaultGate' : 'InflSimpl01', x, y, i % 2 && i % 4 !== 3 ? 3 : undefined, i % 2 && i % 4 !== 3 ? 2 : undefined])); },
    S => { sol(S, 'gravier', 40, 60, 360, 260); const T = trace(S).slice(1);
      for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1], Lg = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / Lg, uy = (b[1] - a[1]) / Lg; if (Lg < 20) continue;
        [7, -7].forEach(o => mur(S, i % 2 ? 'murBeton' : 'mur', [a[0] + ux * 8 - uy * o, a[1] + uy * 8 + ux * o], [b[0] - ux * 8 - uy * o, b[1] - uy * 8 + ux * o], 8)); }
      for (let k = 0; k < 90; k++) { const x = -110 + S.rnd() * 300, y = -40 + S.rnd() * 200, a = S.rnd() < .5 ? 0 : P / 2, l = 10 + S.rnd() * 20; if (S.libre(x, y, 14)) S.put('murBeton', x, y, UNC.SOL, a, [1, l / 4, 2], { marge: 4 }); }
      seme(S, ['plot', 'barriereRoute', 'futs'], 60, { x0: -110, y0: -40, x1: 190, y1: 160 }, { tube: 4 }); stands(S); });

  carte('plage', 'La plage', 'Palm Beach', 1, 'Soleil couchant', 'Au ras de l’eau entre les bateaux, sous la jetée, puis le long d’une plage de palmiers et de cabanes.', { heure: 17.7, nuages: .2, graine: 166, fig: [[1, 'slalom']] },
    S => S.course([0, 0], [['InflSimpl02', 50, 0], ['InflRond02', 100, 40, 2.8], ['DefaultGate', 150, 84, 3, 2], ['InflRond02', 210, 140, 4], ['DefaultGate', 100, 200, 2.8, 2], ['InflRond02', 30, 185, 6], ['DefaultGate', -30, 150, 2.8, 2], ['InflRound01', -70, 70], ['InflSimpl01', -60, 25], ['InflSimpl02', -40, 0]]),
    S => { sol(S, 'sable', 50, 10, 460, 120); sol(S, 'eau', 50, 190, 520, 240); sol(S, 'herbe', 50, -100, 460, 100);
      for (let k = 0; k < 6; k++) S.dalle('bois', 150, 30 + k * 12 + 6, 6, 12, 0, 6); for (let k = 0; k <= 6; k++) [-2.4, 2.4].forEach(o => S.posebloc('cylGris', 150 + o, 30 + k * 12, .6, .6, 5.9, 0, { struct: true }));
      seme(S, 'palmier', 60, { x0: -150, y0: -50, x1: 250, y1: 50 }, { tube: 7, ecart: 10, ech: [.8, 1.3] }); seme(S, 'bateau', 14, { x0: -120, y0: 90, x1: 260, y1: 300 }, { tube: 5, ech: [1, 2] });
      seme(S, ['barnum', 'kiosque', 'cafe', 'stand'], 18, { x0: -150, y0: -70, x1: 260, y1: -10 }, { tube: 9, ecart: 14 }); seme(S, ['voiture', 'utilitaire'], 12, { x0: -150, y0: -140, x1: 260, y1: -80 }, { tube: 6 }); stands(S); });

  carte('chantier', 'Le chantier', 'Skeleton Tower', 4, 'Midi', 'Une tour en construction de six étages : on traverse le rez-de-chaussée, on grimpe, on retraverse au quatrième, puis plongeon entre les grues.', { heure: 12.2, nuages: .35, graine: 177, fig: [[10, 'chicane']] },
    S => S.course([0, 0], [['GateModul01', 50, 0], ['DefaultGate', 105, -6, 3], ['Invisible', 150, -6, 3, 1.5], ['DefaultGate', 200, -6, 4], ['InflRond02', 225, 40, 14], ['DefaultGate', 200, 6, 21], ['Invisible', 150, 6, 21, 1.5], ['DefaultGate', 100, 6, 21], ['InflRond02', 60, 50, 12], ['InflDive01', -10, 60], ['InflSimpl01', -70, 30], ['GateModul01', -40, 2]]),
    S => { sol(S, 'gravier', 80, 20, 420, 300); sol(S, 'dalleBeton', 150, 0, 34, 34);
      for (let e = 1; e <= 6; e++) S.bloc('cubeGris', 150, 0, UNC.SOL + e * 6 - .2, 32, 32, .4, 0, { struct: true });
      [-15, 0, 15].forEach(x => [-15, 0, 15].forEach(y => S.posebloc('cylGris', 150 + x, y, .9, .9, 36, 0, { struct: true })));
      [['grueTour', 230, -50], ['grueJaune', 60, -110], ['grueTour', 90, 90]].forEach(([n, x, y]) => S.pose(n, x, y, S.rnd() * 6, n === 'grueTour' ? 2.5 : 1, { marge: 6 }));
      seme(S, ['echafaudage', 'conteneur6', 'chariot', 'tuyaux', 'plot', 'barriereRoute', 'caisses', 'tuyaux2'], 140, { x0: -120, y0: -120, x1: 280, y1: 160 }, { tube: 6 }); stands(S); });

  carte('geometrie', 'Géométrie', 'Giant Shapes', 2, 'Grand jour', 'Un monde de formes géantes et colorées : pyramides, sphères, cônes, et de grands portiques de couleur à traverser.', { heure: 14, nuages: 0, graine: 188, fig: [[5, 'loop', 1, 24]] },
    S => S.course([0, 0], [['Invisible', 60, 0, 4, 2], ['Invisible', 120, 50, 6, 2], ['InflRond02', 140, 120, 14, 1.5], ['Invisible', 90, 180, 8, 2], ['DefaultGate', 20, 200, 22], ['Invisible', -50, 160, 6, 2], ['InflRond02', -90, 90, 10, 1.5], ['Invisible', -60, 30, 4, 2], ['DefaultGate', -38, 2, 4]]),
    S => { sol(S, 'herbe', 30, 100, 460, 400); S.chemin('dalles', trace(S), 10);
      const cols = [['cubeRouge', 'cubeJaune'], ['cubeBleu', 'cubeVert'], ['cubeViolet', 'cubeJaune'], ['cubeVert', 'cubeRouge'], ['cubeJaune', 'cubeBleu'], ['cubeRouge', 'cubeViolet']]; let k = 0;
      S.portes.forEach(p => { if (p.t === 'Invisible') portique(S, p.x, p.y, p.cap, 11, p.zc + 3.5 - UNC.SOL, cols[k++ % cols.length], 2.4); });
      [['pyramide', 60, 110, 34], ['sphere', -10, 100, 26], ['cone', 200, 200, 30], ['pyramide', -140, 220, 40], ['sphere', 200, 40, 18], ['cone', -120, -40, 24], ['pyramide', 210, -60, 28], ['sphere', 40, 280, 30], ['cone', -60, 260, 20]].forEach(([n, x, y, t], i) => S.put(n, x, y, UNC.SOL + t / 2, i, t, { col: ['#e0412f', '#2f6fe0', '#f2c230', '#3fae4a', '#8b4fd8'][i % 5], marge: 6 }));
      seme(S, ['cubeRouge', 'cubeBleu', 'cubeJaune', 'cubeVert', 'cubeViolet', 'cylRouge', 'cylBleu', 'cylJaune'], 70, { x0: -180, y0: -90, x1: 240, y1: 300 }, { tube: 9, ech: [3, 9], ecart: 12 }); stands(S); });

  carte('grandhuit', 'Le grand huit', 'Roller Coaster', 3, 'Nuit de fête', 'Des cadres perchés sur des pylônes comme les rails d’un grand huit : on grimpe à 40 m, on plonge, on remonte. De nuit, autour d’un lac.', { heure: 21.2, nuages: .15, graine: 199, fig: [[3, 'loop', 1, 24], [9, 'loop', -1, 22]] },
    S => S.course([0, 0], [['DefaultGate', 50, 0, 5], ['DefaultGate', 95, 10, 18], ['DefaultGate', 135, 40, 40], ['DefaultGate', 160, 90, 12], ['DefaultGate', 140, 140, 30], ['DefaultGate', 90, 165, 6], ['DefaultGate', 35, 150, 24], ['DefaultGate', -20, 160, 42], ['DefaultGate', -70, 120, 8], ['DefaultGate', -85, 60, 26], ['DefaultGate', -65, 15, 10], ['DefaultGate', -40, 1, 4]]),
    S => { sol(S, 'herbe', 40, 80, 400, 340); sol(S, 'eau', 40, 80, 120, 70); supports(S, 'cylRouge', 'neonRose'); poteauxNeon(S, 8, 16, 5, ['neonBleu', 'neonOrange', 'neonRose']);
      lampes(S, 14, 30, 'lampadaire'); seme(S, ['erable', 'chene', 'buisson'], 120, { x0: -160, y0: -90, x1: 240, y1: 250 }, { tube: 8, ecart: 9 }); seme(S, ['stand', 'barnum'], 14, { x0: -160, y0: -90, x1: 240, y1: 250 }, { tube: 10 }); stands(S); });

  carte('village', 'Le village', 'Village Streets', 1, 'Matinée', 'Une course au ras des rues pavées d’un petit village : maisons, cafés, voitures garées, et un saut par-dessus les toits.', { heure: 9.1, nuages: .3, graine: 211, fig: [[1, 'chicane']] },
    S => S.course([0, 0], [['GateModul01', 45, 0], ['InflSimpl01', 90, 0], ['GateModul01', 130, 30], ['InflSimpl02', 130, 80], ['DefaultGate', 90, 112, 16], ['GateModul01', 40, 120], ['InflSimpl01', -10, 95], ['GateModul01', -50, 60], ['InflSimpl02', -45, 2]]),
    S => { sol(S, 'herbe', 40, 50, 380, 320); S.chemin('pave', trace(S), 14);
      bord(S, 16, 15, (x, y, yaw) => S.pose(['maison', 'maison2', 'maison3', 'cafe', 'maison'][Math.floor(S.rnd() * 5)], x, y, yaw - P / 2, 1, { marge: 4 })); bord(S, -16, 15, (x, y, yaw) => S.pose(['maison', 'maison2', 'maison3', 'kiosque'][Math.floor(S.rnd() * 4)], x, y, yaw + P / 2, 1, { marge: 4 }));
      bord(S, 8, 22, (x, y, yaw) => S.pose(['voiture', 'utilitaire', 'fourgon'][Math.floor(S.rnd() * 3)], x, y, yaw + P / 2, 1, { marge: 2.5 })); lampes(S, 9, 20);
      S.pose('maison2', 90, 112, 0, 1, { marge: 2 }); seme(S, ['erable', 'chene', 'buisson', 'maison', 'maison3'], 120, { x0: -140, y0: -100, x1: 220, y1: 200 }, { tube: 10, ecart: 10 }); stands(S); });

  carte('express', 'Express', 'Rail Express', 3, 'Après-midi', 'Le long d’une voie ferrée, entre les wagons, puis à travers un long tunnel de béton à toute vitesse, avant de rentrer par la gare.', { heure: 15.4, nuages: .3, graine: 222, fig: [[7, 'loop', -1, 22]] },
    S => S.course([0, 0], [['InflSimpl02', 50, 0], ['GateModul01', 100, 0], ['Invisible', 160, 0, 3, 2], ['Invisible', 210, 0, 3, 2], ['DefaultGate', 270, 0, 4], ['InflRound01', 310, 50], ['DefaultGate', 270, 110, 14], ['InflRond02', 180, 120, 8], ['DefaultGate', 90, 110, 5], ['InflDive01', 20, 90], ['InflSimpl01', -50, 50], ['GateModul01', -42, 2]]),
    S => { sol(S, 'herbe', 120, 40, 520, 300); sol(S, 'gravier', 120, 0, 520, 14); sol(S, 'gravier', 120, 18, 520, 10);
      [-1.6, 1.6].forEach(o => S.bloc('cubeGris', 120, 18 + o, UNC.SOL + .1, 500, .15, .2, 0, { sol: true })); for (let x = -100; x < 340; x += 16) if (S.rnd() < .8) S.pose('wagon', x, 18, 0, 1, { marge: 3 });
      [-6.5, 6.5].forEach(o => mur(S, 'murBeton', [135, o], [235, o], 7)); for (let x = 137; x <= 233; x += 4) S.bloc('cubeGris', x, 0, UNC.SOL + 7.3, 4, 14, .6, 0, { struct: true });
      sol(S, 'dalles', 90, 125, 120, 16); for (let x = 40; x <= 140; x += 20) S.pose('kiosque', x, 136, 0, 1, { marge: 3 });
      lampes(S, 10, 36, 'lampadaire'); seme(S, ['chene', 'erable', 'buisson', 'maison', 'atelier'], 110, { x0: -120, y0: -110, x1: 360, y1: 200 }, { tube: 9, ecart: 10 }); stands(S); });

  carte('prairie', 'Première prairie', 'First Meadow', 1, 'Midi tranquille', 'Une grande boucle facile au-dessus d’une prairie, avec des portes larges et bien visibles. Parfaite pour une première course.', { heure: 12.5, nuages: .25, graine: 233, fig: [] },
    S => S.course([0, 0], [['InflSimpl02', 60, 0], ['InflSimpl02', 130, 30], ['InflRound01', 170, 100], ['InflSimpl02', 130, 170], ['InflSimpl02', 50, 190], ['InflRound01', -30, 160], ['InflSimpl02', -80, 90], ['InflSimpl02', -60, 25], ['InflSimpl02', -40, 0]]),
    S => { sol(S, 'herbe', 40, 90, 440, 380); S.chemin('terre', trace(S), 6); poteauxNeon(S, 9, 26, 2, ['neonOrange']);
      seme(S, ['chene', 'erable', 'aulne', 'buisson', 'buisson2'], 160, { x0: -180, y0: -90, x1: 260, y1: 290 }, { tube: 14, ecart: 10 }); seme(S, 'rocher', 30, { x0: -180, y0: -90, x1: 260, y1: 290 }, { tube: 10, ech: [1, 3] }); stands(S); });


  carte('bando', 'Le bando', 'Abandoned Ruins', 3, 'Fin de journée', 'Des ruines de béton, des murs effondrés et des ateliers vides. Le terrain de jeu préféré des freestylers, version course.', { heure: 17.8, nuages: .5, graine: 244, fig: [[6, 'chicane']] },
    S => S.course([0, 0], [['GateModul01', 50, 0], ['InflSimpl01', 100, 35], ['DefaultGate', 130, 95, 6], ['InflRond02', 95, 150, 14], ['GateModul01', 35, 165], ['InflDive01', -25, 130], ['DefaultGate', -70, 80, 5], ['InflSimpl01', -80, 25], ['GateModul01', -40, 2]]),
    S => { sol(S, 'terre', 30, 80, 380, 340); S.chemin('gravier', trace(S), 8);
      seme(S, ['murCasse', 'murCasse2', 'murCasse3', 'murCasse4', 'murCasse', 'mursBat', 'angle'], 170, { x0: -150, y0: -80, x1: 220, y1: 240 }, { tube: 6, marge: 3, ecart: 7 });
      seme(S, ['atelier', 'hangarLong', 'mursBat'], 10, { x0: -150, y0: -80, x1: 220, y1: 240 }, { tube: 16, ecart: 40 }); seme(S, ['escalier', 'futs', 'caisses', 'tuyaux2', 'echafaudage'], 60, { x0: -150, y0: -80, x1: 220, y1: 240 }, { tube: 5 });
      seme(S, ['buisson', 'buisson2', 'rocher', 'pin'], 120, { x0: -170, y0: -90, x1: 240, y1: 260 }, { tube: 5, ecart: 6 }); stands(S); });

  carte('jungle', 'La jungle', 'Lost Jungle', 3, 'Chaleur humide', 'Une jungle épaisse, une rivière, et un temple à degrés qui sort des arbres. La ligne se faufile sous les palmes.', { heure: 11, nuages: .65, graine: 255, fig: [[7, 'slalom']] },
    S => S.course([0, 0], [['InflSimpl02', 50, 0], ['InflRound01', 105, -25], ['GateModul01', 160, 10], ['DefaultGate', 172, 75, 8], ['InflRond02', 128, 128, 26], ['InflDive02', 62, 146], ['InflSimpl01', 0, 122], ['GateModul01', -55, 80], ['InflRound01', -75, 25], ['InflSimpl02', -40, 0]]),
    S => { sol(S, 'herbe', 40, 60, 420, 360); for (let x = -160; x < 240; x += 10) S.dalle('eau', x, 205 + 14 * Math.sin(x / 30), 12, 16, Math.atan(14 / 30 * Math.cos(x / 30)));
      for (let k = 0; k < 6; k++) S.posebloc('cubeGris', 85, 65, 38 - k * 6, 38 - k * 6, 4, 0, { struct: true, z: UNC.SOL + k * 4, col: '#8f8a6e' });
      seme(S, ['palmier', 'palmier', 'aulne', 'chene', 'buisson', 'buisson2', 'buisson'], 900, { x0: -180, y0: -90, x1: 260, y1: 240 }, { ecart: 5.5, tube: 5.5, marge: 2.4, ech: [.8, 1.3] });
      seme(S, ['rocher', 'falaise'], 30, { x0: -180, y0: -90, x1: 260, y1: 240 }, { tube: 12 }); stands(S); });

  carte('archipel', 'L’archipel', 'Archipelago', 2, 'Fin d’après-midi', 'Une mer turquoise semée d’îlots de sable et de palmiers. Toute la course se joue au ras des vagues, entre les bateaux.', { heure: 16.6, nuages: .2, graine: 266, fig: [[2, 'loop', 1, 22]] },
    S => S.course([0, 0], [['DefaultGate', 55, 0, 3, 2], ['InflRond02', 110, 40, 3], ['DefaultGate', 150, 100, 4, 2], ['InflRond02', 120, 165, 6], ['DefaultGate', 55, 190, 3, 2], ['InflRond02', -10, 160, 8], ['DefaultGate', -60, 110, 3, 2], ['InflRond02', -75, 45, 4], ['DefaultGate', -40, 2, 3, 2]]),
    S => { sol(S, 'eau', 40, 90, 620, 520); const iles = [[-10, 0, 34], [60, 95, 40], [190, 40, 26], [180, 190, 30], [-90, 190, 34], [-130, 40, 24], [70, -80, 30], [-40, 260, 22]];
      iles.forEach(([x, y, r]) => { S.dalle('sable', x, y, r * 1.6, r * 1.2, S.rnd() * 3, .26); S.dalle('herbe', x, y, r * .9, r * .6, S.rnd() * 3, .3); });
      const surIle = (x, y) => iles.some(([a, b, r]) => Math.hypot(x - a, y - b) < r * .55);
      seme(S, 'palmier', 90, { x0: -170, y0: -110, x1: 240, y1: 290 }, { ok: surIle, tube: 6, ecart: 6, ech: [.8, 1.3] }); seme(S, ['barnum', 'kiosque'], 10, { x0: -170, y0: -110, x1: 240, y1: 290 }, { ok: surIle, tube: 8 });
      seme(S, 'bateau', 26, { x0: -200, y0: -150, x1: 280, y1: 330 }, { ok: (x, y) => !surIle(x, y), tube: 5, ech: [1, 2.6] }); stands(S); });

  carte('noel', 'Marché de Noël', 'Christmas Market', 1, 'Soir d’hiver', 'Des chalets illuminés, des sapins et des guirlandes. Une course douce et lumineuse au ras des allées du marché.', { heure: 18.3, nuages: .7, graine: 277, fig: [] },
    S => S.course([0, 0], [['InflSimpl02', 45, 0], ['GateModul01', 90, 20], ['InflSimpl01', 120, 65], ['DefaultGate', 95, 115, 10], ['InflRond02', 40, 130, 5], ['GateModul01', -10, 105], ['InflSimpl01', -50, 60], ['GateModul01', -42, 2]]),
    S => { sol(S, 'pave', 30, 60, 320, 280); S.chemin('dalles', trace(S), 9);
      [10, -10].forEach(o => bord(S, o, 7, (x, y, yaw) => S.pose('standNoel', x, y, yaw + (o > 0 ? P : 0), 1, { marge: 2.5 }))); neons(S, 7.5, 3.6, ['neonOrange', 'neonBlanc'], 8); lampes(S, 12, 22);
      S.pose('pinHaut', 40, 62, 0, 1.8, { marge: 4 }); seme(S, ['sapin', 'pin'], 140, { x0: -130, y0: -70, x1: 200, y1: 200 }, { tube: 9, ecart: 7 }); seme(S, ['banc', 'tableCafe', 'kiosque'], 30, { x0: -100, y0: -50, x1: 170, y1: 180 }, { tube: 6 }); stands(S); });

  carte('circuit', 'Le circuit auto', 'Motor Circuit', 2, 'Grand soleil', 'Un vrai circuit automobile : ligne droite des stands, chicanes, murs de pneus et tribunes. On vole au-dessus de l’asphalte.', { heure: 14.4, nuages: .15, graine: 288, fig: [[1, 'chicane'], [6, 'slalom']] },
    S => S.course([0, 0], [['InflSimpl02', 60, 0], ['InflSimpl02', 140, 0], ['ClassicRound', 190, 35], ['InflSimpl01', 190, 95], ['GateModul01', 150, 130], ['InflSimpl02', 80, 120], ['InflRound01', 30, 150], ['ClassicRound', -30, 135], ['InflSimpl01', -80, 90], ['InflSimpl02', -90, 30], ['GateModul01', -45, 2]]),
    S => { sol(S, 'herbe', 50, 70, 400, 300); S.chemin('asphalte', trace(S), 16); [10.5, -10.5].forEach(o => bord(S, o, 4.4, (x, y, yaw) => S.pose('pneus', x, y, yaw, 1, { marge: 2 })));
      for (let x = 10; x < 150; x += 20) S.pose('tribune', x, -34, P, 1, { marge: 5 }); rang(S, 'grillage', [-60, -18], [180, -18], 4.2, { marge: 2 });
      for (let x = 20; x < 140; x += 14) { S.pose('barnum', x, 26, 0, 1, { marge: 3 }); S.pose('voiture', x, 19, 0, 1, { marge: 3 }); } [[60, -50], [150, -50]].forEach(([x, y]) => S.pose('ecranHaut', x, y, 0, 2, { marge: 4 }));
      lampes(S, 14, 40, 'lampadaireHaut'); seme(S, ['chene', 'erable', 'buisson'], 80, { x0: -150, y0: -90, x1: 250, y1: 230 }, { tube: 16, ecart: 10 }); stands(S, 1); });

  carte('freestyle', 'Parc freestyle', 'Freestyle Park', 3, 'Après-midi', 'Des tremplins géants, des blocs de béton, des tables et des portiques à traverser. Un parc pensé pour voler fluide et vite.', { heure: 15, nuages: .25, graine: 299, fig: [[1, 'loop', 1, 24], [6, 'loop', -1, 20]] },
    S => S.course([0, 0], [['Invisible', 55, 0, 4, 2], ['DefaultGate', 110, 30, 10], ['Invisible', 150, 80, 5, 2], ['InflRond02', 120, 140, 18], ['Invisible', 60, 160, 4, 2], ['DefaultGate', 0, 130, 12], ['Invisible', -50, 80, 4, 2], ['InflRond02', -70, 25, 6], ['DefaultGate', -40, 2, 4]]),
    S => { sol(S, 'pave2', 40, 70, 380, 320); S.chemin('asphalte', trace(S), 10);
      S.portes.forEach(p => { if (p.t === 'Invisible') portique(S, p.x, p.y, p.cap, 11, p.zc + 3.5 - UNC.SOL, ['cubeGris', 'cubeNoir'], 2.2); });
      [[90, 80, 12, 10], [20, 70, 10, 14], [-40, 150, 12, 8], [170, 160, 10, 12]].forEach(([x, y, l, z]) => tablier(S, x, y, l, l, z, S.rnd() * 3));
      seme(S, 'pente', 40, { x0: -140, y0: -70, x1: 230, y1: 230 }, { tube: 8, ech: [5, 11], ecart: 14 }); seme(S, ['cubeGris', 'cylGris', 'cubeNoir', 'angle', 'conteneur6'], 70, { x0: -140, y0: -70, x1: 230, y1: 230 }, { tube: 7, ech: [1, 1], ecart: 9 });
      seme(S, ['erable', 'buisson'], 50, { x0: -160, y0: -90, x1: 250, y1: 250 }, { tube: 10, ecart: 9 }); stands(S); });

  carte('desert', 'Route du désert', 'Desert Highway', 2, 'Coucher de soleil', 'Une route droite à perte de vue, une station-service, des mesas au loin et le soleil qui se couche. Longues lignes rapides.', { heure: 18.9, nuages: .1, graine: 311, fig: [[1, 'loop', -1, 26], [8, 'slalom']] },
    S => S.course([0, 0], [['InflSimpl02', 70, 0], ['InflSimpl02', 160, 0], ['InflRound01', 240, 20], ['DefaultGate', 270, 80, 10], ['InflRond02', 200, 120, 20], ['DefaultGate', 110, 115, 8], ['InflDive01', 30, 90], ['InflSimpl01', -50, 60], ['InflRound01', -90, 20], ['InflSimpl02', -45, 0]]),
    S => { sol(S, 'sable', 90, 60, 560, 360); S.dalle('asphalte', 90, -24, 560, 12); for (let x = -180; x < 360; x += 12) S.bloc('cube', x, -24, UNC.SOL + .02, 5, .3, .04, 0, { sol: true });
      for (let x = -160; x < 360; x += 70) S.pose('panneauRoute', x, -34, 0, 1, { marge: 3 }); for (let x = -150; x < 340; x += 45) S.pose(['voiture', 'fourgon', 'utilitaire'][Math.floor(S.rnd() * 3)], x + S.rnd() * 20, -24 + (S.rnd() < .5 ? 3 : -3), 0, 1, { marge: 3 });
      [['kiosque', 130, -45], ['barnum', 140, -45], ['barnum', 148, -45], ['citerneEau', 120, -48], ['abribus', 40, -40]].forEach(([n, x, y]) => S.pose(n, x, y, 0, 1, { marge: 3 })); lampes(S, 16, 60);
      seme(S, 'falaise', 26, { cx: 90, cy: 60, r: 330, r0: 210 }, { ech: [2, 3.5], tube: 20 }); seme(S, ['rocher', 'rocher', 'palmier', 'buisson2'], 100, { x0: -180, y0: -60, x1: 360, y1: 220 }, { tube: 7, ech: [.8, 2.4] }); stands(S, 1); });

  carte('camping', 'Camping du lac', 'Lake Camp', 1, 'Heure dorée', 'Un lac entouré de pins, des tentes et un ponton. Une boucle tranquille qui rase l’eau au coucher du soleil.', { heure: 19.6, nuages: .3, graine: 322, fig: [] },
    S => S.course([0, 0], [['InflSimpl02', 50, 0], ['InflSimpl01', 100, 30], ['InflRond02', 120, 90, 3], ['DefaultGate', 80, 140, 3, 2], ['InflRond02', 20, 150, 4], ['InflSimpl01', -40, 120], ['InflRound01', -80, 60], ['InflSimpl02', -42, 2]]),
    S => { sol(S, 'herbe', 30, 70, 360, 320); S.dalle('eau', 45, 95, 120, 80); const lac = (x, y) => ((x - 45) / 66) ** 2 + ((y - 95) / 46) ** 2 < 1; S.chemin('terre', trace(S), 5);
      for (let k = 0; k < 4; k++) S.dalle('bois', 45, 52 + k * 4, 3, 4, 0, .45); seme(S, ['tente1', 'tenteFilet', 'tente', 'tente1'], 22, { x0: -120, y0: -60, x1: 190, y1: 200 }, { ok: (x, y) => !lac(x, y), tube: 9, ecart: 14 });
      seme(S, ['table', 'banc', 'fourgon', 'utilitaire'], 26, { x0: -120, y0: -60, x1: 190, y1: 200 }, { ok: (x, y) => !lac(x, y), tube: 6 }); seme(S, 'bateau', 3, { x0: 0, y0: 70, x1: 90, y1: 120 }, { ok: lac, tube: 4 });
      seme(S, ['pin', 'pinHaut', 'sapin', 'aulne'], 380, { x0: -170, y0: -90, x1: 230, y1: 240 }, { ok: (x, y) => !lac(x, y), tube: 8, ecart: 7.5 }); stands(S); });

  carte('synthwave', 'Synthwave', 'Synthwave Grid', 3, 'Nuit violette', 'Un sol noir quadrillé de néons, des tours sombres bordées de lumière et des cadres qui flottent. Une course de jeu vidéo des années 80.', { heure: 22.4, nuages: 0, graine: 333, fig: [[1, 'loop', 1, 22], [5, 'loop', -1, 24]] },
    S => S.course([0, 0], [['DefaultGate', 55, 0, 5], ['InflRond02', 115, 25, 10], ['DefaultGate', 160, 80, 16], ['InflRond02', 140, 150, 8], ['DefaultGate', 80, 185, 20], ['InflRond02', 10, 170, 12], ['DefaultOneW', -50, 120, 6], ['InflRond02', -80, 55, 10], ['DefaultGate', -40, 2, 4]]),
    S => { sol(S, 'asphalte', 40, 90, 420, 380); for (let v = -160; v <= 240; v += 25) { S.neon('neonRose', [v, -100, .25], [v, 280, .25], { sol: true }); } for (let v = -100; v <= 280; v += 25) S.neon('neonBleu', [-170, v, .25], [250, v, .25], { sol: true });
      for (let k = 0; k < 40; k++) { const x = -150 + S.rnd() * 380, y = -90 + S.rnd() * 360, h = 10 + S.rnd() * 40, l = 8 + S.rnd() * 10; if (!S.libre(x, y, 16 + l)) continue; if (!S.posebloc(S.rnd() < .5 ? 'cubeNoir' : 'cubeViolet', x, y, l, l, h, 0, { marge: 4 })) continue;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => S.neon(['neonBleu', 'neonRose'][k % 2], [x + a * (l / 2 + .1), y + b * (l / 2 + .1), UNC.SOL], [x + a * (l / 2 + .1), y + b * (l / 2 + .1), UNC.SOL + h], { struct: true })); }
      supports(S, 'cylNoir', 'neonBleu'); stands(S); });

  carte('toits', 'Mégalopole', 'Rooftop Megacity', 4, 'Nuit urbaine', 'Une course de nuit à 100 m au-dessus d’une ville géante : on monte entre les tours, on file de toit en toit, puis on replonge dans les rues.', { heure: 20.9, nuages: .2, graine: 344, fig: [[0, 'chicane']] },
    S => S.course([0, 0], [['DefaultGate', 55, 0, 12], ['DefaultGate', 110, 30, 45], ['InflRond02', 170, 80, 80, 1.4], ['DefaultGate', 170, 160, 100], ['InflRond02', 110, 215, 70, 1.4], ['DefaultGate', 40, 215, 95], ['InflRond02', -30, 180, 60, 1.4], ['DefaultGate', -75, 120, 35], ['InflRond02', -80, 55, 15, 1.4], ['DefaultGate', -40, 2, 4]]),
    S => { sol(S, 'pave3', 50, 100, 560, 500); S.chemin('asphalte', [[-60, 0], [60, 0]], 20);
      for (let x = -230; x <= 330; x += 70) for (let y = -150; y <= 360; y += 70) S.pose(['gratteCielB', 'gratteCielD', 'gratteCielE', 'gratteCielH', 'tourMoy', 'tourMoyD', 'bureauD', 'immeubleG'][Math.floor(S.rnd() * 8)], x + S.rnd() * 14, y + S.rnd() * 14, Math.floor(S.rnd() * 4) * P / 2, 1, { marge: 7 });
      seme(S, ['immeubleB', 'immeubleE', 'bureauB', 'bureauC'], 40, { x0: -230, y0: -150, x1: 330, y1: 360 }, { tube: 14, ecart: 30, yaw: 0 }); bord(S, 18, 50, (x, y, yaw) => S.pose('ecranHaut', x, y, yaw + P, 3, { marge: 4 }));
      neons(S, 9, 3, ['neonBleu', 'neonRose'], 12); stands(S); });

  /* ---------- fabriquer une carte ---------- */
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
