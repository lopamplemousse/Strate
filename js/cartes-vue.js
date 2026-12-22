// Strate, par lopamplemousse. Tous droits réservés.
// Les cartes Uncrashed à l'écran : plan vu du dessus (aussi la vignette du jeu), aperçu 3D avec survol, téléchargement.
const CV = (() => {
  const P = Math.PI, cache = new Map();
  const reelle = id => typeof REELLES !== 'undefined' && REELLES.find(x => x.id === id);
  const scene = id => { if (!cache.has(id)) { if (reelle(id)) return null; const c = CU.CARTES.find(x => x.id === id); cache.set(id, c ? CU.bati(c) : null); } return cache.get(id); };
  // les lieux réels : des milliers de bâtiments, chargés depuis unc/<id>.json (gardé dans l'app pour marcher hors ligne)
  const parRow = {}; Object.entries(UNC.A).forEach(([n, a]) => { if (!parRow[a[0]]) parRow[a[0]] = [n, a[1], a[2]]; });
  const enCours = new Map();
  const charge = id => { if (!reelle(id)) return Promise.resolve(scene(id)); if (cache.has(id)) return Promise.resolve(cache.get(id)); if (enCours.has(id)) return enCours.get(id);
    const m = reelle(id), pr = fetch('unc/' + id + '.json').then(r => { if (!r.ok) throw new Error('carte introuvable'); return r.json(); }).then(d => {
      const S = UNC.Scene({ heure: d.heure, nuages: d.nuages, graine: 1 });
      for (const [r, x, y, z, yaw, sx, sy, sz, st] of d.objets) { const a = parRow[r] || ['cubeGris', 'b', '#8a8f96']; S.objets.push({ n: a[0], r, k: a[1], col: a[2], x, y, z, yaw, pitch: 0, roll: 0, sx, sy, sz, struct: !!st, sol: a[1] === 'g' || a[1] === 'e' }); }
      d.courses.forEach(c => S.course(c.dep, c.portes, c.tours, c.nom)); S.choix(0); S.reel = m; cache.set(id, S); enCours.delete(id); return S; });
    enCours.set(id, pr); return pr; };
  const ciel = h => h < 6.2 || h > 20.6 ? ['#0b1022', '#141b38'] : h < 8 || h > 18.6 ? ['#f0a46a', '#5e6fa8'] : ['#bcd9f2', '#e9f2fa'];
  const nuit = h => h < 6.2 || h > 20.6;

  /* ---------- le plan vu du dessus ---------- */
  function plan(S, W = 640, H = 400, o = {}) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const pts = S.pts, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), m = o.marge ?? 40;
    const x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m, y1 = Math.max(...ys) + m, k = Math.min(W / (x1 - x0), H / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2;
    const X = x => ox + (x - x0) * k, Y = y => H - (oy + (y - y0) * k); // le nord en haut
    g.fillStyle = nuit(S.heure) ? '#1a1f2b' : '#d9d6cc'; g.fillRect(0, 0, W, H);
    const objs = S.objets.map(ob => [ob, UNC.boite(ob)]).filter(x => x[1]).sort((a, b) => (a[0].sol ? -1e3 : 0) + a[1].c[2] + a[1].h[2] - ((b[0].sol ? -1e3 : 0) + b[1].c[2] + b[1].h[2]));
    for (const [ob, B] of objs) { const ax = B.M[0], ay = B.M[1], hx = B.h[0], hy = B.h[1], c = B.c;
      const coin = (a, b) => [X(c[0] + ax[0] * hx * a + ay[0] * hy * b), Y(c[1] + ax[1] * hx * a + ay[1] * hy * b)];
      if (!ob.sol && ob.k !== 'l') { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); const d = Math.min(B.h[2] * k * .35, 14); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const [px, py] = coin(a, b); i ? g.lineTo(px + d, py + d) : g.moveTo(px + d, py + d); }); g.fill(); }
      if (ob.k === 'q' || ob.k === 'v') { const [px, py] = [X(ob.x), Y(ob.y)], b = UNC_ROWS[ob.r], ax2 = B.M[1]; g.strokeStyle = ob.col; g.lineWidth = Math.max(2, k * (ob.k === 'q' ? 2 : 1)); g.beginPath();
        if (ob.k === 'q') { const y0 = (b[1] - b[4]) / 100, y1 = (b[1] + b[4]) / 100; g.moveTo(X(ob.x + ax2[0] * y0), Y(ob.y + ax2[1] * y0)); g.lineTo(X(ob.x + ax2[0] * y1), Y(ob.y + ax2[1] * y1)); }
        else { const r = Math.max(B.h[0], B.h[1]) * .9; g.moveTo(X(ob.x - ax[0] * r), Y(ob.y - ax[1] * r)); g.lineTo(X(ob.x + ax[0] * r), Y(ob.y + ax[1] * r)); }
        g.stroke(); g.fillStyle = ob.col; g.beginPath(); g.arc(px, py, Math.max(3, k * 1.6), 0, 2 * P); g.fill(); continue; }
      g.fillStyle = ob.col; g.globalAlpha = ob.k === 'e' ? .85 : 1; g.beginPath();
      if ('ctnsmk'.includes(ob.k) && ob.k !== 'b') { const [px, py] = coin(0, 0); g.ellipse(px, py, Math.max(hx * k, 1.2), Math.max(hy * k, 1.2), -Math.atan2(ax[1], ax[0]), 0, 2 * P); }
      else [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const [px, py] = coin(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py); });
      g.fill(); g.globalAlpha = 1; }
    // la ligne de vol
    g.lineJoin = g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(3, k * 2.4); g.beginPath(); pts.slice(1).forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke();
    g.strokeStyle = '#ff5a2a'; g.lineWidth = Math.max(1.6, k * 1.1); g.setLineDash([k * 4, k * 3]); g.stroke(); g.setLineDash([]);
    // les portes, numérotées
    const fs = Math.max(10, Math.min(15, W / 48)); g.font = `700 ${fs}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    S.portes.forEach((p, i) => { const r = Math.max(fs * .78, 7); g.fillStyle = p.g.col; g.beginPath(); g.arc(X(p.x), Y(p.y), r, 0, 2 * P); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.fillText(i + 1, X(p.x), Y(p.y) + .5); });
    const d = S.depart; g.save(); g.translate(X(d.x), Y(d.y)); g.rotate(-d.cap); g.fillStyle = '#111'; g.fillRect(-4, -fs, 8, fs * 2); g.fillStyle = '#fff'; for (let j = 0; j < 4; j++) g.fillRect(-4 + (j % 2) * 4, -fs + j * fs / 2, 4, fs / 2); g.restore();
    if (o.titre) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, H - 34, W, 34); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `700 16px system-ui, sans-serif`; g.fillText(o.titre, 14, H - 17); }
    return cv;
  }
  const vignette = (id, W, H) => { const S = scene(id); return S ? plan(S, W, H).toDataURL('image/jpeg', .82) : ''; };

  /* ---------- l'aperçu 3D, avec survol du circuit ---------- */
  let vue = null;
  async function monte(el, S) {
    fin(); let T; try { T = await charge3D(); } catch { el.innerHTML = '<p class="g p" style="padding:20px">L’aperçu 3D n’a pas pu se charger sur cet appareil.</p>'; return; }
    el.innerHTML = ''; const W = el.clientWidth, H = el.clientHeight; const ren = new T.WebGLRenderer({ antialias: true }); ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.setSize(W, H); el.append(ren.domElement);
    const sc = new T.Scene(), [c1, c2] = ciel(S.heure); sc.background = new T.Color(c1); sc.fog = new T.Fog(c2, 260, 900);
    const cam = new T.PerspectiveCamera(60, W / H, .3, 3000); cam.up.set(0, 0, 1);
    sc.add(new T.HemisphereLight(nuit(S.heure) ? 0x8a9ad0 : 0xffffff, 0x50483c, nuit(S.heure) ? 1.25 : 1.15)); const sun = new T.DirectionalLight(nuit(S.heure) ? 0x9fb0ff : 0xffffff, nuit(S.heure) ? .55 : 1.3); sun.position.set(-300, -200, 400); sc.add(sun);
    // objets regroupés par forme et par couleur
    const geo = { b: new T.BoxGeometry(1, 1, 1), c: new T.CylinderGeometry(.5, .5, 1, 14).rotateX(P / 2), s: new T.SphereGeometry(.5, 16, 12), k: new T.ConeGeometry(.5, 1, 14).rotateX(P / 2), p: new T.ConeGeometry(.71, 1, 4).rotateZ(P / 4).rotateX(P / 2), r: new T.SphereGeometry(.62, 7, 5), tronc: new T.CylinderGeometry(.5, .5, 1, 6).rotateX(P / 2) };
    const groupes = new Map(), ajoute = (g, col, m, emis) => { const k = g + col + (emis ? 'e' : ''); if (!groupes.has(k)) groupes.set(k, { g, col, emis, l: [] }); groupes.get(k).l.push(m); };
    const M4 = (c, ax, h, kz = 1, dz = 0) => new T.Matrix4().set(ax[0][0] * h[0] * 2, ax[1][0] * h[1] * 2, ax[2][0] * h[2] * 2 * kz, c[0] + ax[2][0] * dz, ax[0][1] * h[0] * 2, ax[1][1] * h[1] * 2, ax[2][1] * h[2] * 2 * kz, c[1] + ax[2][1] * dz, ax[0][2] * h[0] * 2, ax[1][2] * h[1] * 2, ax[2][2] * h[2] * 2 * kz, c[2] + ax[2][2] * dz, 0, 0, 0, 1);
    for (const ob of S.objets) { const B = UNC.boite(ob); if (!B) continue; const { c, M, h } = B;
      if (ob.k === 't' || ob.k === 'n' || ob.k === 'm') { const ht = h[2] * 2, tr = [Math.max(h[0] * .12, .25), Math.max(h[1] * .12, .25), h[2] * (ob.k === 'n' ? .3 : .45)];
        ajoute('tronc', '#6b4b33', M4([c[0], c[1], c[2] - h[2] + tr[2]], M, tr));
        if (ob.k === 'n') ajoute('k', ob.col, M4([c[0], c[1], c[2] + h[2] * .15], M, [h[0], h[1], h[2] * .85]));
        else ajoute('s', ob.col, M4([c[0], c[1], c[2] + ht * (ob.k === 'm' ? .38 : .18)], M, [h[0] * (ob.k === 'm' ? 1 : .95), h[1] * (ob.k === 'm' ? 1 : .95), h[2] * (ob.k === 'm' ? .25 : .62)])); continue; }
      if (ob.k === 'q') { const b = UNC_ROWS[ob.r], Ht = (b[2] + b[5]) / 100 * ob.sz, y0 = (b[1] - b[4]) / 100 * ob.sy, y1 = (b[1] + b[4]) / 100 * ob.sy, ay = M[1], az = M[2];
        ajoute('b', ob.col, M4([ob.x, ob.y, ob.z + Ht / 2], M, [1.3, 1.3, Ht / 2])); const ym = (y0 + y1) / 2; ajoute('b', ob.col, M4([ob.x + ay[0] * ym, ob.y + ay[1] * ym, ob.z + Ht * .93], M, [1, (y1 - y0) / 2, 1.1])); continue; }
      if (ob.k === 'v') { const Ht = h[2] * 2, zb = c[2] - h[2], r = Math.max(h[0], h[1]) * .85, hub = [ob.x, ob.y, zb + Ht * .72];
        ajoute('c', ob.col, M4([ob.x, ob.y, zb + Ht * .36], M, [.9, .9, Ht * .36])); for (let j = 0; j < 3; j++) { const a = j * 2 * P / 3 + .4, Mb = [M[0], [M[1][0] * Math.cos(a) + M[2][0] * Math.sin(a), M[1][1] * Math.cos(a) + M[2][1] * Math.sin(a), M[1][2] * Math.cos(a) + M[2][2] * Math.sin(a)], [M[2][0] * Math.cos(a) - M[1][0] * Math.sin(a), M[2][1] * Math.cos(a) - M[1][1] * Math.sin(a), M[2][2] * Math.cos(a) - M[1][2] * Math.sin(a)]];
          ajoute('b', '#f4f4f4', M4([hub[0] + Mb[1][0] * r / 2, hub[1] + Mb[1][1] * r / 2, hub[2] + Mb[1][2] * r / 2], Mb, [.3, r / 2, .7])); } continue; }
      const g = ob.k === 'r' ? 'r' : ob.k === 'c' ? 'c' : ob.k === 's' ? 's' : ob.k === 'k' ? 'k' : ob.k === 'p' ? 'p' : 'b';
      ajoute(g, ob.col, M4(c, M, [Math.max(h[0], .03), Math.max(h[1], .03), Math.max(h[2], .03)]), ob.k === 'l'); }
    for (const { g, col, emis, l } of groupes.values()) { const mat = emis ? new T.MeshBasicMaterial({ color: col }) : new T.MeshStandardMaterial({ color: col, roughness: .85, metalness: .05, transparent: col === '#2b7fa8', opacity: col === '#2b7fa8' ? .85 : 1 });
      const im = new T.InstancedMesh(geo[g], mat, l.length); l.forEach((m, i) => im.setMatrixAt(i, m)); sc.add(im); }
    // les portes : un cadre de couleur, un anneau pour les portes rondes, un voile pour les passages invisibles
    for (const p of S.portes) { const gp = p.g, w = gp.w * p.sc, hh = gp.h * p.sc, grp = new T.Group(), mat = new T.MeshBasicMaterial({ color: gp.col, transparent: !!gp.inv, opacity: gp.inv ? .28 : 1 });
      const zc = gp.c ? p.zc : p.zc - gp.fly * p.sc + gp.oz * p.sc; // centre du cadre
      if (gp.inv) { const v = new T.Mesh(new T.PlaneGeometry(w, hh), mat); v.rotation.x = P / 2; grp.add(v); }
      else if (gp.rond) { const t = new T.Mesh(new T.TorusGeometry(Math.min(w, hh) / 2, .22 * p.sc, 8, 28), mat); t.rotation.x = P / 2; grp.add(t); if (!gp.c) { [-1, 1].forEach(s => { const pi = new T.Mesh(new T.BoxGeometry(.3, .3, zc), mat); pi.position.set(s * w * .42, 0, -zc / 2); grp.add(pi); }); } }
      else { const e = .18 * p.sc; [[0, hh / 2, w, e], [0, -hh / 2, w, e], [-w / 2, 0, e, hh], [w / 2, 0, e, hh]].forEach(([x, z, a, b]) => { const m = new T.Mesh(new T.BoxGeometry(a, e, b), mat); m.position.set(x, 0, z); grp.add(m); }); }
      grp.position.set(p.x, p.y, zc); grp.rotation.z = p.cap - P / 2; sc.add(grp); }
    // la ligne de vol et sa courbe de survol
    const pts = S.pts.slice(1).map(p => new T.Vector3(p[0], p[1], p[2])); pts.pop();
    const courbe = new T.CatmullRomCurve3(pts, true, 'centripetal'), Lc = courbe.getLength();
    sc.add(new T.Mesh(new T.TubeGeometry(courbe, Math.min(1400, pts.length * 60), .18, 6, true), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })));
    const xs = S.pts.map(p => p[0]), ys = S.pts.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, R = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * (S.reel ? 1.7 : 1);
    cam.position.set(cx - R * .48, cy - R * .62, R * .4); const ctl = new T.OrbitControls(cam, ren.domElement); ctl.target.set(cx, cy, 0); ctl.enableDamping = true; ctl.maxPolarAngle = P * .49; ctl.update();
    let survol = false, t = 0, raf = 0, avant = performance.now(); const vit = 24;
    const boucle = now => { raf = requestAnimationFrame(boucle); const dt = Math.min((now - avant) / 1000, .05); avant = now;
      if (survol) { t = (t + vit * dt / Lc) % 1; const a = courbe.getPointAt(t), b = courbe.getPointAt((t + 9 / Lc) % 1); cam.position.copy(a); cam.lookAt(b); }
      else ctl.update(); ren.render(sc, cam); };
    raf = requestAnimationFrame(boucle);
    const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }); ro.observe(el);
    vue = { el, fin() { cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose(); ren.dispose(); groupes.clear(); el.innerHTML = ''; },
      survol(on) { survol = on; ctl.enabled = !on; cam.fov = on ? 92 : 60; cam.updateProjectionMatrix(); if (!on) { cam.up.set(0, 0, 1); cam.position.set(cx - R * .48, cy - R * .62, R * .4); ctl.target.set(cx, cy, 0); } return survol; }, get enSurvol() { return survol; } };
  }
  function fin() { if (vue) { vue.fin(); vue = null; } }
  document.addEventListener('page', fin);

  /* ---------- télécharger ---------- */
  const STEAM = () => LS.get('st:steam', '');
  const nomDossier = t => 'Strate_' + t.split(' - ').map(x => x.replace(/[^A-Za-z0-9]+/g, '')).join('_');
  async function fichiersDe(S, titre) { const nom = nomDossier(titre), f = UNC.fichiers(S, nom, titre, STEAM() || '0');
    const b = await new Promise(r => plan(S, 1024, 576, { titre }).toBlob(r, 'image/jpeg', .86)), img = new Uint8Array(await b.arrayBuffer());
    return [[nom + '/' + nom + '.json', f.carte], [nom + '/' + nom + '.info', f.info], [nom + '/Thumbnail.jpg', img]]; }
  const zipper = async (lots, nom) => { const z = UNC.zip(lots.flat()); telecharge(nom, z); };
  return { scene, charge, reelle, plan, vignette, monte, fin, get vue() { return vue; }, fichiersDe, zipper, STEAM, nomDossier };
})();
