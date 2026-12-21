// Strate, par lopamplemousse. Tous droits réservés.
// Modèle physique d'un multirotor : air, hélice, moteur, ESC, batterie. Tout est calculé, rien n'est tiré d'un tableau tout fait.
const G0 = 9.80665;
/* air : la poussée suit la densité. Chaud, en altitude ou humide = moins d'air = moins de poussée */
function densiteAir(tC = 15, altM = 0, hum = 50) {
  const T = tC + 273.15, p = 101325 * Math.pow(1 - 2.25577e-5 * altM, 5.25588);
  const psat = 6.1078 * Math.pow(10, 7.5 * tC / (tC + 237.3)) * 100, pv = hum / 100 * psat;
  return (p - pv) / (287.058 * T) + pv / (461.495 * T);
}
/* stator « 2207.5 » : 22 mm de diamètre, 7,5 mm de haut */
const stator = s => { const t = String(s); return { d: +t.slice(0, 2), h: +t.slice(2) }; };
function paramsMoteur(m) {
  const { d, h } = stator(m.stator), vol = Math.PI * (d / 2) ** 2 * h, kv = m.kv;
  return { kv, vol, Rm: 0.065 * (1950 / kv) ** 2 * (2661 / vol) ** 1.75, I0: 1.1 * Math.pow(vol / 2661, 0.7) * Math.pow(kv / 1950, 0.45) + 0.03, imax: m.imax || 30 };
}
/* hélice : coefficients de poussée et de puissance, selon le rapport pas/diamètre et le nombre de pales */
const PALES_T = { 2: 1, 3: 1.32, 4: 1.5, 5: 1.64, 6: 1.74 }, PALES_P = { 2: 1, 3: 1.42, 4: 1.75, 5: 2, 6: 2.2 };
function paramsHelice(p, carene) {
  const pd = p.pas / p.d, b = PALES_T[p.pales] ? p.pales : 3;
  return { D: p.d * 0.0254, pas: p.pas * 0.0254, Ct: 0.145 * Math.pow(pd, 0.5) * PALES_T[b] * (carene ? 1.12 : 1), Cp: 0.088 * Math.pow(pd, 1.2) * PALES_P[b] };
}
/* batterie : tension par élément et résistance interne */
const CHIM = { lipo: { plein: 4.2, nom: 3.7, vide: 3.5, util: 0.8 }, lihv: { plein: 4.35, nom: 3.8, vide: 3.5, util: 0.8 }, liion: { plein: 4.2, nom: 3.6, vide: 3.0, util: 0.85 } };
function paramsBatterie(b) {
  const c = CHIM[b.chimie] || CHIM.lipo, Ah = b.mah / 1000, ri = b.chimie === 'liion' ? 0.018 * Math.pow(4.5 / Ah, 0.85) : 0.0055 * Math.pow(1.3 / Ah, 0.9) * Math.pow(120 / (b.c || 100), 0.35);
  return { s: b.s, Ah, ri: ri * b.s, ...c, imaxC: Ah * (b.c || 10) };
}
/* un moteur et son hélice à une tension donnée : on cherche la vitesse où le couple du moteur égale celui de l'hélice */
function pointMoteur(M, P, V, rho) {
  const kvr = M.kv * 2 * Math.PI / 60, kt = 1 / kvr;
  const f = w => { const I = Math.max(0, (V - w / kvr) / M.Rm), Qm = Math.max(0, I - M.I0) * kt, n = w / (2 * Math.PI), Qp = P.Cp * rho * n * n * P.D ** 5 / (2 * Math.PI); return Qm - Qp; };
  let a = 0, b = kvr * V; for (let i = 0; i < (pointMoteur.it || 60); i++) { const c = (a + b) / 2; if (f(c) > 0) a = c; else b = c; }
  const w = (a + b) / 2, n = w / (2 * Math.PI), I = Math.max(0, (V - w / kvr) / M.Rm);
  return { rpm: n * 60, I, T: P.Ct * rho * n * n * P.D ** 4, Pm: P.Cp * rho * n ** 3 * P.D ** 5, Pe: V * I };
}
/* tout le drone à un gaz donné (0 à 1) : la batterie baisse sous la charge, on itère */
function pointDrone(X, gaz, vCell) {
  const B = X.B, Voc = B.s * vCell; let Vb = Voc, r;
  for (let k = 0; k < (pointMoteur.it ? 4 : 8); k++) { r = pointMoteur(X.M, X.P, Vb * gaz * 0.985, X.rho); const Ib = X.n * r.Pe / (0.95 * Vb) + X.aux; Vb = Math.max(B.s * 2.8, Voc - Ib * B.ri); r.Ib = Ib; }
  r.Vb = Vb; r.Ttot = r.T * X.n; return r;
}
/* vitesse maxi : à plein gaz, le drone penche jusqu'à ce que la poussée ne compense plus que son poids et la traînée */
function vitesseMax(X, plein) {
  const W = X.masse * G0, T0 = plein.Ttot, vp = plein.rpm / 60 * X.P.pas * 1.1, cda = X.cda;
  let a = 0, b = vp; for (let i = 0; i < 50; i++) { const v = (a + b) / 2, T = T0 * Math.max(0, 1 - Math.pow(v / vp, 1.6)), Dr = 0.5 * X.rho * cda * v * v; if (T * T > W * W + Dr * Dr) a = v; else b = v; }
  const v = (a + b) / 2; return { v, angle: Math.atan2(0.5 * X.rho * cda * v * v, W) * 180 / Math.PI, vp };
}
/* styles de vol : la consommation moyenne comparée au vol stationnaire */
const STYLES = { calme: ['Balade, stationnaire', 1.2], cine: ['Cinéma, plans doux', 1.7], freestyle: ['Freestyle', 3.4], course: ['Course', 4.3], croisiere: ['Croisière long range', 1.45] };
/* masse totale, avec câbles et visserie */
function masseBuild(b) { let m = 0; const ajoute = (id, k = 1) => { const p = PIECE[id] || (b.perso || {})[id]; if (p && p.poids) m += p.poids * k; };
  ajoute(b.chassis); ajoute(b.moteur, 4); ajoute(b.helice, 4); ajoute(b.elec); if (b.esc) ajoute(b.esc); ajoute(b.video); ajoute(b.camera); ajoute(b.rx); ajoute(b.antenne); ajoute(b.gps); (b.acc || []).forEach(a => ajoute(a));
  const sansBat = m + (PIECE[b.chassis]?.poids || 60) * 0.08 + 2; return { sansBat, total: sansBat + (PIECE[b.batterie]?.poids || 0) + (b.charge || 0) };
}
function analyse(b, o = {}) {
  const ch = PIECE[b.chassis], mo = PIECE[b.moteur], he = PIECE[b.helice], ba = PIECE[b.batterie];
  if (!mo || !he || !ba) return null;
  const rho = densiteAir(o.t ?? 15, o.alt ?? 100, o.hum ?? 50), carene = ch?.style === 'duct' || ch?.classe === 'tinywhoop' || ch?.classe === 'whoop';
  const ms = masseBuild({ ...b, charge: o.charge || 0 }), B = paramsBatterie(ba);
  const emp = ch?.emp || he.d * 45, cda = 0.0118 * Math.pow(emp / 225, 1.8) * (carene ? 1.9 : 1) + (o.charge ? 0.002 * Math.sqrt(o.charge / 100) : 0) + (ba.poids / 250) * 0.003;
  const X = { M: paramsMoteur(mo), P: paramsHelice(he, carene), B, rho, n: 4, aux: (PIECE[b.video]?.sys?.startsWith('dji') ? 0.45 : 0.25) * 12 / (B.s * 3.8), masse: ms.total / 1000, cda };
  const vN = B.nom + 0.05, plein = pointDrone(X, 1, vN), pleinF = pointDrone(X, 1, B.plein), W = X.masse * G0;
  pointMoteur.it = o.rapide ? 28 : 0; let a = 0, c = 1; for (let i = 0; i < (o.rapide ? 16 : 40); i++) { const g = (a + c) / 2; if (pointDrone(X, g, vN).Ttot < W) a = g; else c = g; }
  const gh = (a + c) / 2, hov = pointDrone(X, gh, vN), courbe = [];
  if (!o.rapide) for (let g = 0; g <= 1.0001; g += 0.05) { const r = pointDrone(X, g, vN); courbe.push({ g, T: r.Ttot / G0 * 1000, I: r.Ib, eff: r.Pe > 0 ? r.T / G0 * 1000 / r.Pe : 0 }); }
  const vmax = vitesseMax(X, plein), cap = B.Ah * B.util * 60;
  const temps = Object.fromEntries(Object.entries(STYLES).map(([k, [, f]]) => [k, cap / Math.min(hov.Ib * f, plein.Ib * 0.92)]));
  const twr = plein.Ttot / W, Tg = plein.Ttot / G0 * 1000;
  const chargeMax = Math.max(0, Tg / 2 - ms.total), chargeLimite = Math.max(0, Tg / 1.4 - ms.total);
  const tip = Math.PI * he.d * 0.0254 * pleinF.rpm / 60, son = 331.3 * Math.sqrt(1 + (o.t ?? 15) / 273.15);
  const escA = PIECE[b.elec]?.escA || PIECE[b.esc]?.escA || null;
  pointMoteur.it = 0;
  return { rho, masse: ms.total, masseSansBat: ms.sansBat, gh, hov, plein, pleinF, twr, Tg, vmax, temps, cap, courbe, chargeMax, chargeLimite, tip, mach: tip / son, B, X, escA,
    cPic: pleinF.Ib, cBat: B.imaxC, rpmVide: mo.kv * B.s * B.plein, effHov: hov.T / G0 * 1000 / Math.max(1, hov.Pe), wh: B.s * B.nom * B.Ah, carene };
}
