// Strate, par lopamplemousse. Tous droits réservés.
// Fabrique de cartes pour Uncrashed : une scène en mètres, des portes, une ligne de vol vérifiée,
// puis le dossier que le jeu lit (carte .json, fiche .info, vignette) rangé dans un .zip.
const UNC = (() => {
  /* ---------- les objets, par leur nom d'usage ---------- */
  // [ligne du jeu, forme pour l'aperçu, couleur]
  const A = {
    cube: [13, 'b', '#e8e8e8'], cubeJaune: [46, 'b', '#f2c230'], cubeBleu: [79, 'b', '#2f6fe0'], cubeRouge: [84, 'b', '#e0412f'], cubeVert: [268, 'b', '#3fae4a'], cubeGris: [256, 'b', '#8a8f96'], cubeViolet: [378, 'b', '#8b4fd8'], cubeNoir: [109, 'b', '#1b1d20'],
    cyl: [14, 'c', '#e8e8e8'], cylJaune: [64, 'c', '#f2c230'], cylBleu: [81, 'c', '#2f6fe0'], cylRouge: [89, 'c', '#e0412f'], cylVert: [272, 'c', '#3fae4a'], cylGris: [261, 'c', '#8a8f96'], cylViolet: [380, 'c', '#8b4fd8'], cylNoir: [113, 'c', '#1b1d20'],
    sphere: [15, 's', '#e8e8e8'], cone: [16, 'k', '#e8e8e8'], cubeTrou: [39, 'b', '#d8d8d8'], pyramide: [143, 'p', '#e2d3a8'], pente: [277, 'w', '#cfcfcf'],
    asphalte: [182, 'g', '#3c3f44'], pave: [185, 'g', '#a9a39a'], pave2: [197, 'g', '#b9b2a6'], pave3: [186, 'g', '#9c958c'], dalles: [376, 'g', '#b7a58c'], terre: [180, 'g', '#7b5b3c'], gravier: [181, 'g', '#9b968c'], sable: [662, 'g', '#dcc48f'], bois: [184, 'g', '#9a6b3f'], herbe: [663, 'g', '#5f9a3e'], eau: [183, 'e', '#2b7fa8'],
    dalleBeton: [303, 'b', '#a3a3a0'], mur: [318, 'b', '#a0533d'], murBeton: [192, 'b', '#9e9e9a'], clotureBeton: [2, 'b', '#a7a7a2'],
    conteneur: [1, 'b', '#3d7a4a'], conteneur6: [190, 'b', '#b4542f'], citerne: [48, 'c', '#c9c9c9'], cuve: [49, 'c', '#d5d5d0'], caisse: [195, 'b', '#3f6fa8'],
    aulne: [34, 't', '#4f8a3a'], chene: [78, 't', '#3f7a2e'], palmier: [265, 'm', '#5c9b3a'], erable: [269, 't', '#c8642e'], pin: [279, 'n', '#2f5f34'], pinHaut: [280, 'n', '#2b5730'], sapin: [281, 'n', '#2f6236'], buisson: [164, 't', '#4b7f35'], buisson2: [226, 't', '#557f3a'], rocher: [71, 'r', '#8b857b'], falaise: [175, 'r', '#9a8a74'],
    neonRose: [4, 'l', '#ff4fb8'], neonOrange: [148, 'l', '#ff8a2a'], neonBleu: [343, 'l', '#3fb8ff'], neonBlanc: [346, 'l', '#f4f4ff'], neonPanneau: [37, 'l', '#ff5fd0'], neonCadre: [53, 'l', '#5ff0ff'], ecranHaut: [217, 'b', '#1a1a2a'], ecran: [222, 'b', '#1a1a2a'],
    lampadaire: [3, 'b', '#6c6f75'], lampadaireHaut: [21, 'b', '#6c6f75'], applique: [20, 'b', '#6c6f75'],
    grueRouge: [335, 'q', '#c8372c'], grueJaune: [338, 'q', '#e0b020'], grueTour: [201, 'q', '#e0b020'], montgolfiere: [165, 's', '#e85b3a'], silo: [322, 'c', '#c9c4b8'], siloPetit: [251, 'c', '#c9c4b8'], arche: [45, 'b', '#3a3d44'],
    pneus: [291, 'b', '#202020'], pilePneus: [290, 'c', '#202020'], grillage: [777, 'b', '#8f9aa3'], barriere: [150, 'b', '#d8d8d8'], tribune: [271, 'b', '#7f8790'], plancher: [341, 'b', '#7f8790'],
    tuyau: [156, 'c', '#a5a29b'], tuyau8: [18, 'b', '#a5a29b'], echafaudage: [198, 'b', '#a7a9ad'], tablier: [221, 'b', '#8f8a80'], mursBat: [220, 'b', '#b49a7c'],
    batiment: [9, 'b', '#b9ab98'], immeubleC: [10, 'b', '#9da3ab'], tourMoy: [11, 'b', '#8f98a3'], immeubleB: [12, 'b', '#a39484'], immeubleE: [23, 'b', '#a89c8c'], immeubleG: [24, 'b', '#97a0a8'], dome: [118, 's', '#b8c2cc'], gratteCielB: [119, 'b', '#7f8b98'], gratteCielD: [120, 'b', '#6f7c89'], gratteCielE: [121, 'b', '#8996a3'], gratteCielH: [123, 'b', '#768391'], tourMoyD: [129, 'b', '#959ba4'],
    atelier: [95, 'b', '#8c7d6d'], hangarLong: [97, 'b', '#857766'], cafe: [228, 'b', '#c4a079'], kiosque: [229, 'b', '#c4a079'], grange: [309, 'b', '#9b3b2e'], grange2: [310, 'b', '#a5452f'], maison: [788, 'b', '#d2c3a8'], maison2: [789, 'b', '#cdb99a'], maison3: [790, 'b', '#d8cbb2'], bureauB: [794, 'b', '#a8b0b8'], bureauD: [795, 'b', '#9ea8b2'], bureauC: [797, 'b', '#b0b6bc'],
    wagon: [50, 'b', '#3d6b45'], fourgon: [93, 'b', '#c9c3b4'], voiture: [103, 'b', '#d23b2f'], chariot: [196, 'b', '#e0a520'], tracteur: [297, 'b', '#3f8a3a'], bateau: [329, 'b', '#e8e8e8'], utilitaire: [775, 'b', '#e8e8e8'],
    murCasse: [94, 'b', '#a08f7c'], murCasse2: [124, 'b', '#9c8a76'], murCasse3: [130, 'b', '#a39380'], murCasse4: [133, 'b', '#988672'], standNoel: [236, 'b', '#b8452f'], panneauRoute: [140, 'b', '#2f6a3a'], tente1: [687, 'b', '#d58a3a'], tenteFilet: [771, 'b', '#8ca38a'],
    banc: [204, 'b', '#8a6a48'], tableCafe: [208, 'b', '#d8d0c0'], table: [353, 'b', '#a8865c'], abribus: [29, 'b', '#8fa3b0'], abribus2: [43, 'b', '#8fa3b0'], escalier: [106, 'b', '#a5a39e'], angle: [235, 'b', '#a5a39e'], citerneEau: [111, 'b', '#4f7fa8'],
    barnum: [245, 'b', '#f4f4f4'], stand: [246, 'b', '#d65b3a'], tente: [770, 'b', '#c9b48a'], pancarte: [798, 'b', '#f4f4f4'], pilote: [252, 'b', '#3a3d44'], pilote2: [801, 'b', '#3a3d44'], pilote3: [802, 'b', '#3a3d44'],
    eolienne: [339, 'v', '#e8e8e8'], moulin: [342, 'v', '#c8b08a'], eolienneVieille: [344, 'v', '#d8d8d8'], derrick: [35, 'p', '#8a6f3f'], tuyaux: [200, 'b', '#9da0a4'], tuyaux2: [199, 'b', '#9da0a4'], caisses: [242, 'b', '#6f7d5a'], futs: [308, 'c', '#3f6fa8'], plot: [202, 'k', '#ff7a1f'], barriereRoute: [100, 'b', '#d8d8d8'],
  };
  /* ---------- les portes de course du jeu ---------- */
  // c : posée par son centre ; sinon posée au sol. fly : hauteur du centre de l'ouverture au-dessus du point de pose (m, avant l'échelle).
  // w, h : cadre (m) ; oz : centre du cadre au-dessus du point de pose ; sc : échelle par défaut ; u : agrandie dans toutes les directions.
  const GP = {
    DefaultGate: { c: 1, fly: 0, w: 2, h: 2, oz: 0, sc: 3, nom: 'Cadre carré', col: '#ff5a2a' },
    DefaultOneW: { c: 1, fly: 0, w: 2, h: 2, oz: 0, sc: 3, nom: 'Cadre à sens unique', col: '#ffb02a' },
    Invisible: { c: 1, fly: 0, w: 4, h: 3, oz: 0, sc: 2, nom: 'Passage invisible', col: '#7fe0ff', inv: 1 },
    InflRond02: { c: 1, fly: 0, w: 3.5, h: 3.5, oz: 0, sc: 1, u: 1, nom: 'Anneau gonflable', col: '#ff3f8a', rond: 1 },
    ClassicRound: { fly: 1.45, w: 3.8, h: 2.9, oz: 1.45, sc: 1.5, u: 1, nom: 'Arche ronde', col: '#3fb0ff', rond: 1 },
    GateModul01: { fly: 0.746, w: 2.32, h: 1.84, oz: 0.92, sc: 2, nom: 'Porte basse', col: '#f2c230' },
    InflSimpl01: { fly: 1.5, w: 3.5, h: 3.5, oz: 1.75, sc: 1.5, u: 1, nom: 'Arche gonflable', col: '#ff4f3a' },
    InflSimpl02: { fly: 1.5, w: 4.44, h: 3.5, oz: 1.75, sc: 1.5, u: 1, nom: 'Grande arche gonflable', col: '#ff6f2a' },
    InflRound01: { fly: 4.3, w: 3.86, h: 6.04, oz: 3.02, sc: 1.5, u: 1, nom: 'Anneau sur pied', col: '#3fe08a', rond: 1 },
    InflElev01: { fly: 4.75, w: 4.46, h: 6.5, oz: 3.25, sc: 1, u: 1, nom: 'Porte haute', col: '#b04fff' },
    InflDive01: { fly: 3.84, w: 3.48, h: 4.44, oz: 2.22, sc: 1.5, u: 1, nom: 'Porte de plongeon', col: '#ff2f5f' },
    InflDive02: { fly: 4.81, w: 4.46, h: 6.38, oz: 3.19, sc: 1, u: 1, nom: 'Grande porte de plongeon', col: '#ff2f9f' },
  };
  const SOL = 0.1; // dessus du sol posé sur le plateau vide du jeu
  const DEP_H = 1.2, DEP_RECUL = 12; // départ : hauteur, recul du point d'apparition

  /* ---------- petits outils ---------- */
  const hasard = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const r2 = v => Math.round(v * 100) / 100, r4 = v => Math.round(v * 1e4) / 1e4, r8 = v => Math.round(v * 1e8) / 1e8;
  // rotation : lacet autour de Z, tangage qui lève l'axe X local, roulis autour de X local (le même ordre que le jeu)
  const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  // q = lacet(Z) puis tangage (qui lève X : rotation de -tangage autour de Y) puis roulis (X) ; même formule que le jeu
  const q4 = (yaw = 0, pitch = 0, roll = 0) => qmul(qmul([0, 0, Math.sin(yaw / 2), Math.cos(yaw / 2)], [0, Math.sin(-pitch / 2), 0, Math.cos(-pitch / 2)]), [Math.sin(roll / 2), 0, 0, Math.cos(roll / 2)]);
  const quat = (yaw, pitch, roll) => { const q = q4(yaw, pitch, roll); return { X: r8(q[0]), Y: r8(q[1]), Z: r8(q[2]), W: r8(q[3]) }; };
  const tourne = (q, v) => { const [x, y, z, w] = q, t = qmul(qmul(q, [v[0], v[1], v[2], 0]), [-x, -y, -z, w]); return [t[0], t[1], t[2]]; };
  const mat = (yaw, pitch, roll) => { const q = q4(yaw, pitch, roll); return [tourne(q, [1, 0, 0]), tourne(q, [0, 1, 0]), tourne(q, [0, 0, 1])]; }; // axes locaux X, Y, Z dans le monde
  const tf = (x, y, z, q, s = [1, 1, 1]) => ({ Rotation: { X: q.X, Y: q.Y, Z: q.Z, W: q.W }, Translation: { X: r2(x * 100), Y: r2(y * 100), Z: r2(z * 100) }, Scale3D: { X: r4(s[0]), Y: r4(s[1]), Z: r4(s[2]) } });

  /* boîte orientée d'un objet posé : centre, axes, demi-tailles (m) */
  function boite(o) { const b = UNC_ROWS[o.r]; if (!b) return null; const M = mat(o.yaw, o.pitch, o.roll);
    const l = [b[0] / 100 * o.sx, b[1] / 100 * o.sy, b[2] / 100 * o.sz], h = [b[3] / 100 * Math.abs(o.sx), b[4] / 100 * Math.abs(o.sy), b[5] / 100 * Math.abs(o.sz)];
    const c = [o.x + M[0][0] * l[0] + M[1][0] * l[1] + M[2][0] * l[2], o.y + M[0][1] * l[0] + M[1][1] * l[1] + M[2][1] * l[2], o.z + M[0][2] * l[0] + M[1][2] * l[1] + M[2][2] * l[2]];
    return { c, M, h }; }
  /* le segment a-b passe-t-il à moins de m mètres de la boîte ? (boîte gonflée de m, test par tranches) */
  function touche(a, b, B, m) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], p = [a[0] - B.c[0], a[1] - B.c[1], a[2] - B.c[2]]; let t0 = 0, t1 = 1;
    for (let i = 0; i < 3; i++) { const ax = B.M[i], o = p[0] * ax[0] + p[1] * ax[1] + p[2] * ax[2], v = d[0] * ax[0] + d[1] * ax[1] + d[2] * ax[2], e = B.h[i] + m;
      if (Math.abs(v) < 1e-9) { if (Math.abs(o) > e) return false; continue; }
      let u0 = (-e - o) / v, u1 = (e - o) / v; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return false; }
    return true; }
  const dist2D = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L, 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };

  /* montants et barres de chaque porte de la course choisie, comme des boîtes */
  const cadres = S => { const L = []; S.portes.forEach((p, j) => { const g = p.g; if (g.inv) return; const M = mat(p.cap - Math.PI / 2), w = g.w * p.sc, h = g.h * p.sc, e = g.u ? .45 * p.sc / 1.5 : .2 * p.sc, zf = g.c ? p.zc : p.zc - g.fly * p.sc + g.oz * p.sc;
      const bx = (u, z, hx, hz) => ({ c: [p.x + M[0][0] * u, p.y + M[0][1] * u, z], M, h: [hx, e, hz] });
      L.push([j, bx(-w / 2, zf, e, h / 2)], [j, bx(w / 2, zf, e, h / 2)], [j, bx(0, zf + h / 2, w / 2, e)]); if (g.c) L.push([j, bx(0, zf - h / 2, w / 2, e)]); }); return L; };
  /* ---------- la scène ---------- */
  function Scene(o = {}) {
    const S = { objets: [], portes: [], depart: null, legs: [], base: 'BaseBoard', heure: o.heure ?? 14, nuages: o.nuages ?? 0.2, nord: o.nord ?? 0, refus: 0, garde: [], rnd: hasard(o.graine ?? 7) };
    /* poser un objet par son point de pose ; struct : il fait partie d'un passage, on ne l'enlève jamais */
    S.put = (nom, x, y, z, yaw = 0, s = 1, opt = {}) => { const a = A[nom]; if (!a) throw new Error('Objet inconnu : ' + nom);
      const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s];
      const ob = { n: nom, r: a[0], k: a[1], col: opt.col || a[2], x, y, z, yaw, pitch: opt.pitch || 0, roll: opt.roll || 0, sx, sy, sz, struct: !!opt.struct, sol: a[1] === 'g' || a[1] === 'e' || opt.sol };
      if (!ob.struct && !ob.sol && S.courses.length && S.gene(ob, opt.marge ?? 5)) { S.refus++; return null; }
      S.objets.push(ob); return ob; };
    /* poser un objet dont le bas touche le sol (ou une hauteur donnée) */
    S.pose = (nom, x, y, yaw = 0, s = 1, opt = {}) => { const a = A[nom]; if (!a) throw new Error('Objet inconnu : ' + nom); const b = UNC_ROWS[a[0]], sz = Array.isArray(s) ? s[2] : s; const bas = (b[2] - b[5]) / 100 * sz; return S.put(nom, x, y, (opt.z ?? SOL) - bas + (opt.dz || 0), yaw, s, opt); };
    /* un cube ou un cylindre de taille voulue (m), posé par son centre */
    S.bloc = (nom, x, y, z, lx, ly, lz, yaw = 0, opt = {}) => S.put(nom, x, y, z, yaw, [lx, ly, lz], opt);
    S.posebloc = (nom, x, y, lx, ly, lz, yaw = 0, opt = {}) => S.put(nom, x, y, (opt.z ?? SOL) + lz / 2, yaw, [lx, ly, lz], opt);
    /* une surface de sol (m) : la tuile du jeu fait 4 m */
    // les grandes surfaces sont découpées en carreaux de 60 m au plus (40 m pour l'eau) : la texture du jeu reste nette
    S.dalle = (nom, x, y, lx, ly, yaw = 0, z) => { const zz = z ?? (nom === 'herbe' ? -0.12 : nom === 'eau' ? 0.16 : 0.06), mx = nom === 'eau' ? 40 : 60, nx = Math.ceil(lx / mx), ny = Math.ceil(ly / mx), M = mat(yaw), cx = lx / nx, cy = ly / ny; let o;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = -lx / 2 + cx * (i + .5), v = -ly / 2 + cy * (j + .5);
        o = S.put(nom, x + M[0][0] * u + M[1][0] * v, y + M[0][1] * u + M[1][1] * v, zz, yaw, [(cx + .02) / 4, (cy + .02) / 4, nom === 'eau' ? 0.2 : 1], { sol: true }); } return o; };
    /* une bande de sol qui suit une ligne */
    S.chemin = (nom, pts, larg, z) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .1) continue; S.dalle(nom, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + larg * .6, larg, Math.atan2(b[1] - a[1], b[0] - a[0]), z); } };
    /* un tube de néon (2 m de base) entre deux points */
    S.neon = (nom, a, b, opt = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); if (L < .2) return;
      const yaw = Math.atan2(dy, dx) - Math.PI / 2, pitch = Math.atan2(dz, Math.hypot(dx, dy)); // le tube est le long de Y local : on couche Y sur la ligne
      // Y local suit la ligne : lacet = direction - 90° ; la pente de Y s'obtient par un roulis
      return S.put(nom, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, yaw, [1.4, L / 2, 1.4], { roll: pitch, struct: opt.struct, sol: opt.sol, marge: opt.marge ?? 2 }); };
    /* les courses : une carte du jeu ne garde qu'une course, alors chaque décor en porte trois (trois fichiers) ; les décors évitent les trois lignes */
    S.courses = [];
    S.course = (dep, portes, tours = 3, nom = 'Grand Prix') => { const R = { nom, tours, depart: { x: dep[0], y: dep[1], h: dep[2] ?? DEP_H }, portes: [] };
      // [type, x, y, h, échelle] : h = hauteur du centre pour un cadre posé par son centre, hauteur des pieds pour une porte posée au sol
      portes.forEach(p => { const g = GP[p[0]]; if (!g) throw new Error('Porte inconnue ' + p[0]); const sc = p[4] ?? g.sc;
        const zc = g.c ? SOL + (p[3] ?? Math.max(g.h * sc / 2 + .6, 2.5)) : (p[3] ?? SOL) + g.fly * sc;
        R.portes.push({ t: p[0], x: p[1], y: p[2], zc, sc, g, src: p }); });
      lignes(R); S.courses.push(R); if (S.courses.length === 1) S.choix(0); return R; };
    const lignes = R => { const d = R.depart, P = R.portes; const dep = [d.x, d.y, SOL + d.h];
      const b0 = Math.atan2(P[0].y - d.y, P[0].x - d.x); d.cap = b0; d.app = [d.x - DEP_RECUL * Math.cos(b0), d.y - DEP_RECUL * Math.sin(b0), SOL + d.h];
      P.forEach((p, i) => { const av = i ? P[i - 1] : d, ap = P[i + 1] || d; p.cap = Math.atan2(ap.y - av.y, ap.x - av.x); });
      R.pts = [d.app, dep, ...P.map(p => [p.x, p.y, p.zc]), dep]; R.legs = R.pts.slice(1).map((b, i) => [R.pts[i], b]); };
    S.choix = i => { const R = S.courses[i]; S.ici = i; S.depart = R.depart; S.portes = R.portes; S.legs = R.legs; S.pts = R.pts; S.tours = R.tours; S.nomCourse = R.nom; return S; };
    // la même course parcourue à l'envers, depuis le même départ
    S.inverse = (i = 0, nom = 'À rebours') => { const R = S.courses[i]; return S.course([R.depart.x, R.depart.y, R.depart.h], R.portes.slice().reverse().map(p => p.src), R.tours, nom); };
    const tousLegs = () => S.courses.flatMap(R => R.legs);
    /* un objet gêne-t-il une des lignes de vol ? */
    S.gene = (ob, m) => { const B = boite(ob); if (!B) return false; const r = Math.max(B.h[0], B.h[1]);
      if (S.courses.some(R => Math.hypot(ob.x - R.depart.x, ob.y - R.depart.y) < 10 + r || Math.hypot(ob.x - R.depart.app[0], ob.y - R.depart.app[1]) < 6 + r)) return true;
      return tousLegs().some(([a, b]) => touche(a, b, B, m)); };
    /* une zone que les décors ne doivent pas envahir */
    S.libre = (x, y, r) => !S.courses.length || !tousLegs().some(([a, b]) => dist2D([x, y], a, b) < r) && S.courses.every(R => Math.hypot(x - R.depart.x, y - R.depart.y) > r + 6);
    /* une liste de portes passe-t-elle sans toucher les objets déjà posés ? (sert à tracer le sprint) */
    S.essai = (dep, portes) => { const R = S.course(dep, portes, 1, '?'); S.courses.pop(); const Bs = S.objets.filter(o => o.struct && UNC_ROWS[o.r] && UNC_ROWS[o.r][6]).map(boite);
      return R.legs.every(([a, b]) => Bs.every(B => !touche(a, b, B, 2.5))) && R.portes.every(p => Bs.every(B => Math.hypot(B.c[0] - p.x, B.c[1] - p.y) > Math.max(B.h[0], B.h[1]) + p.g.w * p.sc)); };
    /* contrôle final : chaque tronçon dégagé de 1,5 m, au-dessus du sol, les montants des portes évités */
    S.verifie = () => { const E = []; const Bs = S.objets.filter(o => !o.sol && UNC_ROWS[o.r] && UNC_ROWS[o.r][6]).map(o => [o, boite(o)]);
      S.legs.forEach(([a, b], i) => { for (const [o, B] of Bs) if (touche(a, b, B, 1.5)) { E.push(`tronçon ${i} touche ${o.n} (${nb(o.x, 0)}, ${nb(o.y, 0)})`); break; }
        if (Math.min(a[2], b[2]) < SOL + 1) E.push(`tronçon ${i} trop près du sol`); });
      // cadres des portes : montants et barres, en 3D ; un tronçon ne doit frôler que la porte qu'il traverse
      const C = cadres(S); S.legs.forEach(([a, b], i) => { for (const [j, B] of C) { if (i === j + 1 || i === j + 2) continue; if (touche(a, b, B, 1)) { E.push(`le cadre de la porte ${j + 1} gêne le tronçon ${i}`); break; } } });
      return E; };
    return S;
  }

  /* ---------- vers les fichiers du jeu ---------- */
  function fichiers(S, nom, titre, steam) {
    const lignes = {}; S.objets.forEach(o => { (lignes[o.r] ||= []).push(tf(o.x, o.y, o.z, quat(o.yaw, o.pitch, o.roll), [o.sx, o.sy, o.sz])); });
    const d = S.depart, q0 = quat(d.cap - Math.PI / 2);
    const race = { CheckPoints: S.portes.map(p => { const g = p.g, piv = p.zc - (g.c ? 0 : g.fly * p.sc); return { Transform: tf(p.x, p.y, piv, quat(p.cap - Math.PI / 2), g.u ? [p.sc, p.sc, p.sc] : [p.sc, 1, p.sc]), RowName: p.t }; }),
      StartTransform: tf(d.x, d.y, SOL + d.h, q0), Laps: S.tours || 3, BestTime: 0,
      Spoints: [tf(d.app[0], d.app[1], d.app[2], q0), ...S.portes.map(p => tf(p.x, p.y, Math.max(p.zc - .5, SOL + 1), quat(p.cap - Math.PI / 2)))] };
    // caméra de l'éditeur : en hauteur, tournée vers le milieu du circuit
    const xs = S.pts.map(p => p[0]), ys = S.pts.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, R = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 60);
    const cam = [cx - R * .55, cy - R * .55, R * .45], cyaw = Math.atan2(cy - cam[1], cx - cam[0]), cp = -Math.atan2(cam[2], Math.hypot(cx - cam[0], cy - cam[1]));
    const carte = { S_AssetsTransform: Object.entries(lignes).map(([r, t]) => ({ Rname: 'NewRow_' + r, Transform: t, UniqueGroupTag: t.map(() => 'None') })), BaseMapRow: S.base, WeatherIndex: 0, Race: race,
      CamLoc: tf(cam[0], cam[1], cam[2], quat(cyaw, cp)), CustomWeather: { timeOfDay: S.heure, northyaw: S.nord, Cloud: S.nuages } };
    const info = { BaseMapRow: S.base, Name: titre, CreatorSteamID: String(steam || '0'), CreationTimeUnix: Math.floor(Date.now() / 1000), Track: true };
    return { carte: JSON.stringify(carte), info: JSON.stringify(info) };
  }

  /* ---------- un .zip sans compression (le jeu lit les fichiers tels quels) ---------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ c >>> 8; return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(fic) { // fic : [[chemin, Uint8Array | texte]]
    const enc = new TextEncoder(), parts = [], cent = []; let off = 0; const now = new Date(), dt = (now.getFullYear() - 1980 << 25 | now.getMonth() + 1 << 21 | now.getDate() << 16 | now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1) >>> 0;
    for (const [nom, v] of fic) { const d = typeof v === 'string' ? enc.encode(v) : v, n = enc.encode(nom), c = crc32(d);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint32(10, dt, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), n, d);
      const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(10, 0, true); e.setUint32(12, dt, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, n.length, true); e.setUint32(42, off, true);
      cent.push(new Uint8Array(e.buffer), n); off += 30 + n.length + d.length; }
    const tc = cent.reduce((s, p) => s + p.length, 0), f = new DataView(new ArrayBuffer(22)); f.setUint32(0, 0x06054b50, true); f.setUint16(8, fic.length, true); f.setUint16(10, fic.length, true); f.setUint32(12, tc, true); f.setUint32(16, off, true);
    return new Blob([...parts, ...cent, new Uint8Array(f.buffer)], { type: 'application/zip' }); }

  return { A, GP, SOL, Scene, fichiers, zip, boite, mat, hasard, dist2D };
})();
