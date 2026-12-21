// Strate, par lopamplemousse. Tous droits réservés.
// Le drone en 3D, rendu comme une photo de studio : chaque pièce est modelée à ses vraies dimensions,
// avec ses matières (carbone vernis, aluminium anodisé, cuivre, circuits, silicone). Rien n'est une photo.
let T3 = null, vue3D = null; const VUES = new Set();
const charge3D = () => T3 ? Promise.resolve(T3) : import('../lib/three.js').then(m => T3 = m);
function quitte3D() { VUES.forEach(v => v.fin()); VUES.clear(); vue3D = null; }
const COUL_BAT = { Tattu: '#b8261f', CNHL: '#16171a', GNB: '#24307a', BetaFPV: '#30343a', Auline: '#0b5c46', Molicel: '#1f3f78', Samsung: '#2f4f27', 'Sony/Murata': '#4b2560' };
const COUL_HEL = ['#e0362a', '#1793cf', '#f0b400', '#7b35e8', '#22b573', '#ef5a8f', '#d9dde2', '#ff7417'];
const COUL_CLOCHE = { 'T-Motor': '#b51c25', iFlight: '#2459cc', Emax: '#2d3036', BrotherHobby: '#6a27b0', Axisflying: '#d06b10', RCinPower: '#18925c', GEPRC: '#b52040', SpeedyBee: '#d9a400', BetaFPV: '#a9aeb6', Happymodel: '#b82828', Flywoo: '#1795aa' };
const COUL_ENTRETOISE = ['#b8402a', '#2d5fd0', '#1b1d21', '#7a3cc8', '#c7962a'];

/* ---------- textures calculées ---------- */
const TEX = {};
function texCarbone(T) {
  if (TEX.carb) return TEX.carb;
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), b = document.createElement('canvas'); b.width = b.height = n; const h = b.getContext('2d');
  g.fillStyle = '#121316'; g.fillRect(0, 0, n, n); h.fillStyle = '#808080'; h.fillRect(0, 0, n, n);
  const k = 32; for (let y = 0; y < n / k; y++) for (let x = 0; x < n / k; x++) { const hor = (x + y) % 2 === 0, X = x * k, Y = y * k;
    for (let f = 0; f < 7; f++) { const o = f * k / 7 + 1; const gr = hor ? g.createLinearGradient(X, 0, X + k, 0) : g.createLinearGradient(0, Y, 0, Y + k); gr.addColorStop(0, '#16181b'); gr.addColorStop(.5, hor ? '#3a3e45' : '#262a30'); gr.addColorStop(1, '#16181b'); g.fillStyle = gr; if (hor) g.fillRect(X + 1, Y + o, k - 2, k / 7 - 1.2); else g.fillRect(X + o, Y + 1, k / 7 - 1.2, k - 2);
      h.fillStyle = hor ? '#a0a0a0' : '#909090'; if (hor) h.fillRect(X + 1, Y + o, k - 2, k / 7 - 1.6); else h.fillRect(X + o, Y + 1, k / 7 - 1.6, k - 2); } }
  const t = new T.CanvasTexture(c), bm = new T.CanvasTexture(b); for (const x of [t, bm]) { x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(3.2, 3.2); x.anisotropy = 8; } t.colorSpace = T.SRGBColorSpace;
  return TEX.carb = { t, bm };
}
/* sérigraphie blanche d'une carte : noms des pastilles, contours des composants, nom de la carte (1 px = cote / 512 mm) */
function texSerig(T, cote, traits) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), k = 512 / cote, X = x => (cote / 2 - x) * k, Z = z => (cote / 2 - z) * k; /* vue de derrière, comme le pilote : l'avant en haut */
  g.strokeStyle = g.fillStyle = '#e9ebee'; g.lineWidth = 2.2; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const t of traits) { if (t.r) { g.strokeRect(X(t.r[0] - t.r[2] / 2), Z(t.r[1] - t.r[3] / 2), t.r[2] * k, t.r[3] * k); } if (t.t) { g.font = `${t.g || 700} ${(t.h || 1.6) * k}px Archivo, sans-serif`; g.save(); g.translate(X(t.x), Z(t.z)); if (t.a) g.rotate(t.a); g.fillText(t.t, 0, 0); g.restore(); } if (t.o) { g.beginPath(); g.arc(X(t.o[0]), Z(t.o[1]), t.o[2] * k, 0, 7); g.stroke(); } }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
function texEtiquette(T, b, coul) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = coul; g.fillRect(0, 0, 1024, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#ffffff14'); gr.addColorStop(.5, '#ffffff00'); gr.addColorStop(1, '#00000030'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#ffffff12'; for (let i = 0; i < 14; i++) g.fillRect(0, 380 + i * 9, 1024, 3);
  g.fillStyle = '#fff'; g.font = '800 190px Archivo, sans-serif'; g.fillText(b.s + 'S', 50, 230);
  g.font = '700 88px Archivo, sans-serif'; g.fillText(b.mah + ' mAh', 380, 150); g.font = '500 62px Archivo, sans-serif'; g.fillText((CHIMIE[b.chimie] || '') + (b.c ? '   ' + b.c + 'C' : ''), 380, 236);
  g.font = '500 50px Archivo, sans-serif'; g.fillStyle = '#ffffffcc'; g.fillText(nb(b.s * (CHIM[b.chimie]?.nom || 3.7), 1) + ' V   ·   ' + nb(b.s * (CHIM[b.chimie]?.nom || 3.7) * b.mah / 1000, 1) + ' Wh', 50, 340);
  g.fillStyle = '#f2b705'; g.fillRect(50, 440, 120, 14);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

function construit(T, b, seul) {
  const mm = v => v / 100, G = new T.Group(), parts = {};
  const ch = P_(b, 'chassis'), mo = P_(b, 'moteur'), he = P_(b, 'helice'), el = P_(b, 'elec'), vi = P_(b, 'video'), ba = P_(b, 'batterie'), ca = P_(b, 'camera'), gps = P_(b, 'gps'), rx = P_(b, 'rx');
  const classe = ch?.classe || 'freestyle', style = ch?.style || 'truex', whoop = style === 'whoop', duct = style === 'duct';
  const helD = (he?.d || ch?.hel || 5) * 25.4, emp = ch?.emp || helD * 1.75;
  /* matières */
  const C = texCarbone(T);
  const carb = new T.MeshPhysicalMaterial({ map: C.t, bumpMap: C.bm, bumpScale: .6, roughness: .42, metalness: .1, clearcoat: 1, clearcoatRoughness: .12 }), bord = new T.MeshStandardMaterial({ color: '#2a2c30', roughness: .85, metalness: .05 });
  const anod = c => new T.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: .3, anisotropy: .7, clearcoat: .3, clearcoatRoughness: .3 });
  const acier = new T.MeshStandardMaterial({ color: '#cfd2d6', metalness: 1, roughness: .26 }), visN = new T.MeshStandardMaterial({ color: '#1c1d20', metalness: .7, roughness: .38 });
  const cuivre = new T.MeshStandardMaterial({ color: '#c27a43', metalness: 1, roughness: .32 }), or_ = new T.MeshStandardMaterial({ color: '#d9b25c', metalness: 1, roughness: .25 });
  const pcb = new T.MeshPhysicalMaterial({ color: '#0f1012', roughness: .5, metalness: .1, clearcoat: .6, clearcoatRoughness: .4 }), puce = new T.MeshStandardMaterial({ color: '#17181b', roughness: .55 });
  const plast = (c, r = .5) => new T.MeshPhysicalMaterial({ color: c, roughness: r, metalness: 0, clearcoat: .15 }), sili = c => new T.MeshStandardMaterial({ color: c, roughness: .72 });
  const tpu = new T.MeshPhysicalMaterial({ color: ['#e2541f', '#1b1d21', '#1b8fd1', '#f2b705'][(b.chassis || 'x').length % 4], roughness: .7, sheen: .4 });
  const verre = new T.MeshPhysicalMaterial({ color: '#0a1422', roughness: .04, metalness: .3, clearcoat: 1, iridescence: .6, iridescenceIOR: 1.6 });
  const noirMat = new T.MeshBasicMaterial({ color: '#070708' });
  const grp = n => (parts[n] = new T.Group(), G.add(parts[n]), parts[n]);
  const mesh = (g, m, gr = G) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; gr.add(o); return o; };
  const boite = (w, h, d, m, x = 0, y = 0, z = 0, g = G, r = 0) => { const o = mesh(r ? new T.RoundedBoxGeometry(mm(w), mm(h), mm(d), 3, mm(Math.min(r, w / 2.2, h / 2.2, d / 2.2))) : new T.BoxGeometry(mm(w), mm(h), mm(d)), m, g); o.position.set(mm(x), mm(y), mm(z)); return o; };
  const cyl = (r1, r2, h, m, x = 0, y = 0, z = 0, g = G, s = 32, ouvert = false) => { const o = mesh(new T.CylinderGeometry(mm(r1), mm(r2), mm(h), s, 1, ouvert), m, g); o.position.set(mm(x), mm(y), mm(z)); return o; };
  const vis = (x, y, z, g = G, r = 1.5, m = visN, bas) => { cyl(r * 1.85, r * 1.85, r * .9, m, x, y + (bas ? -r * .45 : r * .45), z, g, 20); cyl(r * .55, r * .55, .2, noirMat, x, y + (bas ? -r * .91 : r * .91), z, g, 6); };
  const tube = (pts, r, m, g = G) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(mm(p[0]), mm(p[1]), mm(p[2])))), 24, mm(r), 8, false), m, g);
  const plaque = (shape, ep, m, y, g, bev = .35) => { const geo = new T.ExtrudeGeometry(shape, { depth: mm(ep - bev * 2), bevelEnabled: true, bevelThickness: mm(bev), bevelSize: mm(bev), bevelSegments: 2, curveSegments: 28 }); geo.rotateX(Math.PI / 2); geo.translate(0, mm(y + ep / 2 - bev), 0); return mesh(geo, [m, bord], g); };
  const trou = (s, x, z, r) => { const p = new T.Path(); p.absarc(mm(x), mm(z), mm(r), 0, Math.PI * 2, true); s.holes.push(p); };
  const rrect = (w, d, r, x0 = 0, z0 = 0) => { const s = new T.Shape(), x = x0 - w / 2, z = z0 - d / 2; s.moveTo(mm(x + r), mm(z)); s.lineTo(mm(x + w - r), mm(z)); s.quadraticCurveTo(mm(x + w), mm(z), mm(x + w), mm(z + r)); s.lineTo(mm(x + w), mm(z + d - r)); s.quadraticCurveTo(mm(x + w), mm(z + d), mm(x + w - r), mm(z + d)); s.lineTo(mm(x + r), mm(z + d)); s.quadraticCurveTo(mm(x), mm(z + d), mm(x), mm(z + d - r)); s.lineTo(mm(x), mm(z + r)); s.quadraticCurveTo(mm(x), mm(z), mm(x + r), mm(z)); return s; };

  /* géométrie : position des moteurs selon le type de châssis */
  const ang = { squashx: [52, 128, 232, 308], deadcat: [64, 128, 232, 296] }[style] || [45, 135, 225, 315];
  const M = ang.map(a => { const r = a * Math.PI / 180; return [Math.sin(r) * emp / 2, Math.cos(r) * emp / 2]; });
  const ep = whoop ? 1.6 : classe === 'whoop' || classe === 'toothpick' ? 2.5 : emp > 300 ? 6 : emp > 160 ? 5 : 3;
  const st = mo ? stator(mo.stator) : { d: Math.max(7, helD / 6), h: 5 }, rB = st.d / 2 + 2.2, hB = st.h + 5.5, mont = Number(L_(mo?.mont)[0]) || (st.d > 20 ? 16 : 9);
  const monte = (el?.mont || (whoop ? 25.5 : 30.5)), corpsL = monte + 12, corpsP = Math.max(monte + 46, emp * .36);
  const hT = whoop ? 0 : classe === 'toothpick' ? 12 : (vi && vi.taille === 'L' ? 30 : 25) + (emp > 300 ? 6 : 0);

  /* ---------- châssis ---------- */
  const cadre = grp('chassis');
  if (whoop) {
    const coul = ['#1d1f23', '#c92e2e', '#ecedee', '#2a63c8'][(b.chassis || '').length % 4], pl = plast(coul, .45);
    plaque(rrect(28, 28, 5), 2, pl, 0, cadre, .5);
    M.forEach(([x, z]) => { const d = mesh(new T.LatheGeometry([[helD / 2 + 1, -3], [helD / 2 + 2.2, -3], [helD / 2 + 2.4, 5], [helD / 2 + 1.6, 9], [helD / 2 + .9, 9], [helD / 2 + 1, -3]].map(([r, y]) => new T.Vector2(mm(r), mm(y))), 64), pl, cadre); d.position.set(mm(x), 0, mm(z));
      const br = boite(Math.hypot(x, z) - 10, 2, 3.5, pl, x / 2, 0, z / 2, cadre, .8); br.rotation.y = Math.atan2(-z, x); });
    const can = mesh(new T.SphereGeometry(mm(15), 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: '#d8dde4', roughness: .15, transmission: .55, thickness: .3, clearcoat: 1 }), cadre); can.scale.set(1, .7, 1.15); can.position.set(0, mm(3), mm(-2));
  } else {
    /* plaque du bas : corps + 4 bras avec perçages moteur, chanfreinés */
    const wB = classe === 'toothpick' ? 7 : emp > 300 ? 20 : emp > 200 ? 13 : 10, pad = rB + 2.5;
    plaque((() => { const s = rrect(corpsL, corpsP, 6); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => trou(s, a * monte / 2, c * monte / 2, 1.6)); trou(s, 0, corpsP / 2 - 8, 2.5); trou(s, 0, -corpsP / 2 + 8, 2.5); return s; })(), ep, carb, 0, cadre);
    M.forEach(([x, z]) => { const L = Math.hypot(x, z), a = Math.atan2(z, x), s = new T.Shape(); s.moveTo(mm(6), mm(-wB * .62)); s.lineTo(mm(L - pad * .6), mm(-wB / 2)); s.absarc(mm(L), 0, mm(pad), Math.PI + .9, Math.PI - .9 + Math.PI * 2, false); s.lineTo(mm(6), mm(wB * .62)); s.lineTo(mm(6), mm(-wB * .62));
      [0, 1, 2, 3].forEach(k => trou(s, L + Math.cos(k * Math.PI / 2 + Math.PI / 4) * mont / 2, Math.sin(k * Math.PI / 2 + Math.PI / 4) * mont / 2, mont > 12 ? 1.6 : 1.1)); trou(s, L, 0, mont > 12 ? 3.2 : 2);
      if (L > 70) { const f = new T.Path(), l0 = L * .32, l1 = L * .7, ww = wB * .18; f.moveTo(mm(l0), mm(-ww)); f.lineTo(mm(l1), mm(-ww * .7)); f.absarc(mm(l1), 0, mm(ww * .7), -Math.PI / 2, Math.PI / 2, false); f.lineTo(mm(l0), mm(ww)); f.absarc(mm(l0), 0, mm(ww), Math.PI / 2, Math.PI * 1.5, false); s.holes.push(f); }
      const o = plaque(s, ep - .05, carb, -.02, cadre); o.rotation.y = -a; });
    if (duct) M.forEach(([x, z]) => { const d = mesh(new T.LatheGeometry([[helD / 2 + 1.5, -2], [helD / 2 + 3.2, -2], [helD / 2 + 3.6, helD * .12], [helD / 2 + 5.5, helD * .2], [helD / 2 + 4.2, helD * .22], [helD / 2 + 1.5, helD * .08], [helD / 2 + 1.5, -2]].map(([r, y]) => new T.Vector2(mm(r), mm(y))), 72), plast('#18191c', .55), cadre); d.position.set(mm(x), mm(ep / 2), mm(z)); });
    /* plaque du haut, entretoises, flancs de caméra */
    plaque((() => { const s = rrect(corpsL - 2, corpsP * .9, 5, 0, -2); s.holes.push(rrect(corpsL * .4, corpsP * .3, 3, 0, -2)); return s; })(), ep * .7, carb, hT, cadre);
    const cE = anod(COUL_ENTRETOISE[(b.chassis || 'a').charCodeAt(0) % COUL_ENTRETOISE.length]);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => { const x = sx * (corpsL / 2 - 4), z = sz * corpsP * .38 - 2; cyl(2.6, 2.6, hT - ep * .5, cE, x, hT / 2, z, cadre, 24); vis(x, hT + ep * .35, z, cadre, 1.5, acier); vis(x, -ep / 2, z, cadre, 1.5, acier, 1); });
    [-1, 1].forEach(sx => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(mm(26), 0); s.lineTo(mm(22), mm(hT + 5)); s.lineTo(mm(2), mm(hT + 5)); s.lineTo(0, 0); trou(s, 13, hT * .55, 1.6); const g = new T.ExtrudeGeometry(s, { depth: mm(2), bevelEnabled: true, bevelThickness: mm(.3), bevelSize: mm(.3), bevelSegments: 1 }); g.rotateY(-Math.PI / 2); const o = mesh(g, [carb, bord], cadre); o.position.set(mm(sx * (corpsL / 2 + .5) + (sx > 0 ? 2 : 0)), mm(ep / 2), mm(corpsP / 2 - 30)); });
  }
  /* ---------- moteurs et hélices ---------- */
  const motG = grp('moteurs'), helG = grp('helices'), cl = anod(COUL_CLOCHE[mo?.marque] || '#9aa0a8'), base = anod('#26282c'), aimant = new T.MeshStandardMaterial({ color: '#3b3e44', metalness: .8, roughness: .35, side: T.BackSide });
  const yM = whoop ? 1 : ep / 2, coulH = COUL_HEL[((b.helice || '').charCodeAt(2) || 0) % COUL_HEL.length];
  const matH = new T.MeshPhysicalMaterial({ color: coulH, roughness: .18, transmission: .35, thickness: .4, ior: 1.58, clearcoat: .8, clearcoatRoughness: .1 }), pale = he ? paleGeo(T, helD / 2, (he.pas || 3) / he.d, he.pales || 3, mm) : null;
  const ecrou = anod(COUL_CLOCHE[mo?.marque] || '#c7c9cd');
  parts.rot = [];
  M.forEach(([x, z], i) => {
    const m = new T.Group(); m.position.set(mm(x), mm(yM), mm(z)); motG.add(m);
    cyl(rB * .93, rB * .97, 3, base, 0, 1.5, 0, m, 40);
    const dents = new T.Group(); dents.position.y = mm(3.2); m.add(dents); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, t = boite(st.d * .22, st.h, st.d * .16, cuivre, Math.cos(a) * st.d * .32, st.h / 2, Math.sin(a) * st.d * .32, dents, .4); t.rotation.y = -a; }
    const prof = [[rB - 1.1, 0], [rB, 0], [rB, hB - 4.5], [rB - .8, hB - 3.4], [rB * .35, hB - 3.4], [rB * .35, hB - 2.6], [rB - 1.1, hB - 2.6], [rB - 1.1, 0]].map(([r, y]) => new T.Vector2(mm(r), mm(y)));
    const cloche = mesh(new T.LatheGeometry(prof, 64), cl, m); cloche.position.y = mm(4); cyl(rB - 1.1, rB - 1.1, hB - 5.5, aimant, 0, 4 + (hB - 5.5) / 2, 0, m, 40, true);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + .3, f = boite(rB * .62, 1.1, rB * .38, noirMat, Math.cos(a) * rB * .62, hB - 3.95 + 4, Math.sin(a) * rB * .62, m, .3); f.rotation.y = -a; }
    cyl(rB * .3, rB * .3, 1, cl, 0, hB + .4, 0, m, 32);
    const axe = he && String(he.fix).includes('m5') ? 2.5 : 1; cyl(axe, axe, 7, acier, 0, hB + 4, 0, m, 16);
    /* les trois fils du moteur sont posés avec le câblage, pastille par pastille */
    if (pale) { const h = new T.Group(); h.position.set(mm(x), mm(yM + hB + 1.6), mm(z)); const n = he.pales || 3; for (let k = 0; k < n; k++) { const p = new T.Mesh(pale, matH); p.rotation.y = k * Math.PI * 2 / n; p.castShadow = true; if (i % 2) p.scale.z = -1; h.add(p); }
      cyl(rB * .42, rB * .48, 5.5, matH, 0, 0, 0, h, 32); if (String(he.fix).includes('m5')) { cyl(4.4, 4.4, 4.2, ecrou, 0, 4.4, 0, h, 6); cyl(3.2, 3.2, 1, plast('#1c1d20'), 0, 6.8, 0, h, 20); } else [0, 1, 2].forEach(k => vis(Math.cos(k * 2.1) * 3.2, 2.8, Math.sin(k * 2.1) * 3.2, h, .7, acier));
      const disque = new T.Mesh(new T.RingGeometry(mm(rB * .5), mm(helD / 2), 72), new T.MeshBasicMaterial({ color: coulH, transparent: true, opacity: .14, side: T.DoubleSide, depthWrite: false })); disque.rotation.x = -Math.PI / 2; disque.visible = false; h.add(disque); h.userData = { sens: i % 2 ? 1 : -1, disque }; helG.add(h); parts.rot.push(h); }
  });
  /* ---------- électronique : ESC en bas, contrôleur de vol en haut (ou une seule carte) ---------- */
  const elG = grp('elec'), cabG = grp('cables'), lab = [], cote = monte + 5.5, y0 = whoop ? 2.6 : ep / 2 + 5, couches = el?.type === 'stack' ? 2 : 1, yE = y0, yF = y0 + (couches - 1) * 8, dessus = y => y + .8;
  const etain = new T.MeshStandardMaterial({ color: '#c3c6cb', metalness: 1, roughness: .22 }), blanc = plast('#eae6da', .45);
  const soudure = (x, y, z, r = .75) => { const s = mesh(new T.SphereGeometry(mm(r), 14, 10), etain, cabG); s.position.set(mm(x), mm(y), mm(z)); s.scale.y = .55; };
  const fil = (pts, r, c, g = cabG) => tube(pts, r, sili(c), g);
  const ic = (t, n, key, p) => lab.push({ t, n: n || '', key, p });
  for (let k = 0; k < couches; k++) { const y = y0 + k * 8, haut = k === couches - 1;
    boite(cote, 1.6, cote, pcb, 0, y, 0, elG, .8);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => cyl(2.4, 2.4, 3.2, sili('#4b2d6e'), a * monte / 2, y, c * monte / 2, elG, 16));
    { const tr = [{ o: [monte / 2, monte / 2, 2.9] }, { o: [-monte / 2, monte / 2, 2.9] }, { o: [monte / 2, -monte / 2, 2.9] }, { o: [-monte / 2, -monte / 2, 2.9] }, { t: '▲ AVANT', x: 0, z: cote / 2 - 2.4, h: 1.5 }];
      if (k === 0) { M.forEach(([x, z], i) => tr.push({ t: 'M' + [4, 3, 1, 2][i], x: Math.sign(x) * (cote / 2 - 5.2), z: Math.sign(z) * (cote / 2 - 5.4), h: 2 }, { r: [Math.sign(x) * (cote / 2 - 1.6), Math.sign(z) * (cote / 2 - 5.5), 3.2, 7.4] }));
        if (!whoop) tr.push({ t: '+', x: 4.5, z: -cote / 2 + 5.4, h: 2.6 }, { t: '−', x: -4.5, z: -cote / 2 + 5.4, h: 2.6 }, { t: (el?.escA || 45) + 'A ' + (el?.cel || '3-6') + 'S', x: 0, z: -cote / 2 + 8.5, h: 1.6, g: 600 }); }
      if (haut) { tr.push({ r: [0, 0, 8.4, 8.4] }, { t: (el?.marque || 'FC').toUpperCase(), x: 0, z: -cote / 2 + 8, h: 1.9 }, { t: el?.mcu || 'F7', x: 0, z: -cote / 2 + 10.6, h: 1.3, g: 500 });
        ['5V', 'G', 'T1', 'R1', 'T2', 'R2'].forEach((t, q) => { tr.push({ t, x: cote / 2 - 4.4, z: -cote / 2 + 3 + q * 2, h: 1.1 }, { t: ['4V5', 'G', 'T3', 'R3', 'SDA', 'SCL'][q], x: -cote / 2 + 4.6, z: -cote / 2 + 3 + q * 2, h: 1.1 }); }); }
      const sg = mesh(new T.PlaneGeometry(mm(cote - 1), mm(cote - 1)), new T.MeshStandardMaterial({ map: texSerig(T, cote - 1, tr), transparent: true, roughness: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), elG); sg.rotation.x = -Math.PI / 2; sg.position.y = mm(y + .815); sg.castShadow = false; }
    if (haut) { boite(7, 1, 7, puce, 0, y + 1.3, 0, elG, .3); { const m = mesh(new T.PlaneGeometry(mm(6.4), mm(6.4)), new T.MeshStandardMaterial({ map: texSerig(T, 6.4, [{ t: 'STM32', x: 0, z: -1.2, h: 1.1, g: 600 }, { t: el?.mcu || 'F405', x: 0, z: .4, h: 1.1, g: 600 }, { o: [-2.4, 2.2, .35] }]), transparent: true, roughness: .5, depthWrite: false }), elG); m.rotation.x = -Math.PI / 2; m.position.y = mm(y + 1.81); m.castShadow = false; } boite(3, .8, 3, puce, 5, y + 1.2, -5, elG, .2);
      boite(1, .5, 1, new T.MeshStandardMaterial({ color: '#36c2ff', emissive: '#36c2ff', emissiveIntensity: 2 }), 4, y + 1.1, 6, elG); boite(1, .5, 1, new T.MeshStandardMaterial({ color: '#43e07a', emissive: '#43e07a', emissiveIntensity: 2 }), 6, y + 1.1, 6, elG);
      for (let p = 0; p < 6; p++) { boite(1.6, .2, 1.2, or_, cote / 2 - 1.6, y + .9, -cote / 2 + 3 + p * 2, elG); boite(1.6, .2, 1.2, or_, -cote / 2 + 1.6, y + .9, -cote / 2 + 3 + p * 2, elG); } }
    if (k === 0) { /* ESC : quatre transistors par moteur, pastilles moteur aux coins, grosses pastilles batterie à l'arrière */
      for (let q = 0; q < 4; q++) for (let r = 0; r < 2; r++) boite(4.2, 1, 3.6, puce, (q % 2 ? 1 : -1) * cote * .2, y + 1.3, (q < 2 ? 1 : -1) * cote * .17 + (r ? 4.2 : 0) - 2.1, elG, .2);
      M.forEach(([x, z]) => { const sx = Math.sign(x), sz = Math.sign(z); for (let j = 0; j < 3; j++) boite(2.4, .25, 1.5, or_, sx * (cote / 2 - 1.6), y + .9, sz * (cote / 2 - 3.4 - j * 2.1), elG); });
      if (!whoop) [-1, 1].forEach(s => boite(5, .3, 3.6, or_, s * 4.5, y + .9, -cote / 2 + 2.4, elG)); }
    for (let c = 0; c < 12; c++) boite(1.1, .6, .6, plast('#c9b38a'), ((c * 37) % 17 - 8) * cote / 24, y + 1.1, ((c * 23) % 13 - 6) * cote / 18, elG); }
  ic(couches > 1 ? 'Contrôleur de vol' : 'Carte tout-en-un', el ? el.marque + ' ' + el.nom : '', 'elec', [cote / 2 + 1, dessus(yF), cote / 4]);
  if (couches > 1) { ic('ESC 4 en 1', el ? '4 variateurs, un par moteur' : '', 'elec', [-cote / 2 - 1, dessus(yE), -cote / 4]);
    /* nappe ESC → contrôleur : 8 fils dans leurs prises JST, côté avant droit */
    const xh = cote / 2 - 4, zh = cote / 2 - 5.5; boite(2.6, 1.4, 6.5, blanc, xh, yE + 1.5, zh, elG, .2); boite(2.6, 1.4, 6.5, blanc, xh, yF + 1.5, zh, elG, .2);
    for (let w = 0; w < 8; w++) { const zw = zh - 2.8 + w * .8; fil([[xh + .6, yE + 2.1, zw], [xh + 3.2, yE + 3, zw], [xh + 3.6, (yE + yF) / 2 + 1, zw], [xh + 3.2, yF + 2.9, zw], [xh + .6, yF + 2.1, zw]], .22, ['#151515', '#c0281f', '#e2c21c', '#2a6fd1', '#1f9a4a', '#f3f3f3', '#e07a1c', '#7b48c7'][w]); } }
  /* les trois fils de chaque moteur suivent le bras, sont tenus par un collier, puis soudés sur leurs pastilles */
  const nomsM = ['Moteur 4 · avant gauche', 'Moteur 3 · arrière gauche', 'Moteur 1 · arrière droit', 'Moteur 2 · avant droit'], numM = [4, 3, 1, 2];
  M.forEach(([x, z], i) => { const Lb = Math.hypot(x, z), ux = x / Lb, uz = z / Lb, px = -uz, pz = ux, sx = Math.sign(x), sz = Math.sign(z), yA = yM + .55, dS = cote * .72 + 3;
    for (let j = 0; j < 3; j++) { const o = (j - 1) * 1.05, zp = sz * (cote / 2 - 3.4 - j * 2.1), xp = sx * (cote / 2 - 1.6), at = d => [ux * d + px * o, yA, uz * d + pz * o];
      fil([[x - ux * (rB * .9) + px * o, yM + 1.4, z - uz * (rB * .9) + pz * o], at(Lb - rB - 2), at(Lb * .55), at(dS + 3), [sx * (cote / 2 + 2.6), yE + .3, zp], [xp + sx * .9, yE + 1.15, zp], [xp, yE + 1.1, zp]], .42, ['#26282c', '#30333a', '#1d1f23'][j]);
      soudure(xp, yE + 1.15, zp); }
    { const d0 = rB * .9 + 1, d1 = d0 + Math.min(14, Lb * .2); tube([[x - ux * d0, yM + 1.5, z - uz * d0], [x - ux * (d0 + d1) / 2, yM + 1.05, z - uz * (d0 + d1) / 2], [x - ux * d1, yA + .2, z - uz * d1]], 1.75, new T.MeshStandardMaterial({ color: '#16171a', roughness: .55, metalness: .1 }), cabG); }
    if (!whoop && Lb > 40) { const c = mesh(new T.TorusGeometry(mm(2.4), mm(.32), 8, 24), plast('#111214', .6), cabG); c.position.set(mm(ux * Lb * .55), mm(yA - .3), mm(uz * Lb * .55)); c.rotation.y = -Math.atan2(uz, ux) + Math.PI / 2; c.scale.set(1, .55, 1); const t_ = boite(1.6, 1.5, 2.2, plast('#111214', .6), ux * Lb * .55 + px * 2.6, yA + .4, uz * Lb * .55 + pz * 2.6, cabG, .3); t_.rotation.y = -Math.atan2(uz, ux); }
    ic('M' + numM[i], nomsM[i] + (mo ? ' · ' + mo.marque + ' ' + mo.nom : ''), 'moteurs', [x, yM + hB + 1.5, z]); });
  /* prise XT60 du drone, sa queue de cochon soudée sur l'ESC, et le condensateur sur les mêmes pastilles */
  const zX = -corpsP / 2 - 20, yX = whoop ? 2 : ep / 2 + 5.5;
  if (!whoop) { const xt = new T.Group(); xt.position.set(0, mm(yX), mm(zX)); elG.add(xt); boite(15.5, 8, 16, plast('#f2c200', .38), 0, 0, 0, xt, 1.2); boite(4, 3, 2, plast('#e0b000', .5), 0, 4.2, 4, xt, .4);
    [-1, 1].forEach(s => { fil([[s * 4.5, yE + 1.2, -cote / 2 + 2.4], [s * 4.5, yE + 3.4, -cote / 2 - 2], [s * 3.6, yX + 2, zX + 13], [s * 3.6, yX, zX + 8.6]], 1.6, s > 0 ? '#c2261f' : '#18191b'); soudure(s * 4.5, yE + 1.25, -cote / 2 + 2.4, 1.6); });
    ic('Prise XT60', 'Arrivée de la batterie sur l’ESC', 'elec', [0, yX + 4, zX]);
    if (ba && ba.s >= 4) { const zc = -cote / 2 - 13, yc = yE - 2.5; const cap = new T.Group(); cap.position.set(mm(-11), mm(yc), mm(zc)); cap.rotation.x = Math.PI / 2; elG.add(cap); cyl(4.2, 4.2, 15, plast('#111215', .35), 0, 0, 0, cap, 28); cyl(4.25, 4.25, 1.2, plast('#8a8f99', .35), 0, -3, 0, cap, 28); cyl(3.6, 3.6, .3, acier, 0, 7.6, 0, cap, 28);
      [-1, 1].forEach(s => fil([[-11 + s * 1.6, yc, zc + 7.6], [-11 + s * 1.6, yc + 1, zc + 10], [s * 4.5 - 1.2, yE + 1.3, -cote / 2 + 1.6]], .32, '#c3c6cb'));
      ic('Condensateur', 'Filtre les pointes de tension', 'elec', [-11, yc + 4, zc]); } }

  /* ---------- caméra ---------- */
  const camG = grp('camera'), camT = vi?.camI ? vi.camT : ca?.taille || (whoop ? 14 : 19), yC = whoop ? 8 : hT * .55, zC = whoop ? 9 : corpsP / 2 - 15;
  const cam = new T.Group(); cam.position.set(0, mm(yC), mm(zC)); cam.rotation.x = whoop ? -.25 : -.5; camG.add(cam);
  boite(camT, camT, camT * .85, plast('#1b1c20', .45), 0, 0, 0, cam, 1.5); const ob = cyl(camT * .34, camT * .38, camT * .55, anod('#1a1b1e'), 0, 0, camT * .62, cam, 40); ob.rotation.x = Math.PI / 2;
  const bague = cyl(camT * .36, camT * .36, camT * .12, anod(vi?.sys?.startsWith('dji') ? '#2b2d31' : '#b8402a'), 0, 0, camT * .7, cam, 40); bague.rotation.x = Math.PI / 2;
  const vr = mesh(new T.SphereGeometry(mm(camT * .27), 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.6), verre, cam); vr.rotation.x = Math.PI / 2; vr.position.z = mm(camT * .85);
  /* ---------- vidéo ---------- */
  const vG = grp('video'), zV = -(corpsP / 2) + 10; let vtx = null, antP = [];
  if (vi) { if (vi.sys === 'analog') { boite(20, 1.6, 20, pcb, 0, y0 + 13, -2, vG, .6); boite(14, 3, 12, new T.MeshStandardMaterial({ color: '#c8ccd1', metalness: 1, roughness: .4 }), 0, y0 + 15.3, -2, vG, .4); }
    else { const w = vi.taille === 'L' ? 32 : vi.taille === 'M' ? 27 : 20, h = vi.taille === 'S' ? 6 : 11, yv = whoop ? 7 : hT - h / 2 - ep * .35 - 1, corps = anod(vi.sys.startsWith('dji') ? '#2a2c30' : '#3c4048');
      boite(w, h, w + 4, corps, 0, yv, zV, vG, 2); for (let k = 0; k < 7; k++) boite(w - 6, 2.2, .9, corps, 0, yv + h / 2 + 1, zV - (w + 4) / 2 + 4 + k * ((w - 4) / 6), vG, .3);
      vtx = { w, h, yv }; }
    const ant = new T.Group(); ant.position.set(0, mm(whoop ? 8 : hT + 2), mm(-corpsP / 2 + 2)); ant.rotation.x = -.75; vG.add(ant); if (!whoop) boite(14, 6, 10, tpu, 0, 0, 0, ant, 2);
    const nA = vi.sys.startsWith('dji') || vi.sys === 'avatar' ? [-6, 6] : [0], rond = vi.sys === 'analog' || P_(b, 'antenne')?.pol === 'rhcp';
    nA.forEach(x => { ant.updateWorldMatrix(true, false); antP.push(ant.localToWorld(new T.Vector3(mm(x), 0, 0)).multiplyScalar(100).toArray()); cyl(1, 1, 30, plast('#111', .4), x, 16, 0, ant, 12); if (rond) { const t = mesh(new T.SphereGeometry(mm(8), 32, 16), plast('#c8261f', .35), ant); t.scale.y = .55; t.position.set(mm(x), mm(33), 0); } else { cyl(2.4, 2.4, 16, plast('#1d1e21', .55), x, 37, 0, ant, 16); cyl(2.4, 1.2, 2, plast('#1d1e21', .55), x, 46, 0, ant, 16); } });
  }
  cam.updateWorldMatrix(true, false); const camArr = cam.localToWorld(new T.Vector3(0, mm(-camT * .1), mm(-camT * .43))).multiplyScalar(100).toArray();
  ic('Caméra', ca ? ca.marque + ' ' + ca.nom : vi?.camI ? 'Fournie avec ' + vi.nom : '', 'camera', [0, yC + camT * .6, zC + camT * .3]);
  if (vi && vtx) { const { w, h, yv } = vtx, zAv = zV + (w + 4) / 2;
    boite(5, 2.2, 1.6, plast('#1a1b1e', .5), 0, yv - h / 4, zAv + .6, vG, .3);
    fil([camArr, [camArr[0], camArr[1] - 1, camArr[2] - 6], [0, yv - h / 4 + 2, zAv + 8], [0, yv - h / 4, zAv + 1.4]], .9, '#141517');
    const xc = -w / 2 - .7, zc = zAv - 6; boite(1.6, 2.6, 5, blanc, xc, yv - h / 4, zc, vG, .2); boite(3.2, 1.4, 6, blanc, -cote / 2 + 5, yF + 1.6, cote / 2 - 5, elG, .2);
    [0, 1, 2, 3].forEach(q => { const o = (q - 1.5) * .7; fil([[-cote / 2 + 5 + o, yF + 2.4, cote / 2 - 5], [-cote / 2 + 5 + o, yF + 6, cote / 2 - 9], [xc - 4, yv - h / 4 + o, zc + 6], [xc - 1, yv - h / 4 + o, zc]], .24, ['#151515', '#c0281f', '#e2c21c', '#2a6fd1'][q]); });
    antP.forEach((a, n) => fil([[(n ? 1 : -1) * w / 4, yv, zV - (w + 4) / 2], [(n ? 1 : -1) * w / 4, yv + 2, zV - (w + 4) / 2 - 5], [a[0], a[1] - 4, a[2] + 3], a], .55, '#2a2a2c'));
    ic('Émetteur vidéo', vi.marque + ' ' + vi.nom, 'video', [w / 2 + 1, yv + h / 2, zV]); }
  else if (vi) { const yA = y0 + 13; [0, 1, 2].forEach(q => { const o = (q - 1) * 1.2; fil([[-6 + o, yA + .8, 6], [-6 + o, yA - 2, 9], [-cote / 2 + 3 + o, yF + 1.1, cote / 2 - 3]], .25, ['#e2c21c', '#c0281f', '#151515'][q]); });
    [0, 1, 2].forEach(q => { const o = (q - 1) * 1.2; fil([camArr.map((v, i) => v + (i === 0 ? o : 0)), [camArr[0] + o, camArr[1] - 3, camArr[2] - 6], [cote / 2 - 3 + o, yF + 3, cote / 2 - 1], [cote / 2 - 3 + o, yF + 1.1, cote / 2 - 3]], .25, ['#e2c21c', '#c0281f', '#151515'][q]); });
    antP.forEach(a => fil([[0, yA, -12], [0, yA + 4, -18], [a[0], a[1] - 4, a[2] + 3], a], .55, '#2a2a2c'));
    ic('Émetteur vidéo', vi.marque + ' ' + vi.nom, 'video', [10, yA + 2, -2]); }
  if (vi && antP.length) ic('Antenne vidéo', P_(b, 'antenne') ? P_(b, 'antenne').nom : '', 'video', [antP[0][0], antP[0][1] + 28, antP[0][2] - 20]);
  /* ---------- récepteur : antennes en T dans leurs tubes ---------- */
  const rG = grp('rx'), rxP = [cote / 2 - 6, ep / 2 + 2.2, -cote / 2 - 8], rxBases = [];
  if (rx && !whoop) { boite(11, 3, 15, new T.MeshPhysicalMaterial({ color: '#2a63c8', roughness: .3, transmission: .35, thickness: .5, clearcoat: .8 }), rxP[0], rxP[1], rxP[2], rG, 1);
    boite(1, .5, 1, new T.MeshStandardMaterial({ color: '#43e07a', emissive: '#43e07a', emissiveIntensity: 2 }), rxP[0] - 2, rxP[1] + 1.7, rxP[2] + 3, rG);
    [0, 1, 2, 3].forEach(q => { const o = (q - 1.5) * .7; fil([[rxP[0] + o, rxP[1] + 1, rxP[2] + 7.5], [rxP[0] + o + 2, rxP[1] + 3, rxP[2] + 11], [cote / 2 + 1.5, yF + 1, -cote / 2 + 3 + q * 2], [cote / 2 - 1.6, yF + 1.1, -cote / 2 + 3 + q * 2]], .22, ['#151515', '#c0281f', '#f3f3f3', '#e2c21c'][q]); soudure(cote / 2 - 1.6, yF + 1.15, -cote / 2 + 3 + q * 2, .55); });
    ic('Récepteur radio', rx.marque + ' ' + rx.nom, 'rx', [rxP[0], rxP[1] + 2.5, rxP[2]]); }
  if ((rx || el?.rx) && !whoop) [-1, 1].forEach(s => { const g = new T.Group(); g.position.set(mm(s * (corpsL / 2 - 4)), mm(hT * .5), mm(-corpsP * .38)); g.rotation.set(-.6, 0, s * .55); rG.add(g); rxBases.push([s * (corpsL / 2 - 4), hT * .5, -corpsP * .38]); cyl(1.3, 1.3, 30, plast('#f1f1f1', .6), 0, 15, 0, g, 10); cyl(.5, .5, 22, plast('#d9b25c', .4), 0, 30, 0, g, 8).rotation.z = Math.PI / 2; });
  rxBases.forEach((a, n) => { const d = rx ? [rxP[0] + (n ? 2 : -2), rxP[1], rxP[2] - 7.5] : [cote / 2 - 2, yF + 1, -cote / 2 + 1]; fil([d, [d[0], d[1] + 1.5, d[2] - 4], [a[0] * .7, a[1] - 3, a[2] + 2], a], .4, '#2a2a2c'); });
  if (rxBases.length) ic('Antennes radio', 'Dans leurs tubes, en V', 'rx', [rxBases[1][0] + 4, rxBases[1][1] + 18, rxBases[1][2] - 8]);
  /* ---------- batterie, sangle, prise ---------- */
  const bG = grp('batterie');
  if (ba) { const vol = ba.poids / (ba.chimie === 'liion' ? 2.2 : 1.95), L = Math.cbrt(vol * 2.6) * 10 * 1.15, w = L / 2.1, h = vol * 1000 / (L * w), etiq = texEtiquette(T, ba, COUL_BAT[ba.marque] || '#2b2e33');
    const etiqH = etiq.clone(); etiqH.center.set(.5, .5); etiqH.rotation = Math.PI; etiqH.needsUpdate = true; const mlabH = new T.MeshPhysicalMaterial({ map: etiqH, roughness: .38, clearcoat: .6, clearcoatRoughness: .2 }), mlab = new T.MeshPhysicalMaterial({ map: etiq, roughness: .38, clearcoat: .6, clearcoatRoughness: .2 }), cote_ = plast(COUL_BAT[ba.marque] || '#2b2e33', .45);
    const yb = whoop ? -h / 2 - 3 : hT + ep * .35 + h / 2 + 2; boite(w, h, L, [cote_, cote_, mlabH, cote_, mlab, cote_], 0, yb, -2, bG, Math.min(3, h / 3));
    if (!whoop) { boite(w + .6, 1.5, L * .7, sili('#151618'), 0, yb - h / 2 - .75, -2, bG, .5); const sg = new T.MeshStandardMaterial({ color: '#141518', roughness: .8 });
      boite(w + 2.6, .9, 20, sg, 0, yb + h / 2 + .45, -2, bG, .3); boite(.9, h + 3, 20, sg, w / 2 + 1, yb - 1, -2, bG); boite(.9, h + 3, 20, sg, -w / 2 - 1, yb - 1, -2, bG); boite(w * .5, 2.2, 6, plast('#c8261f', .4), 0, yb + h / 2 + 1.4, -2, bG, .6);
      const zr = -2 - L / 2, zF = zX - 8 - 7.75; boite(15.5, 8, 15.5, plast('#f2c200', .38), 0, yX, zF, bG, 1.2);
      [-1, 1].forEach(sg => { tube([[sg * 3, yb - h / 3, zr + .5], [sg * 3, yb - h / 3, zr - 6], [sg * 3.6, yX + 6, zF - 14], [sg * 3.6, yX, zF - 7.75]], 1.7, sili(sg > 0 ? '#c2261f' : '#18191b'), bG); });
      tube([[-w / 2 + 3, yb + h / 3, -2 - L / 2 + .5], [-w / 2 + 2, yb + h / 2 + 3, -2 - L / 2 - 6]], .9, sili('#dfe0e2'), bG); boite(4 + ba.s * 2.5, 3, 5, plast('#f4f1e8', .4), -w / 2 + 2, yb + h / 2 + 3, -2 - L / 2 - 9, bG, .5); }
    ic('Batterie', ba.marque + ' ' + ba.nom, 'batterie', [0, yb + h / 2 + 2, -2]); }
  /* ---------- GPS et caméra action ---------- */
  const aG = grp('accessoires');
  if (gps) { const g = new T.Group(); g.position.set(0, mm(hT + ep), mm(-corpsP * .34)); aG.add(g); boite(18, 6, 18, plast('#f2f3f5', .35), 0, 3, 0, g, 2); boite(12, 1, 12, plast('#b49a63', .4), 0, 6.3, 0, g, .5);
    const zg = -corpsP * .34, zo = -2 - corpsP * .15 + 3; [0, 1, 2, 3].forEach(q => { const o = (q - 1.5) * .7; fil([[o, hT + ep + 1, zg + 9], [o, hT + ep + 1.2, zo], [o - 4, hT - 2, zo + 2], [-cote / 2 + 1.6, yF + 3, -cote / 2 + 3 + q * 2 + 4], [-cote / 2 + 1.6, yF + 1.1, -cote / 2 + 3 + q * 2]], .22, ['#151515', '#c0281f', '#f3f3f3', '#e2c21c'][q]); soudure(-cote / 2 + 1.6, yF + 1.15, -cote / 2 + 3 + q * 2, .55); });
    ic('GPS', gps.marque + ' ' + gps.nom, 'accessoires', [0, hT + ep + 8, zg]); }
  const action = (b.acc || []).find(a => ['gopro', 'nakedcam', 'insta'].includes(a));
  if (action && ba && !whoop) { const s = action === 'gopro' ? [62, 44, 33] : [34, 26, 26], g = new T.Group(); g.position.set(0, mm(hT + ep + 46 + s[1] / 2), mm(emp * .1)); g.rotation.x = -.3; aG.add(g);
    boite(s[0] * .7, 8, s[2], tpu, 0, -s[1] / 2 - 4, 0, g, 2); boite(s[0], s[1], s[2], plast('#16171a', .5), 0, 0, 0, g, 4); const l = cyl(s[1] * .3, s[1] * .32, 6, anod('#111215'), s[0] * .2, 0, s[2] / 2 + 3, g, 40); l.rotation.x = Math.PI / 2; const v = mesh(new T.CircleGeometry(mm(s[1] * .22), 40), verre, g); v.position.set(mm(s[0] * .2), 0, mm(s[2] / 2 + 6.1)); }
  if (ch) ic('Châssis', ch.marque + ' ' + ch.nom, 'chassis', [M[3][0] * .62, ep / 2 + 1, M[3][1] * .62]);
  if (he && M[0]) ic('Hélices', he.marque + ' ' + he.nom, 'helices', [M[0][0] + helD * .32, yM + hB + 3, M[0][1] + helD * .12]);
  parts.ecl = { cables: [0, 0, 0], chassis: [0, 0, 0], moteurs: [0, .35, 0], helices: [0, 1.1, 0], elec: [0, .6, 0], camera: [0, .25, .6], video: [0, .5, -.6], rx: [0, .9, -.35], batterie: [0, 1.7, 0], accessoires: [0, 2.3, 0] };
  if (seul) { const garde = { moteur: ['moteurs'], helice: ['helices'], chassis: ['chassis'], elec: ['elec'], esc: ['elec'], rx: ['rx'], video: ['video', 'camera'], camera: ['camera'], batterie: ['batterie'] }[seul] || [];
    for (const [k, g] of Object.entries(parts)) if (g && g.isObject3D) g.visible = garde.includes(k);
    let cible = parts[garde[0]]; if (seul === 'moteur' || seul === 'helice') { cible.children.forEach((c, i) => c.visible = !i); const c0 = cible.children[0]; if (c0) { c0.position.x = 0; c0.position.z = 0; cible = c0; } }
    if (seul === 'helice') { cible.position.y = mm(2); }
    const bx = new T.Box3(); garde.forEach(k => parts[k] && bx.expandByObject(seul === 'moteur' || seul === 'helice' ? cible : parts[k])); const c = bx.getCenter(new T.Vector3()); G.position.set(-c.x, -bx.min.y + mm(1), -c.z); const sz = bx.getSize(new T.Vector3());
    return { G, parts: { ...parts, ecl: {}, rot: [] }, taille: Math.max(sz.x, sz.z, sz.y, .05) }; }
  const box = new T.Box3().setFromObject(G); G.position.y = -box.min.y + mm(1); return { G, parts, lab, taille: Math.max(box.max.x - box.min.x, box.max.z - box.min.z, .3) };
}
/* une pale : profil arrondi, vrillée selon le pas */
function paleGeo(T, R, pd, n, mm) {
  const s = new T.Shape(), c = R * (n >= 5 ? .19 : n === 4 ? .21 : n === 3 ? .245 : .2), r0 = R * .13;
  s.moveTo(mm(r0), mm(-c * .28)); s.bezierCurveTo(mm(R * .4), mm(-c * .78), mm(R * .82), mm(-c * .62), mm(R * .99), mm(-c * .12)); s.quadraticCurveTo(mm(R * 1.01), mm(c * .1), mm(R * .95), mm(c * .3)); s.bezierCurveTo(mm(R * .72), mm(c * .55), mm(R * .4), mm(c * .52), mm(r0), mm(c * .32)); s.lineTo(mm(r0), mm(-c * .28));
  const ep = R * .016 + .45, g = new T.ExtrudeGeometry(s, { depth: mm(ep * .4), bevelEnabled: true, bevelThickness: mm(ep * .3), bevelSize: mm(Math.min(c * .08, .8)), bevelSegments: 3, curveSegments: 24 }); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.max(x, 1e-4), a = Math.atan(pd * mm(R) / (Math.PI * r)) * .62; p.setXYZ(i, x, y * Math.cos(a) - z * Math.sin(a) + x * .02, y * Math.sin(a) + z * Math.cos(a)); }
  g.computeVertexNormals(); return g;
}
async function monte3D(el, b, o = {}) {
  if (!o.seul) { if (vue3D) { vue3D.fin(); VUES.delete(vue3D); vue3D = null; } } if (!el) return; let T; try { T = await charge3D(); } catch { const a = el.querySelector('.att'); if (a) a.textContent = 'La vue 3D n’a pas pu se charger sur cet appareil.'; return; }
  if (!el.isConnected) return; el.querySelector('.att')?.remove();
  let R; try { R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!o.capture, powerPreference: 'high-performance' }); } catch { el.insertAdjacentHTML('beforeend', '<div class="att">La 3D n’est pas disponible sur cet appareil (WebGL désactivé).</div>'); return; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = T.SRGBColorSpace; el.prepend(R.domElement);
  const S = new T.Scene(), pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new T.RoomEnvironment(), .03).texture; S.environmentIntensity = .85;
  const C = new T.PerspectiveCamera(28, 1, .01, 100), ctl = new T.OrbitControls(C, R.domElement); ctl.enableDamping = true; ctl.enablePan = false; ctl.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches && o.tourne !== false; ctl.autoRotateSpeed = .6; ctl.maxPolarAngle = Math.PI * .49;
  const sol = new T.Mesh(new T.CircleGeometry(30, 64), new T.ShadowMaterial({ opacity: .26 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; S.add(sol);
  const cle = new T.DirectionalLight('#fff6ea', 2.6); cle.position.set(2.5, 6, 3); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); cle.shadow.radius = 8; cle.shadow.bias = -.0004; cle.shadow.normalBias = .01;
  const contre = new T.DirectionalLight('#dfe8ff', 1.4); contre.position.set(-4, 3, -4); S.add(cle, contre, new T.HemisphereLight('#ffffff', '#6d7178', .45));
  let D3 = null, ecl = 0, eclV = 0, tourne = !!o.helices, raf = 0, vivant = true;
  /* noms des pièces : une étiquette par pièce, reliée à son point exact sur le drone */
  /* noms des pièces : en deux colonnes sur les bords, chacun relié par un trait au point exact de sa pièce */
  const labs = !o.seul && o.noms !== false ? el.appendChild(Object.assign(document.createElement('div'), { className: 'labs3' })) : null, V3 = new T.Vector3(), NS = 'http://www.w3.org/2000/svg';
  const nomsVus = () => V.lab3 ?? el.clientWidth >= 560;
  let traits = null, nbI = 0, caches = []; const RC = new T.Raycaster(), visibleVrai = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  const metLabs = () => { if (!labs) return; labs.hidden = !nomsVus(); labs.innerHTML = `<svg class="traits3" aria-hidden="true"></svg>` + (D3.lab || []).map(l => `<span class="lab3" title="${esc(l.n)}"><b>${esc(/^M\d$/.test(l.t) ? 'Moteur ' + l.t.slice(1) : l.t)}</b>${l.n ? `<i>${esc(/^M\d$/.test(l.t) ? l.n.split(' · ')[1] : l.n.length > 28 ? l.n.slice(0, 27) + '…' : l.n)}</i>` : ''}</span>`).join('');
    traits = labs.firstChild; (D3.lab || []).forEach(() => { const g = document.createElementNS(NS, 'g'); g.innerHTML = '<polyline fill="none"/><circle r="3"/>'; traits.appendChild(g); }); };
  const pose = b2 => { if (D3) S.remove(D3.G); D3 = construit(T, b2, o.seul); S.add(D3.G); metLabs(); const t = D3.taille, sc = cle.shadow.camera; sc.left = sc.bottom = -t * 1.3; sc.right = sc.top = t * 1.3; sc.near = .1; sc.far = 20; sc.updateProjectionMatrix(); if (!pose.ok) { C.position.set(t * 1.15, t * .62, t * 1.3); ctl.target.set(0, t * .12, 0); pose.ok = 1; } ctl.minDistance = t * .22; ctl.maxDistance = t * 5; };
  pose(b);
  const taille = () => { const w = el.clientWidth, h = el.clientHeight; R.setSize(w, h, false); C.aspect = w / Math.max(1, h); C.updateProjectionMatrix(); };
  const ro = new ResizeObserver(taille); ro.observe(el); taille();
  let visible = true; const io = new IntersectionObserver(e => visible = e[0].isIntersecting); io.observe(el);
  const boucle = () => { if (!vivant) return; raf = requestAnimationFrame(boucle); if (!visible) return; ctl.update(); eclV += (ecl - eclV) * .12;
    for (const [k, d] of Object.entries(D3.parts.ecl)) { const g = D3.parts[k]; if (g) g.position.set(d[0] * eclV * D3.taille * .5, d[1] * eclV * D3.taille * .5, d[2] * eclV * D3.taille * .5); }
    for (const h of D3.parts.rot) { const dq = h.userData.disque; if (tourne) { h.rotation.y += h.userData.sens * .9; dq.visible = true; h.children.forEach(c => c !== dq && (c.visible = false)); } else if (dq.visible) { dq.visible = false; h.children.forEach(c => c !== dq && (c.visible = true)); } }
    if (D3.parts.cables) D3.parts.cables.visible = eclV < .04;
    if (labs && labs.hidden === nomsVus()) labs.hidden = !nomsVus();
    if (labs && !labs.hidden && traits) { const w = el.clientWidth, h = el.clientHeight, ls = labs.querySelectorAll('.lab3'), gs = traits.children, pts = [], pas_ = w < 600 ? 22 : 34, marge = w < 600 ? 8 : 12;
      (D3.lab || []).forEach((l, i) => { const g = D3.parts[l.key]; V3.set(l.p[0] / 100, l.p[1] / 100, l.p[2] / 100); if (g) V3.add(g.position); V3.add(D3.G.position); V3.project(C);
        const ok = V3.z < 1 && Math.abs(V3.x) < 1.02 && Math.abs(V3.y) < 1.02; pts.push({ i, ok, x: (V3.x + 1) / 2 * w, y: (1 - V3.y) / 2 * h }); });
      for (const cote of [0, 1]) { const l = pts.filter(p => p.ok && (p.x >= w / 2) === !!cote).sort((a, b) => a.y - b.y); let y = cote ? 66 : 22;
        l.forEach(p => { p.ly = Math.max(p.y, y); y = p.ly + pas_; }); let dep = y - pas_ - (h - 40); for (let k = l.length - 1; k >= 0 && dep > 0; k--) { const lim = k < l.length - 1 ? l[k + 1].ly - pas_ : h - 40; if (l[k].ly > lim) l[k].ly = lim; }
        l.forEach(p => { const e = ls[p.i], gx = gs[p.i]; e.style.visibility = ''; gx.style.visibility = ''; e.classList.toggle('d', !!cote); const lx = cote ? w - marge : marge;
          e.style.transform = `translate(${lx.toFixed(1)}px,${p.ly.toFixed(1)}px)`; const bx = cote ? lx - e.offsetWidth - 6 : lx + e.offsetWidth + 6;
          gx.firstChild.setAttribute('points', `${bx.toFixed(1)},${p.ly.toFixed(1)} ${(bx + (cote ? -14 : 14)).toFixed(1)},${p.ly.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`); gx.lastChild.setAttribute('cx', p.x.toFixed(1)); gx.lastChild.setAttribute('cy', p.y.toFixed(1)); }); }
      pts.filter(p => !p.ok).forEach(p => { ls[p.i].style.visibility = 'hidden'; gs[p.i].style.visibility = 'hidden'; });
      /* une pièce cachée derrière une autre garde son nom, en plus discret */
      if (nbI++ % 24 === 0) { caches = (D3.lab || []).map(l => { const g = D3.parts[l.key]; const P = new T.Vector3(l.p[0] / 100, l.p[1] / 100, l.p[2] / 100); if (g) P.add(g.position); P.add(D3.G.position); const d = P.distanceTo(C.position); RC.set(C.position, P.clone().sub(C.position).normalize()); RC.far = d; const h = RC.intersectObject(D3.G, true).find(x => visibleVrai(x.object)); return !!h && h.distance < d - .006; });
        caches.forEach((c, i) => { ls[i]?.classList.toggle('cache', c); gs[i]?.classList.toggle('cache', c); }); } }
    R.render(S, C); };
  boucle();
  const v = { maj: b2 => pose(b2), eclate: v => ecl = v ? 1 : 0, helices: v => tourne = v, noms: () => { if (labs) labs.hidden = !nomsVus(); }, nomsVus: () => nomsVus(), cam: () => ({ C, ctl }), rendu: () => { R.render(S, C); return R.domElement.toDataURL('image/png'); },
    fin() { vivant = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); ctl.dispose(); R.dispose(); pm.dispose(); R.domElement.remove(); labs?.remove(); } };
  el.querySelector('[data-a="v3:noms"]')?.setAttribute('aria-pressed', nomsVus());
  VUES.add(v); if (!o.seul) vue3D = v; return v;
}
