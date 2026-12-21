// Strate, par lopamplemousse. Tous droits réservés.
// Cahier des charges : on décrit le drone voulu, Strate essaie toutes les combinaisons compatibles et garde les meilleures.
const USAGES = {
  interieur: ['Dans la maison', ['tinywhoop', 'whoop'], 'calme'], proche: ['Dehors, près des gens', ['cinewhoop', 'tinywhoop', 'whoop', 'micro'], 'cine'],
  freestyle: ['Freestyle', ['freestyle', 'micro', 'toothpick'], 'freestyle'], course: ['Course', ['race', 'freestyle'], 'course'],
  cine: ['Images de cinéma', ['cinewhoop', 'freestyle', 'longrange', 'cinelifter'], 'cine'], lr: ['Voler loin et longtemps', ['longrange', 'micro', 'freestyle'], 'croisiere'],
  lourd: ['Porter une charge lourde', ['cinelifter', 'xclass', 'longrange'], 'cine'],
};
const PRIOS = { equilibre: 'Équilibre', autonomie: 'Temps de vol', vitesse: 'Vitesse', leger: 'Légèreté', prix: 'Petit prix', nerveux: 'Nervosité' };
const CDC0 = { usage: 'freestyle', poidsMax: '', charge: 0, vitesse: '', temps: '', budget: '', video: 'tout', carene: 0, gps: 0, radio: '', lunettes: '', helMax: '', liion: 1, prio: 'equilibre', alt: 100, t: 15 };
const CDC = () => D.cdc ||= { ...CDC0 };
function vueCahier() {
  const c = CDC(), R = V.cdcR;
  const sel = (n, l, v) => `<select data-ch="cdc:${n}">${l.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const champ = (n, t, u, ph = '') => `<div><label for="cdc-${n}">${t}${u ? ` (${u})` : ''}</label><input id="cdc-${n}" inputmode="decimal" data-in="cdc:${n}" value="${esc(c[n] ?? '')}" placeholder="${esc(ph)}"></div>`;
  return `<h2>Décris le drone que tu veux</h2><p class="g" style="margin:6px 0 4px">Laisse vide ce qui t’est égal. Strate essaie toutes les combinaisons de pièces compatibles, calcule chacune et garde celles qui tiennent tes critères.</p>
  <form id="fcdc" class="plaque" style="margin-top:14px">
    <label>Pour quoi faire ?</label><div class="filtres">${Object.entries(USAGES).map(([k, [t]]) => `<button type="button" aria-pressed="${c.usage === k}" data-a="cdcu:${k}">${t}</button>`).join('')}</div>
    <div class="champs">
      ${champ('poidsMax', 'Poids maximal au décollage', 'g', 'ex. 249')}${champ('charge', 'Charge utile à porter', 'g', '0')}${champ('vitesse', 'Vitesse de pointe minimale', 'km/h')}${champ('temps', 'Temps de vol minimal', 'min')}
      ${champ('budget', 'Budget du drone seul', '€')}${champ('helMax', 'Hélices au plus', 'pouces')}
      <div><label>Système vidéo</label>${sel('video', [['tout', 'Peu importe'], ['analog', 'Analogique'], ['dji', 'DJI'], ['avatar', 'Walksnail'], ['hdzero', 'HDZero']], c.video)}</div>
      <div><label>Radio que tu as déjà</label>${sel('radio', [['', 'Aucune, choisis pour moi'], ...RADIOS.filter(r => r.forme !== 'module').map(r => [r.id, r.marque + ' ' + r.nom])], c.radio)}</div>
      <div><label>Lunettes que tu as déjà</label>${sel('lunettes', [['', 'Aucunes, choisis pour moi'], ...LUNETTES.map(r => [r.id, r.marque + ' ' + r.nom])], c.lunettes)}</div>
      <div><label>Ce qui compte le plus</label>${sel('prio', Object.entries(PRIOS), c.prio)}</div>
      ${champ('alt', 'Altitude du lieu de vol', 'm')}${champ('t', 'Température', '°C')}
    </div>
    <div class="filtres" style="margin-top:14px"><button type="button" aria-pressed="${!!c.carene}" data-a="cdcb:carene">Hélices protégées</button><button type="button" aria-pressed="${!!c.gps}" data-a="cdcb:gps">GPS et retour automatique</button><button type="button" aria-pressed="${!!c.liion}" data-a="cdcb:liion">Batteries Li-ion acceptées</button></div>
    <div class="btns"><button class="btn b" ${V.cdcEn ? 'disabled' : ''}>${V.cdcEn ? 'Calcul en cours… ' + (V.cdcPct || 0) + ' %' : 'Trouver mon drone'}</button><button type="button" class="btn t" data-a="cdcraz">Effacer les critères</button></div>
    ${c.poidsMax && +c.poidsMax < 250 ? '<p class="cpt">Moins de 250 g : en Europe, sous-catégorie A1, survol de personnes isolées toléré. Il faut quand même enregistrer ton exploitant si le drone a une caméra.</p>' : ''}
  </form>
  ${R ? resultatsCdc(R) : ''}`;
}
ACT.cdc = (n, a) => { CDC()[n] = a.value; sauve(); };
ACT.cdcu = k => { CDC().usage = k; sauve(); redessine(); };
ACT.cdcb = k => { CDC()[k] = CDC()[k] ? 0 : 1; sauve(); redessine(); };
ACT.cdcraz = () => { D.cdc = { ...CDC0 }; V.cdcR = null; sauve(); redessine(); };
document.addEventListener('submit', async e => { if (e.target.id !== 'fcdc') return; e.preventDefault(); if (V.cdcEn) return; V.cdcEn = 1; V.cdcPct = 0; redessine(); try { V.cdcR = await cherche(CDC()); } catch (x) { console.error(x); V.cdcR = { err: x.message }; } V.cdcEn = 0; redessine(); setTimeout(() => $('#rcdc')?.scrollIntoView({ behavior: 'smooth' }), 50); });

/* le choix « évident » d'une pièce pour un drone donné : la plus légère qui tient, puis la moins chère */
function meilleur(cat, b, filtre = () => true, cle = p => p.poids * 2 + (p.prix || 0) * .4) { const l = CATS[cat === 'esc' ? 'elec' : cat].filter(p => filtre(p) && !juge(cat, p, { ...b, [cat]: null }).non.length); return l.sort((x, y) => cle(x) - cle(y))[0] || null; }
const n_ = v => v === '' || v == null ? null : num(v);
async function cherche(c) {
  const [, classes, style] = USAGES[c.usage], helMax = n_(c.helMax), pMax = n_(c.poidsMax), charge = n_(c.charge) || 0, vMin = n_(c.vitesse), tMin = n_(c.temps), budget = n_(c.budget);
  const radio = PIECE[c.radio] || null, lun = PIECE[c.lunettes] || null, env = { t: n_(c.t) ?? 15, alt: n_(c.alt) ?? 100, charge, rapide: 1 };
  const frames = CHASSIS.filter(f => classes.includes(f.classe) && (!helMax || f.hel <= helMax + .15) && (!c.carene || f.style === 'duct' || f.style === 'whoop') && (!pMax || f.poids < pMax * .45));
  const sysOk = v => (c.video === 'tout' || v.sys.startsWith(c.video)) && (!lun || L_(lun.sys).includes(v.sys)) && (!radio || !radio.proto.startsWith('djirc') || v.sys.startsWith('dji'));
  const essais = []; let fait = 0, total = 0;
  const plan = frames.map(f => { const b0 = { chassis: f.id, acc: [] }, mots = MOTEURS.filter(m => !juge('moteur', m, b0).non.length && (() => { const r = helPour(statorD(m)); return r && f.hel >= r[1] - .3 && f.hel <= r[2] + .6; })()), hels = HELICES.filter(h => h.d <= f.hel + .15 && h.d >= f.hel - .8);
    total += mots.length * hels.length * 6; return { f, mots, hels }; });
  for (const { f, mots, hels } of plan) for (const m of mots) for (const h of hels) {
    let b = { chassis: f.id, moteur: m.id, helice: h.id, acc: [] }; if (!fixeOk(m, h)) continue;
    const bats = BATTERIES.filter(x => dans(x.s, m.cel) && (c.liion || x.chimie !== 'liion') && (!pMax || x.poids < pMax * .55)).sort((x, y) => x.poids - y.poids);
    const pas = Math.max(1, Math.floor(bats.length / 6));
    for (let i = 0; i < bats.length; i += pas) { const ba = bats[i]; b = { ...b, batterie: ba.id };
      if (++fait % 40 === 0) { V.cdcPct = Math.min(99, Math.round(fait / total * 100)); const bt = $('#fcdc .btn.b'); if (bt) bt.textContent = 'Calcul en cours… ' + V.cdcPct + ' %'; await new Promise(r => setTimeout(r)); }
      const el = meilleur('elec', b, p => p.type !== 'esc' && (p.escA ? p.escA >= m.imax * .7 : true) && (f.classe === 'tinywhoop' || f.classe === 'whoop' ? p.type === 'aio' : true), p => p.poids * 1.5 + (p.prix || 0) * .5 + (p.type === 'fc' ? 40 : 0)); if (!el) continue; b.elec = el.id;
      if (el.type === 'fc') { const es = meilleur('esc', b, p => p.type === 'esc' && p.escA >= m.imax * .7); if (!es) continue; b.esc = es.id; }
      const vi = meilleur('video', b, sysOk, p => p.poids * (c.prio === 'leger' ? 3 : 1) + (p.prix || 0) * (c.prio === 'prix' ? 1 : .25) - (c.usage === 'cine' || c.usage === 'lr' ? p.pmax / 40 : 0)); if (!vi) continue; b.video = vi.id;
      if (!vi.camI) { const ca = meilleur('camera', b, p => p.sys === vi.sys); if (!ca) continue; b.camera = ca.id; }
      if (radio) b.radio = radio.id; if (besoinRx(b) && !(el.rx && (!radio || protoOk(radio, { proto: 'elrs24' })))) { const rx = meilleur('rx', b, p => radio ? protoOk(radio, p) : c.usage === 'lr' ? p.proto === 'elrs900' || p.proto === 'elrs24' : p.proto === 'elrs24'); if (!rx) continue; b.rx = rx.id; }
      if (besoinAnt(b)) b.antenne = (meilleur('antenne', b, p => p.bande == 5.8 && p.pol === 'rhcp') || {}).id;
      if (c.gps) { const g = meilleur('gps', b); if (!g) continue; b.gps = g.id; }
      if (ba.s >= 4) b.acc = ['cap470']; if (f.classe !== 'tinywhoop' && f.classe !== 'whoop') b.acc.push(f.hel >= 5 ? 'strap' : 'strap2');
      const r = analyse(b, env); if (!r) continue;
      const tps = r.temps[style], prix = prixBuild(b), v = r.vmax.v * 3.6, twrC = r.twr;
      const rate = []; if (pMax && r.masse > pMax) rate.push('poids'); if (vMin && v < vMin) rate.push('vitesse'); if (tMin && tps < tMin) rate.push('temps'); if (budget && prix > budget) rate.push('budget'); if (twrC < (c.usage === 'lourd' || c.usage === 'cine' ? 2.2 : c.usage === 'interieur' ? 2.2 : 3.5)) rate.push('poussée'); if (bilan(b).l.some(x => x[0] === 'non')) rate.push('compatibilité');
      const ref = { t: tMin || { calme: 6, cine: 6, freestyle: 4, course: 3, croisiere: 15 }[style], v: vMin || 100, p: budget || 400, m: pMax || 600 };
      const sc = { equilibre: .35 * tps / ref.t + .25 * v / ref.v + .2 * Math.min(twrC, 12) / 8 - .2 * prix / ref.p, autonomie: tps / ref.t + .05 * twrC / 8, vitesse: v / ref.v + .05 * tps / ref.t, leger: -r.masse / ref.m + .05 * tps / ref.t, prix: -prix / ref.p + .05 * tps / ref.t, nerveux: Math.min(twrC, 16) / 8 + .05 * tps / ref.t }[c.prio];
      essais.push({ b: JSON.parse(JSON.stringify(b)), r: { masse: r.masse, twr: twrC, v, tps, prix, temps: r.temps, gh: r.gh }, rate, sc });
    }
  }
  const ok = essais.filter(e => !e.rate.length).sort((a, z) => z.sc - a.sc), presque = essais.filter(e => e.rate.length === 1).sort((a, z) => z.sc - a.sc);
  const varies = (l, n) => { const out = [], vus = new Set(); for (const passe of [e => e.b.chassis, e => e.b.chassis + e.b.moteur]) for (const e of l) { if (out.length >= n) break; const k = passe(e); if (vus.has(k) || out.includes(e)) continue; vus.add(k); out.push(e); } return out; };
  const top = varies(ok, 5); return { top, presque: top.length ? [] : varies(presque, 3), n: essais.length, style, env, c: JSON.parse(JSON.stringify(c)) };
}
/* les pièces interchangeables : on remplace une seule pièce et on vérifie que le cahier tient toujours */
function interchangeables(e, cat, R) {
  const c = R.c, cur = e.b[cat], l = CATS[cat === 'esc' ? 'elec' : cat].filter(p => p.id !== cur && (cat !== 'elec' || p.type !== 'esc') && !juge(cat, p, { ...e.b, [cat]: null }).non.length), out = [];
  for (const p of l) { const b = { ...e.b, [cat]: p.id }; if (cat === 'elec' && p.type === 'fc' && !b.esc) continue; const r = ['moteur', 'helice', 'batterie', 'chassis', 'video', 'elec', 'camera', 'gps'].includes(cat) ? analyse(b, R.env) : null;
    const tps = r ? r.temps[R.style] : e.r.tps, prix = prixBuild(b), v = r ? r.vmax.v * 3.6 : e.r.v, masse = r ? r.masse : e.r.masse;
    if (n_(c.poidsMax) && masse > n_(c.poidsMax) || n_(c.vitesse) && v < n_(c.vitesse) || n_(c.temps) && tps < n_(c.temps) || n_(c.budget) && prix > n_(c.budget) || r && r.twr < 2.2) continue;
    out.push({ p, d: { masse: masse - e.r.masse, tps: tps - e.r.tps, v: v - e.r.v, prix: prix - e.r.prix } }); if (out.length >= 6) break; }
  return out;
}
const delta = (v, u, p = 0, inv) => { if (Math.abs(v) < (p ? .05 : .5)) return ''; const bon = inv ? v < 0 : v > 0; return `<span class="tag ${bon ? 'ok' : 'non'}">${v > 0 ? '+' : '−'}${nb(Math.abs(v), p)} ${u}</span>`; };
function resultatsCdc(R) {
  if (R.err) return `<div class="note n" style="margin-top:16px">${ico('alerte')}<span>Le calcul s’est arrêté : ${esc(R.err)}</span></div>`;
  const l = R.top.length ? R.top : R.presque;
  if (!l.length) return `<div class="vide" id="rcdc"><h2>Aucun drone ne tient tous ces critères</h2><p>${R.n} combinaisons calculées. Essaie d’assouplir le poids, le temps de vol ou la vitesse, ou change d’usage.</p></div>`;
  const e = l[V.cdcI || 0] || l[0], i0 = l.indexOf(e);
  return `<div id="rcdc" class="sec"><h2>${R.top.length ? 'Le drone le plus adapté' : 'Le plus proche de tes critères'}</h2><p class="g">${R.n} combinaisons calculées${R.top.length ? `, ${R.top.length} retenues` : ' : aucune ne tient tout, voici celles qui ratent un seul critère'}.</p>
  ${l.length > 1 ? `<div class="filtres">${l.map((x, i) => `<button aria-pressed="${i === i0}" data-a="cdci:${i}">${i ? 'Autre choix ' + i : 'Meilleur choix'}</button>`).join('')}</div>` : ''}
  ${e.rate.length ? `<div class="note a">${ico('alerte')}<span>Ne tient pas : ${e.rate.join(', ')}.</span></div>` : ''}
  <div class="chiffres" style="margin-top:12px">${[[nb(e.r.masse, 0), 'g', 'Poids au décollage'], [nb(e.r.tps, 1), 'min', 'Temps de vol (' + STYLES[R.style][0].toLowerCase() + ')'], [nb(e.r.v, 0), 'km/h', 'Vitesse de pointe'], [nb(e.r.twr, 1), '×', 'Poussée / poids'], [nb(e.r.prix, 0), '€', 'Prix du drone']].map(([v, u, t]) => `<div class="chiffre"><b>${v}<small>${u}</small></b><span>${t}</span></div>`).join('')}</div>
  <div class="btns"><button class="btn b" data-a="cdcpris:${i0}">Utiliser ce drone</button><button class="btn s" data-a="cdcpris:${i0}:calc">Voir ses calculs</button></div>
  <h3 style="margin-top:22px">Les pièces, et ce qui peut les remplacer</h3><p class="p g">Chaque remplaçant garde ton cahier des charges. Les étiquettes montrent ce que ça change.</p>
  <div style="margin-top:8px">${ORDRE.filter(k => k !== 'acc' && e.b[k]).map(k => { const p = PIECE[e.b[k]], alt = V.cdcAlt === k ? interchangeables(e, k, R) : null;
    return pli(`<span class="r">${vign(k)}<span><span class="g p" style="display:block">${NOM_CAT[k]}</span>${esc(p.marque)} ${esc(p.nom)}</span></span>`, `<p class="p g">${esc(specs(p))}</p>${alt ? (alt.length ? `<div class="pieces">${alt.map(({ p: q, d }) => `<button class="piece" data-a="cdcswap:${i0}:${k}:${q.id}">${vign(k)}<span><b>${esc(q.marque)} ${esc(q.nom)}</b><span class="spec">${esc(specs(q))}</span><span class="r wrap" style="gap:6px;margin-top:4px">${delta(d.masse, 'g', 0, 1)}${delta(d.tps, 'min', 1)}${delta(d.v, 'km/h')}${delta(d.prix, '€', 0, 1)}</span></span><span class="px">${q.prix || ''} €</span></button>`).join('')}</div>` : '<p class="p g">Aucune autre pièce du catalogue ne garde tous tes critères.</p>') : `<button class="btn s pt_" data-a="cdcalt:${k}">Voir les pièces interchangeables</button>`}`, { ouvert: V.cdcAlt === k, d: (p.prix || '') + ' €' }); }).join('')}</div></div>`;
}
ACT.cdci = i => { V.cdcI = +i; V.cdcAlt = null; redessine(); };
ACT.cdcalt = k => { V.cdcAlt = V.cdcAlt === k ? null : k; redessine(); };
ACT.cdcswap = v => { const [i, k, id] = v.split(':'), l = V.cdcR.top.length ? V.cdcR.top : V.cdcR.presque, e = l[+i]; e.b[k] = id; const r = analyse(e.b, V.cdcR.env); if (r) e.r = { masse: r.masse, twr: r.twr, v: r.vmax.v * 3.6, tps: r.temps[V.cdcR.style], prix: prixBuild(e.b), temps: r.temps, gh: r.gh }; V.cdcAlt = null; toast('Pièce remplacée'); redessine(); };
ACT.cdcpris = v => { const [i, calc] = v.split(':'), l = V.cdcR.top.length ? V.cdcR.top : V.cdcR.presque, e = l[+i], c = V.cdcR.c; D.build = { ...JSON.parse(JSON.stringify(e.b)), nom: 'Drone ' + USAGES[c.usage][0].toLowerCase(), charge: n_(c.charge) || 0, lunettes: c.lunettes || null };
  if (!D.build.radio) D.build.radio = (RADIOS.find(r => r.id === 'pocket') || {}).id; if (!D.build.lunettes) D.build.lunettes = (LUNETTES.find(x => L_(x.sys).includes(PIECE[e.b.video]?.sys)) || {}).id; D.build.chargeur = (CHARGEURS.find(x => { const [a, z] = String(x.cel).split('-').map(Number); const s = PIECE[e.b.batterie]?.s; return s >= a && s <= (z || a); }) || {}).id;
  D.calc = { ...D.calc, charge: n_(c.charge) || 0, t: n_(c.t) ?? 15, alt: n_(c.alt) ?? 100 }; sauve(); va('composer', calc ? 'calculs' : 'pieces'); };
