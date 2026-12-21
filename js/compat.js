// Strate, par lopamplemousse. Tous droits réservés.
// Compatibilités : chaque pièce est jugée par rapport à celles déjà choisies. « non » = grisée, « attention » = possible mais à savoir.
const plage = v => { const l = L_(v).map(Number).filter(x => !isNaN(x)); return l.length ? [Math.min(...l), Math.max(...l)] : null; };
const dans = (x, v) => { const p = plage(v); return !p || x >= p[0] && x <= p[1]; };
const P_ = (b, k) => PIECE[b?.[k]] || b?.perso?.[b?.[k]] || null;
const statorD = m => stator(m.stator).d;
/* tailles d'hélice raisonnables pour un diamètre de stator */
const PLAGE_HEL = [[7, 1, 1.4], [8, 1.2, 1.8], [11, 1.4, 2.6], [12, 1.9, 3.1], [13, 2.4, 3.6], [14, 2.8, 4], [15, 3, 4.1], [18, 3, 4.6], [20, 3, 5], [22, 4.5, 6.1], [23, 4.8, 6.5], [25, 5.5, 7.5], [28, 6, 8.5], [31, 8, 11], [41, 10, 14], [99, 12, 18]];
const helPour = d => PLAGE_HEL.find(([s]) => d <= s);
const ORDRE = ['chassis', 'moteur', 'helice', 'elec', 'esc', 'video', 'camera', 'rx', 'antenne', 'batterie', 'gps', 'acc', 'radio', 'lunettes', 'chargeur'];
const NOM_CAT = { chassis: 'Châssis', moteur: 'Moteurs', helice: 'Hélices', elec: 'Électronique', esc: 'ESC', video: 'Vidéo', camera: 'Caméra', rx: 'Récepteur', antenne: 'Antenne vidéo', batterie: 'Batterie', gps: 'GPS', acc: 'Accessoires', radio: 'Radiocommande', lunettes: 'Lunettes', chargeur: 'Chargeur' };
const besoinEsc = b => { const e = P_(b, 'elec'); return e && e.type === 'fc'; };
const besoinCam = b => { const v = P_(b, 'video'); return v && !v.camI; };
const besoinRx = b => { const r = P_(b, 'radio'), e = P_(b, 'elec'); return !(r && r.proto.startsWith('djirc')) && !(e && e.rx && !b.rxExterne); };
const besoinAnt = b => { const v = P_(b, 'video'); return v && v.sys === 'analog' && v.taille !== 'S'; };
const uartsBesoin = (b, sans) => { let n = 0; const v = P_(b, 'video'), e = P_(b, 'elec'); if (sans !== 'rx' && b.rx && besoinRx(b)) n++; if (sans !== 'video' && v && (v.cmd === 'msp' || v.sys === 'analog')) n++; if (sans !== 'gps' && b.gps) n++; return n; };

function juge(cat, p, b) {
  const non = [], att = [], ch = P_(b, 'chassis'), mo = P_(b, 'moteur'), he = P_(b, 'helice'), el = P_(b, 'elec'), es = P_(b, 'esc'), vi = P_(b, 'video'), ca = P_(b, 'camera'), rx = P_(b, 'rx'), ba = P_(b, 'batterie'), ra = P_(b, 'radio'), lu = P_(b, 'lunettes');
  const esc = el && el.type !== 'fc' ? el : es;
  const S = cat === 'batterie' ? p.s : ba?.s;
  if (cat === 'chassis') {
    if (mo && !L_(p.mot).includes(L_(mo.mont)[0]) && !L_(mo.mont).some(x => L_(p.mot).includes(x))) non.push(`Trous moteur ${L_(p.mot).join(' ou ')} mm, tes moteurs sont en ${L_(mo.mont).join('/')} mm`);
    if (he && he.d > p.hel + 0.15) non.push(`Hélices de ${nb(he.d)} pouces trop grandes : ${nb(p.hel)} pouces au plus`);
    if (el && !L_(p.fc).includes(el.mont)) non.push(`Électronique en ${el.mont} × ${el.mont} mm, ce châssis prend ${L_(p.fc).join(' ou ')}`);
    if (vi && !L_(p.vtx).includes(vi.taille)) non.push(`${vi.nom} trop gros pour ce châssis`);
    const camT = vi?.camI ? vi.camT : ca?.taille; if (camT && !L_(p.cam).includes(camT)) att.push(`Caméra de ${camT} mm : il faudra un adaptateur (le châssis prend ${L_(p.cam).join(' ou ')} mm)`);
  }
  if (cat === 'moteur') {
    if (ch && !L_(p.mont).some(x => L_(ch.mot).includes(x))) non.push(`Trous en ${L_(p.mont).join('/')} mm, le châssis attend ${L_(ch.mot).join(' ou ')} mm`);
    if (he) { if (!fixeOk(p, he)) non.push(`Fixation : moteur à axe ${p.axe}, hélice en ${L_(he.fix).join('/')}`); const r = helPour(statorD(p)); if (r && (he.d < r[1] - 0.3 || he.d > r[2] + 0.3)) att.push(`Pour un stator de ${statorD(p)} mm, on monte plutôt des hélices de ${nb(r[1])} à ${nb(r[2])} pouces`); }
    if (ch && !he) { const r = helPour(statorD(p)); if (r && (ch.hel < r[1] - 0.4 || ch.hel > r[2] + 0.6)) att.push(`Moteur prévu pour des hélices de ${nb(r[1])} à ${nb(r[2])} pouces, le châssis en prend ${nb(ch.hel)}`); }
    if (S && !dans(S, p.cel)) (S > plage(p.cel)[1] ? non : att).push(`Prévu pour ${L_(p.cel).join(' à ')}S, ta batterie est en ${S}S${S > plage(p.cel)[1] ? ' : il chaufferait et brûlerait' : ' : il manquera de punch'}`);
    if (esc && esc.escA && p.imax > esc.escA * 1.3) att.push(`Peut tirer ${p.imax} A, l’ESC tient ${esc.escA} A en continu`);
  }
  if (cat === 'helice') {
    if (ch && p.d > ch.hel + 0.15) non.push(`Trop grande : le châssis prend ${nb(ch.hel)} pouces au plus`);
    if (ch && p.d < ch.hel - 1.1) att.push(`Bien plus petite que ce que le châssis permet (${nb(ch.hel)} pouces)`);
    if (mo && !fixeOk(mo, p)) non.push(`Fixation ${L_(p.fix).join('/')}, le moteur a un axe ${mo.axe}`);
    if (mo) { const r = helPour(statorD(mo)); if (r && (p.d < r[1] - 0.3 || p.d > r[2] + 0.3)) att.push(`Hors de la plage conseillée pour ce moteur (${nb(r[1])} à ${nb(r[2])} pouces)`); }
  }
  if (cat === 'elec' || cat === 'esc') {
    if (ch && !L_(ch.fc).includes(p.mont)) non.push(`Montage ${p.mont} × ${p.mont} mm, le châssis prend ${L_(ch.fc).join(' ou ')}`);
    if (cat === 'esc' && el && el.mont !== p.mont) att.push(`Pas le même montage que le contrôleur (${el.mont} mm) : il faudra des entretoises adaptées`);
    if (S && !dans(S, p.cel)) non.push(`Accepte ${L_(p.cel).join(' à ')}S, ta batterie est en ${S}S`);
    if (p.escA && mo && mo.imax > p.escA * 1.3) att.push(`ESC de ${p.escA} A, tes moteurs peuvent tirer ${mo.imax} A`);
    if (p.escA && mo && mo.imax > p.escA * 1.9) non.push(`ESC bien trop faible pour ces moteurs (${p.escA} A pour ${mo.imax} A)`);
    if (p.uarts != null && uartsBesoin(b) > p.uarts) non.push(`${p.uarts} ports série, il en faut ${uartsBesoin(b)} pour tes périphériques`);
    if (vi && vi.cmd === 'msp' && !String(p.bec).match(/9v|10v/) && vi.vmin > 5 && S && S * 3.3 < vi.vmin) att.push('Pas de régulateur 9-10 V : branche la vidéo directement sur la batterie');
  }
  if (cat === 'video') {
    if (ch && !L_(ch.vtx).includes(p.taille)) non.push('Trop gros pour ce châssis');
    if (lu && !L_(lu.sys).includes(p.sys)) non.push(`${lu.nom} ne reçoit pas ${SYS[p.sys]}`);
    if (S && p.vmax > 5.6) { const vmax = S * (ba?.chimie === 'lihv' ? 4.35 : 4.2), bec = String(el?.bec || ''); if (vmax > p.vmax + 0.1) non.push(`Supporte ${p.vmax} V au plus, ta batterie pleine fait ${nb(vmax)} V`); else if (S * 3.3 < p.vmin && !(p.vmin <= 5.5 || bec.match(/9v|10v/) && p.vmin <= 10)) non.push(`Il faut au moins ${p.vmin} V : batterie trop petite`); }
    if (ra?.proto.startsWith('djirc') && !p.sys.startsWith('dji')) non.push('La radio DJI ne marche qu’avec un système vidéo DJI');
    if (ch && p.camI && !L_(ch.cam).includes(p.camT)) att.push(`Caméra de ${p.camT} mm : adaptateur à prévoir`);
  }
  if (cat === 'camera') {
    if (vi && vi.camI) non.push('Ton kit vidéo a déjà sa caméra');
    if (vi && p.sys !== vi.sys) non.push(`Caméra ${SYS[p.sys]}, ton émetteur est ${SYS[vi.sys]}`);
    if (ch && !L_(ch.cam).includes(p.taille)) att.push(`Caméra de ${p.taille} mm, le châssis prévoit ${L_(ch.cam).join(' ou ')} mm`);
  }
  if (cat === 'rx') {
    if (ra && !protoOk(ra, p)) non.push(`Ta radio parle ${L_(ra.proto).map(x => PROTO[x] || x).join(' ou ')}, ce récepteur ${PROTO[p.proto]}`);
    if (ra?.proto.startsWith('djirc')) non.push('Avec la radio DJI, pas besoin de récepteur : le signal passe par l’unité vidéo');
    if (el?.rx && !b.rxExterne) att.push('Ton électronique a déjà un récepteur ExpressLRS intégré');
    if (el && el.uarts != null && uartsBesoin(b, 'rx') + 1 > el.uarts) non.push('Plus de port série libre sur le contrôleur');
  }
  if (cat === 'antenne') {
    if (vi && vi.sys !== 'analog' && p.bande === '5.8') att.push('Ton kit numérique a ses antennes ; celle-ci sert de rechange ou d’amélioration');
    if (p.bande !== '5.8' && p.bande !== 5.8) att.push('Antenne radio, pas vidéo');
  }
  if (cat === 'batterie') {
    if (mo && !dans(p.s, mo.cel)) (p.s > plage(mo.cel)[1] ? non : att).push(`Tes moteurs sont prévus pour ${L_(mo.cel).join(' à ')}S`);
    const e = el || es; if (e && !dans(p.s, e.cel)) non.push(`L’électronique accepte ${L_(e.cel).join(' à ')}S`);
    if (vi && vi.vmax > 5.6 && p.s * (p.chimie === 'lihv' ? 4.35 : 4.2) > vi.vmax + 0.1) non.push(`Trop de tension pour ${vi.nom} (${vi.vmax} V au plus)`);
    if (mo && he) { const r = analyse({ ...b, batterie: p.id }); if (r) { if (r.cPic > r.cBat * 1.6) att.push(`Annoncée pour ${nb(r.cBat, 0)} A, le drone en demande ${nb(r.cPic, 0)} à fond : la tension va beaucoup baisser plein gaz`); if (r.twr < 2) non.push(`Trop lourde : poussée à peine ${nb(r.twr)} fois le poids`); else if (r.twr < 3) att.push(`Lourde : poussée ${nb(r.twr)} fois le poids, le drone sera mou`); } }
    if (ch && ['freestyle', 'race'].includes(ch.classe) && p.chimie === 'liion') att.push('Le Li-ion ne donne pas assez de courant pour le freestyle');
  }
  if (cat === 'gps') { if (el && el.uarts != null && uartsBesoin(b, 'gps') + 1 > el.uarts) non.push('Plus de port série libre sur le contrôleur'); if (el && el.type === 'aio' && el.escA <= 12) att.push('Rare sur un si petit drone : poids et place'); }
  if (cat === 'radio') {
    if (rx && besoinRx(b) && !protoOk(p, rx)) non.push(`Ne parle pas ${PROTO[rx.proto]}, le protocole de ton récepteur`);
    if (p.proto.startsWith('djirc') && vi && !vi.sys.startsWith('dji')) non.push('Ne marche qu’avec un système vidéo DJI');
    if (p.proto === 'djirc3' && lu && !['g3', 'gn3'].includes(lu.id)) non.push('La radio DJI 3 se relie aux Goggles 3 ou N3 seulement');
    if (p.proto === 'djirc2' && lu && !['g2', 'gint'].includes(lu.id)) non.push('La radio DJI 2 se relie aux Goggles 2 ou Integra seulement');
    if (p.proto === 'djirc2' && vi && vi.sys === 'dji-o4pro') att.push('Fonctionne, mais DJI conseille la radio 3 avec l’O4');
    if (p.baie?.startsWith('module')) att.push('C’est un module : il faut une radio avec une baie ' + (p.baie === 'module-jr' ? 'JR' : 'nano'));
  }
  if (cat === 'lunettes') { if (vi && !L_(p.sys).includes(vi.sys)) non.push(`Ne reçoit pas ${SYS[vi.sys]}`); if (ra?.proto === 'djirc3' && !['g3', 'gn3'].includes(p.id)) non.push('Ta radio DJI 3 a besoin des Goggles 3 ou N3'); if (ra?.proto === 'djirc2' && !['g2', 'gint'].includes(p.id)) non.push('Ta radio DJI 2 a besoin des Goggles 2 ou Integra'); if (vi && L_(p.sys).includes('analog-module') && vi.sys === 'analog') att.push('Il faudra ajouter le module analogique'); }
  if (cat === 'chargeur' && S) { const [a, z] = String(p.cel).split('-').map(Number); if (S < a || S > (z || a)) non.push(`Charge de ${a} à ${z || a}S, ta batterie est en ${S}S`); }
  return { non, att };
}
const fixeOk = (m, h) => { const f = L_(h.fix); if (m.axe === 'm5') return f.includes('m5'); if (m.axe === '1mm') return f.includes('1mm'); if (m.axe === '1.5mm') return f.includes('1.5mm') || f.includes('t') && statorD(m) >= 11; return true; };
const protoOk = (ra, rx) => { const l = L_(ra.proto); if (rx.proto === 'elrs24') return l.includes('elrs24'); if (rx.proto === 'elrs900') return l.includes('elrs900'); if (rx.proto === 'elrsdual') return l.includes('elrs24') || l.includes('elrs900'); if (rx.proto === 'crsf') return l.includes('crsf'); if (rx.proto === 'frsky') return l.includes('frsky') || l.includes('multi') || l.includes('cc2500'); if (rx.proto === 'tracer' || rx.proto === 'ghost') return false; return true; };
/* bilan de tout le drone : ce qui manque, ce qui cloche */
function bilan(b) {
  const out = [], manque = [];
  const etapes = etapesDe(b);
  for (const k of etapes) { if (k === 'acc' || k === 'gps' || k === 'antenne' && !besoinAnt(b)) continue; if (!b[k]) manque.push(NOM_CAT[k]); }
  for (const k of ORDRE) { const id = b[k]; if (!id || k === 'acc') continue; const p = P_(b, k); if (!p) continue; const j = juge(k, p, { ...b, [k]: null }); j.non.forEach(t => out.push(['non', NOM_CAT[k], t])); j.att.forEach(t => out.push(['att', NOM_CAT[k], t])); }
  const vu = new Set(); return { manque, l: out.filter(x => { const c = x[2]; if (vu.has(c)) return false; vu.add(c); return true; }) };
}
const etapesDe = b => ORDRE.filter(k => (k !== 'esc' || besoinEsc(b)) && (k !== 'camera' || !P_(b, 'video') || besoinCam(b)) && (k !== 'rx' || besoinRx(b)) && (k !== 'antenne' || !P_(b, 'video') || besoinAnt(b) || b.antenne));
