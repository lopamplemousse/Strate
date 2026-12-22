// Strate, par lopamplemousse. Tous droits réservés.
// Composer : le configurateur pièce par pièce, le cahier des charges et les calculs.
const VIGN = {
  chassis: '<path d="M5 5l14 14M19 5 5 19"/><circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><rect x="9" y="9" width="6" height="6" rx="1"/>',
  moteur: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3"/>', helice: I.helice,
  elec: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>', esc: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 10h3v4H8zM13 10h3v4h-3z"/>',
  video: '<rect x="4" y="7" width="12" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3"/>', camera: '<rect x="6" y="6" width="12" height="12" rx="2"/><circle cx="12" cy="12" r="3.5"/>', rx: '<path d="M7 20V9M17 20V9M5 9h4M15 9h4"/><rect x="8" y="14" width="8" height="5" rx="1"/>',
  antenne: '<path d="M12 21V11"/><circle cx="12" cy="7" r="4"/>', batterie: I.batt, gps: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', acc: I.plus,
  radio: '<rect x="3" y="8" width="18" height="11" rx="3"/><circle cx="8" cy="13.5" r="2"/><circle cx="16" cy="13.5" r="2"/><path d="M12 8V3"/>', lunettes: '<path d="M3 9h18v6a2 2 0 0 1-2 2h-4l-2-2h-2l-2 2H5a2 2 0 0 1-2-2Z"/>', chargeur: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M12 8l-2 4h4l-2 4"/>',
};
const vign = c => `<span class="vign"><svg class="i" viewBox="0 0 24 24">${VIGN[c] || ''}</svg></span>`;
/* les pièces ajoutées par la personne rejoignent le catalogue */
function pieceAjoutee(p) { if (PIECE[p.id]) return; CATS[p.cat].push(p); PIECE[p.id] = p; }
(D.pieces || []).forEach(pieceAjoutee);
const neuf = () => ({ nom: 'Mon drone', acc: [] });
if (!D.build) D.build = neuf();
const B_ = () => D.build;
const pChoisie = k => P_(B_(), k);
function prixBuild(b, tout) { let s = 0; const a = (id, k = 1) => { const p = PIECE[id]; if (p?.prix) s += p.prix * k; };
  a(b.chassis); a(b.moteur, 4); a(b.helice, 2); a(b.elec); a(b.esc); a(b.video); a(b.camera); a(b.rx); a(b.antenne); a(b.batterie); a(b.gps); (b.acc || []).forEach(x => a(x)); if (tout) { a(b.radio); a(b.lunettes); a(b.chargeur); } return s; }
const specs = p => {
  switch (p.cat) {
    case 'chassis': return `${CLASSES[p.classe]?.[0]} · ${nb(p.hel)} pouces · ${p.emp} mm · ${p.poids} g · FC ${L_(p.fc).join('/')} · moteurs ${L_(p.mot).map(x => x === 'w' ? 'whoop' : x).join('/')}`;
    case 'moteur': return `${p.stator} · ${p.kv} KV · ${L_(p.cel).join('-')}S · ${p.poids} g · ${p.imax} A`;
    case 'helice': return `${nb(p.d, 2)} × ${nb(p.pas, 2)} pouces · ${p.pales} pales · ${L_(p.fix).join('/').replace('t', 'T-mount')} · ${p.poids} g`;
    case 'elec': case 'esc': return [p.type === 'aio' ? 'Tout-en-un' : p.type === 'stack' ? 'Stack' : p.type === 'fc' ? 'Contrôleur seul' : 'ESC seul', p.mcu, `${p.mont} mm`, `${L_(p.cel).join('-')}S`, p.escA ? p.escA + ' A' : '', p.uarts ? p.uarts + ' UART' : '', p.rx ? 'récepteur intégré' : '', p.poids + ' g'].filter(Boolean).join(' · ');
    case 'video': return `${SYS[p.sys]} · ${p.pmax} mW · ${p.vmin}-${p.vmax} V · ${p.poids} g${p.camI ? ' · caméra incluse' : ''}`;
    case 'camera': return `${SYS[p.sys]} · ${p.taille} mm · ${p.poids} g`;
    case 'rx': return `${PROTO[p.proto]} · ${p.sortie.toUpperCase()} · ${p.ant} · ${p.poids} g`;
    case 'antenne': return `${p.bande} GHz · ${String(p.conn).toUpperCase()} · ${p.pol === 'lin' ? 'linéaire' : String(p.pol).toUpperCase()} · ${p.gain} dBi`;
    case 'batterie': return `${CHIMIE[p.chimie]} ${p.s}S · ${p.mah} mAh · ${p.c}C · ${p.poids} g · ${CONN[p.conn] || p.conn}`;
    case 'gps': return `${p.puce}${p.compas ? ' · compas' : ''} · ${p.poids} g`;
    case 'acc': return `${p.note || ''}`;
    case 'radio': return `${L_(p.proto).map(x => PROTO[x] || x).join(' + ')} · baie ${p.baie}`;
    case 'lunettes': return `${L_(p.sys).map(x => SYS[x] || x).join(', ')} · ${p.ecran}`;
    case 'chargeur': return `${p.w} W · ${p.cel}S`;
  } return '';
};

const specsN = p => EXPERT() ? specs(p) : specs(p).split(' · ').filter(Boolean).slice(0, 3).join(' · ');
/* familles : les pièces sont rangées par groupe, puis triées dans le groupe (batteries : capacité, puis taux de décharge) */
const GROUPES = { batterie: [p => p.mah, p => nb(p.mah, 0) + ' mAh', p => p.c], moteur: [p => +String(p.stator).slice(0, 2) * 100 + +String(p.stator).slice(2), p => 'Stator ' + p.stator, p => p.kv], helice: [p => p.d, p => nb(p.d, 2) + ' pouces', p => p.pas * 10 + p.pales] };
/* ---------- page ---------- */
PG.composer = s => {
  const sous = s[0] || 'pieces'; if (sous === 'pieces' && s[1] && NOM_CAT[s[1]]) V.etape = s[1];
  return `<div class="titre"><div class="f1"><h1>Composer</h1><p>Choisis chaque pièce : celles qui ne vont pas avec ton drone se grisent, avec la raison.</p></div></div>
  <div class="onglets" role="tablist">${[['pieces', 'Pièce par pièce'], ['cahier', 'Cahier des charges'], ['calculs', 'Calculs'], ['mes', 'Mes drones']].map(([k, t]) => `<button data-va="composer/${k}" aria-current="${k === sous}">${t}</button>`).join('')}</div>
  ${({ pieces: vuePieces, cahier: vueCahier, calculs: vueCalculs, mes: vueMes })[sous]()}`;
};
V.etape = V.etape || 'chassis';
function vuePieces() {
  const b = B_(), et = etapesDe(b); if (!et.includes(V.etape)) V.etape = et[0];
  const bl = bilan(b), r = b.moteur && b.helice && b.batterie ? analyse(b, { rapide: 1 }) : null, ms = masseBuild(b);
  return `<div class="r wrap" style="margin-bottom:14px"><input id="bnom" value="${esc(b.nom)}" aria-label="Nom du drone" data-in="bnom" style="max-width:320px;font-weight:600"><button class="btn s pt_" data-a="types">Partir d’un drone type</button><button class="btn s pt_" data-a="garde">Enregistrer</button><button class="btn t pt_" data-a="vide">Tout vider</button></div>
  ${V.types ? typesHtml() : ''}
  <div class="etapes_" role="tablist">${et.map(k => { const p = pChoisie(k); return `<button class="etape ${k === 'acc' ? (b.acc?.length ? 'fait' : '') : p ? 'fait' : ''}" data-a="etape:${k}" aria-current="${k === V.etape}"><small>${NOM_CAT[k]}</small><span>${k === 'acc' ? (b.acc?.length ? b.acc.length + ' choisis' : 'Facultatif') : p ? esc(p.nom) : k === 'gps' || k === 'antenne' ? 'Facultatif' : 'À choisir'}</span></button>`; }).join('')}</div>
  <div class="compo" style="margin-top:14px">
    <div class="colG">${listePieces(V.etape)}</div>
    <div class="colD">
      <div class="scene" id="sc3d"><div class="att">Préparation de la vue 3D…</div><div class="cmd"><button data-a="v3:noms" aria-pressed="${V.lab3 ?? true}" title="Noms des pièces" aria-label="Noms des pièces">${ico('info')}</button><button data-a="v3:eclate" aria-pressed="${!!V.ecl}" title="Vue éclatée">${ico('eclate')}</button><button data-a="v3:helices" aria-pressed="${!!V.hel}" title="Faire tourner les hélices">${ico('helice')}</button></div><span class="leg">${ms.total ? nb(ms.total, 0) + ' g au décollage' : 'Glisse pour tourner'}</span></div>
      <div class="chiffres" style="margin-top:12px">${r ? [[nb(r.masse, 0), 'g', 'Poids au décollage'], [nb(r.twr, 1), '×', 'Poussée / poids'], [nb(r.vmax.v * 3.6, 0), 'km/h', 'Vitesse de pointe'], [nb(r.temps.freestyle, 1) + ' à ' + nb(r.temps.calme, 0), 'min', 'Temps de vol']].map(([v, u, t]) => `<div class="chiffre"><b>${v}<small>${u}</small></b><span>${t}</span></div>`).join('') : `<div class="chiffre"><b>${nb(ms.total, 0)}<small>g</small></b><span>Poids des pièces choisies</span></div><div class="chiffre"><b>${nb(prixBuild(b), 0)}<small>€</small></b><span>Prix du drone</span></div>`}</div>
      ${r ? `<button class="btn s" style="width:100%;margin-top:8px" data-va="composer/calculs">Tous les calculs et leurs explications</button>` : '<p class="p g" style="margin-top:8px">Choisis châssis, moteurs, hélices et batterie pour voir la poussée, la vitesse et le temps de vol.</p>'}
      ${bl.l.length || bl.manque.length ? `<div style="display:grid;gap:8px;margin-top:14px">${bl.l.map(([t, c, x]) => `<div class="note ${t === 'non' ? 'n' : 'a'}">${ico(t === 'non' ? 'x' : 'alerte')}<span><b>${c}</b> : ${esc(x)}</span></div>`).join('')}${bl.manque.length ? `<p class="p g">Encore à choisir : ${bl.manque.join(', ')}.</p>` : ''}</div>` : b.chassis ? '<div class="note" style="margin-top:14px">' + ico('ok') + '<span>Toutes les pièces vont ensemble.</span></div>' : ''}
      <div class="resume" style="margin-top:14px">${ORDRE.filter(k => k === 'acc' ? b.acc?.length : b[k]).map(k => k === 'acc' ? `<div class="l"><span>${NOM_CAT[k]}</span><span>${b.acc.map(a => esc(PIECE[a]?.nom || a)).join(', ')}</span><button data-a="etape:acc">Changer</button></div>` : `<div class="l"><span>${NOM_CAT[k]}</span><span>${esc(pChoisie(k)?.nom || '?')}</span><button data-a="etape:${k}">Changer</button></div>`).join('')}
        <div class="l"><span>Prix</span><b>${nb(prixBuild(b), 0)} € le drone, ${nb(prixBuild(b, 1), 0)} € avec radio, lunettes et chargeur</b><span></span></div></div>
      <p class="p g" style="margin-top:8px">Prix et caractéristiques indicatifs. Vérifie la fiche du fabricant avant d’acheter.</p>
    </div></div>`;
}
function typesHtml() {
  return `<div class="plaque" style="margin-bottom:14px"><div class="r ec"><h3>Partir d’un drone type</h3><button class="btn t pt_" data-a="types">Fermer</button></div><p class="p g" style="margin:4px 0 12px">Une base cohérente par catégorie. Tu changes ensuite ce que tu veux.</p><div class="grille" style="--min:220px">${MODELES_DRONES.map(([n, c], i) => `<button class="carte" data-a="type:${i}"><b>${esc(n)}</b><span class="g">${esc(CLASSES[c][1])}</span></button>`).join('')}</div></div>`;
}
V.filtre = V.filtre || {}; V.q = V.q || {}; V.f = V.f || {};
/* filtres et tri : communs à toutes les pièces, plus ceux propres à chaque catégorie */
const FACETTES = { chassis: [['hel', 'Taille d’hélice', 'sel', v => nb(v) + ' pouces'], ['style', 'Géométrie', 'sel', v => ({ truex: 'True X', x: 'X', squashx: 'Squashed X', deadcat: 'Deadcat', duct: 'Carénée', whoop: 'Whoop', tooth: 'Toothpick', x8: 'X8' })[v] || v]],
  moteur: [['stator', 'Stator', 'sel'], ['kvMin', 'KV au moins', 'num', 'kv', 1], ['kvMax', 'KV au plus', 'num', 'kv', -1]], helice: [['d', 'Diamètre', 'sel', v => nb(v, 2) + ' pouces'], ['pales', 'Pales', 'sel']],
  elec: [['mont', 'Montage', 'sel', v => v + ' mm'], ['mcu', 'Processeur', 'sel'], ['aMin', 'ESC au moins (A)', 'num', 'escA', 1]], esc: [['mont', 'Montage', 'sel', v => v + ' mm'], ['aMin', 'Courant au moins (A)', 'num', 'escA', 1]],
  video: [['taille', 'Encombrement', 'sel', v => ({ S: 'Petit', M: 'Moyen', L: 'Grand' })[v]]], camera: [['taille', 'Largeur', 'sel', v => v + ' mm']], rx: [['proto', 'Protocole', 'sel', v => PROTO[v] || v]],
  antenne: [['bande', 'Bande', 'sel', v => v + ' GHz'], ['conn', 'Connecteur', 'sel', v => String(v).toUpperCase()]], batterie: [['s', 'Cellules', 'sel', v => v + 'S'], ['mahMin', 'Capacité au moins (mAh)', 'num', 'mah', 1], ['mahMax', 'Capacité au plus (mAh)', 'num', 'mah', -1]],
  radio: [['forme', 'Forme', 'sel']], lunettes: [], gps: [], acc: [], chargeur: [] };
const TRIS = [['pert', 'Compatibles d’abord'], ['prix+', 'Prix croissant'], ['prix-', 'Prix décroissant'], ['poids+', 'Plus léger'], ['poids-', 'Plus lourd'], ['nom', 'Marque et nom']];
function filtreBar(k, l) { const f = V.f[k] ||= {}, sel = (n, lab, vals, fmt = v => v) => `<div><label>${lab}</label><select data-ch="ff:${k}:${n}"><option value="">Tout</option>${vals.map(v => `<option value="${esc(v)}" ${String(f[n]) === String(v) ? 'selected' : ''}>${esc(fmt(v))}</option>`).join('')}</select></div>`;
  const vals = c => [...new Set(l.map(p => p[c]).filter(v => v != null && v !== ''))].sort((a, b) => typeof a === 'number' ? a - b : String(a).localeCompare(String(b)));
  return `<div class="filtrebar"><div><label>Trier</label><select data-ch="ff:${k}:tri">${TRIS.map(([v, t]) => `<option value="${v}" ${(f.tri || 'pert') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
  <div><label>Prix au plus (€)</label><input inputmode="decimal" value="${esc(f.pmax ?? '')}" data-ch="ff:${k}:pmax" placeholder="Sans limite"></div>${sel('marque', 'Marque', vals('marque'))}
  ${(EXPERT() ? FACETTES[k] || [] : []).map(([c, lab, t, x, sens]) => t === 'sel' ? sel(c, lab, vals(c), x) : `<div><label>${lab}</label><input inputmode="decimal" value="${esc(f[c] ?? '')}" data-ch="ff:${k}:${c}"></div>`).join('')}
  <label class="coche"><input type="checkbox" ${f.compat ? 'checked' : ''} data-ch="ff:${k}:compat"> Compatibles seulement</label>
  <button class="btn t pt_" data-a="ffraz:${k}" style="align-self:end">Effacer les filtres</button></div>`; }
const passeFiltre = (k, p, j) => { const f = V.f[k] || {}; if (f.compat && j.non.length) return false; if (f.pmax && p.prix > num(f.pmax)) return false; if (f.marque && p.marque !== f.marque) return false;
  for (const [c, , t, x, sens] of FACETTES[k] || []) { const v = f[c]; if (v === '' || v == null) continue; if (t === 'sel' && String(p[c]) !== String(v)) return false; if (t === 'num' && num(v) != null && (sens > 0 ? (p[x] ?? 0) < num(v) : (p[x] ?? 0) > num(v))) return false; } return true; };
const trie = (k, a, c) => { const t = V.f[k]?.tri || 'pert'; if (t === 'prix+') return (a.p.prix ?? 1e9) - (c.p.prix ?? 1e9); if (t === 'prix-') return (c.p.prix ?? 0) - (a.p.prix ?? 0); if (t === 'poids+') return (a.p.poids ?? 1e9) - (c.p.poids ?? 1e9); if (t === 'poids-') return (c.p.poids ?? 0) - (a.p.poids ?? 0); if (t === 'nom') return (a.p.marque + a.p.nom).localeCompare(c.p.marque + c.p.nom); return (a.j.non.length > 0) - (c.j.non.length > 0) || a.j.att.length - c.j.att.length; };
ACT.ff = (v, a) => { const [k, c] = v.split(':'); (V.f[k] ||= {})[c] = a.type === 'checkbox' ? a.checked : a.value; redessine(); };
ACT.ffraz = k => { V.f[k] = {}; redessine(); };
ACT.ffvoir = () => { V.ffvoir = !V.ffvoir; redessine(); };
function listePieces(k) {
  const b = B_(), l = CATS[k === 'esc' ? 'elec' : k].filter(p => k !== 'esc' || p.type === 'esc'), multi = k === 'acc';
  const f = V.filtre[k] || '', q = sansAccent(V.q[k] || '');
  let tags = [];
  if (k === 'chassis') tags = Object.entries(CLASSES).map(([c, [n]]) => [c, n]);
  if (k === 'elec') tags = [['aio', 'Tout-en-un'], ['stack', 'Stack'], ['fc', 'Contrôleur seul']];
  if (k === 'video') tags = [['analog', 'Analogique'], ['dji', 'DJI'], ['avatar', 'Walksnail'], ['hdzero', 'HDZero']];
  if (k === 'batterie') tags = [...new Set(l.map(p => p.s))].sort((a, c) => a - c).map(s => [String(s), s + 'S']);
  if (k === 'acc') tags = [...new Set(l.map(p => p.cat_ || p.cat))].length ? [['bip', 'Bip'], ['cap', 'Condensateur'], ['sangle', 'Sangles'], ['support', 'Supports'], ['cam', 'Caméra action'], ['led', 'LED'], ['conn', 'Prises'], ['visserie', 'Visserie']] : [];
  const filtreOk = p => !f || (k === 'chassis' ? p.classe === f : k === 'elec' ? p.type === f : k === 'video' ? p.sys.startsWith(f) : k === 'batterie' ? p.s === +f : k === 'acc' ? p.cat === 'acc' && p.cat_ === f || p.cat === f || PIECE[p.id]?.cat === 'acc' && ACCESSOIRES.find(a => a.id === p.id)?.cat === f : true);
  const items = l.filter(p => (k === 'elec' ? p.type !== 'esc' : true) && filtreOk(p) && (!q || sansAccent(p.marque + ' ' + p.nom).includes(q))).map(p => ({ p, j: juge(k, p, { ...b, [k]: null }) })).filter(x => passeFiltre(k, x.p, x.j)).sort((a, c) => trie(k, a, c));
  const actifs = Object.entries(V.f[k] || {}).filter(([c, v]) => v && c !== 'tri').length;
  const G = GROUPES[k] && (V.f[k]?.tri || 'pert') === 'pert' ? GROUPES[k] : null; if (G) items.sort((a, c) => G[0](a.p) - G[0](c.p) || G[2](a.p) - G[2](c.p));
  const conseilS = k === 'batterie' ? (() => { const m = pChoisie('moteur'), e = pChoisie('elec'), cl = [...(m ? L_(m.cel).map(Number) : []), ...(e ? L_(e.cel).map(Number) : [])]; return cl.length ? Math.max(...cl.filter(x => (!m || L_(m.cel).map(Number).includes(x)) && (!e || L_(e.cel).map(Number).includes(x))), 0) || null : null; })() : null;
  if (k === 'batterie' && !f) return `<div class="r ec wrap"><h2>${NOM_CAT[k]}</h2></div><div class="plaque choixS"><h3>Combien de cellules ?</h3><p class="p g">Le nombre de cellules (S) fixe la tension. Choisis-le d’abord : seules les batteries qui vont avec s’affichent.${conseilS ? ` Tes moteurs et ton électronique acceptent jusqu’à <b>${conseilS}S</b>.` : ''}</p>
    <div class="choixS-l">${tags.map(([c, n]) => `<button data-a="filtre:${k}:${c}" class="${+c === conseilS ? 'conseil' : ''}"><b>${n}</b><span>${nb(+c * 3.7, 1)} V · ${l.filter(p => p.s === +c).length} batteries</span>${+c === conseilS ? '<i>conseillé</i>' : ''}</button>`).join('')}</div></div>`;
  return `<div class="r ec wrap"><h2>${NOM_CAT[k]}</h2><button class="btn t pt_" data-a="ajoute:${k}">Ma pièce n’est pas dans la liste</button></div>
  ${k === 'rx' && pChoisie('elec')?.rx ? `<div class="note" style="margin-top:10px">${ico('info')}<span>Ton électronique a un récepteur ExpressLRS intégré. Ajoute un récepteur séparé seulement si tu veux plus de portée ou un autre protocole.</span></div>` : ''}
  ${k === 'camera' ? `<p class="p g" style="margin-top:6px">Ton émetteur ${esc(pChoisie('video')?.nom || '')} se vend sans caméra : choisis-en une du même système.</p>` : ''}
  <div class="cherche" style="margin-top:10px">${ico('cherche')}<input type="search" placeholder="Chercher une marque, un modèle" value="${esc(V.q[k] || '')}" data-in="q:${k}" aria-label="Chercher"></div>
  ${tags.length ? `<div class="filtres">${[['', 'Tout'], ...tags].map(([c, n]) => `<button aria-pressed="${f === c}" data-a="filtre:${k}:${c}">${n}</button>`).join('')}</div>` : ''}
  <div class="r wrap" style="margin-top:8px;gap:8px"><button class="btn s pt_" data-a="ffvoir" aria-expanded="${!!V.ffvoir}">Filtres et tri${actifs ? ' (' + actifs + ')' : ''}</button><span class="p g">${items.length} pièce${items.length > 1 ? 's' : ''}</span></div>
  ${V.ffvoir ? filtreBar(k, l.filter(p => k !== 'elec' || p.type !== 'esc')) : ''}
  ${V.ajout === k ? formAjout(k) : ''}
  <div class="pieces" id="lp">${items.map(({ p, j }, n) => { const sel = multi ? (b.acc || []).includes(p.id) : b[k] === p.id, gr = j.non.length > 0, gt = G && (n === 0 || G[1](items[n - 1].p) !== G[1](p)) ? `<div class="pgroupe">${esc(G[1](p))}</div>` : '';
    return `${gt}<div class="piece ${gr ? 'gris' : ''}" role="button" tabindex="0" aria-pressed="${sel}" data-a="choisit:${k}:${p.id}">${PH.ids.has(p.id) ? `<span class="vign" data-vph="${p.id}"></span>` : vign(k)}<span><b>${esc(p.marque)} ${esc(p.nom)}</b><span class="spec">${esc(specsN(p))}</span>${gr ? `<span class="pourquoi">${esc(j.non[0])}</span>` : j.att.length ? `<span class="spec" style="color:var(--non);opacity:.85">${esc(j.att[0])}</span>` : ''}</span><span style="display:grid;justify-items:end;gap:4px"><span class="px">${p.prix ? p.prix + ' €' : ''}</span><span class="r" style="gap:2px"><a class="btn t pt_ notice-b" data-a="ext" href="${esc(notice(p)[0])}" target="_blank" rel="noopener noreferrer" title="${esc(notice(p)[1])}" aria-label="Notice officielle de ${esc(p.marque + ' ' + p.nom)}">Notice</a><button class="btn t pt_" style="min-height:30px;padding:0 6px;font-size:13px" data-a="fiche:${p.id}">Fiche</button></span></span></div>${sel && !multi ? pmHtml(k, p, b, j) : ''}${V.fiche === p.id ? ficheHtml(p) : ''}`; }).join('') || '<p class="g">Aucune pièce ne correspond à ta recherche.</p>'}</div>${k === 'batterie' ? `<div class="btns"><button class="btn t pt_" data-a="filtre:batterie:">Changer le nombre de cellules</button></div>` : ''}
  ${k !== 'chargeur' ? `<div class="btns"><button class="btn" data-a="suivante">Étape suivante</button></div>` : ''}`;
}
function ficheHtml(p) {
  const kv = Object.entries(p).filter(([k, v]) => !['id', 'cat', 'nom', 'marque'].includes(k) && v != null && v !== '');
  const NOMS = { classe: 'Catégorie', hel: 'Hélice max (pouces)', emp: 'Empattement (mm)', poids: 'Poids (g)', fc: 'Montage électronique (mm)', mot: 'Trous moteur (mm)', cam: 'Caméra (mm)', vtx: 'Place vidéo', style: 'Géométrie', prix: 'Prix indicatif (€)', stator: 'Stator', kv: 'KV (tr/min par volt)', mont: 'Montage', axe: 'Axe', cel: 'Cellules (S)', imax: 'Courant max (A)', d: 'Diamètre (pouces)', pas: 'Pas (pouces)', pales: 'Pales', fix: 'Fixation', type: 'Type', mcu: 'Processeur', uarts: 'Ports série', bec: 'Régulateurs', escA: 'ESC (A)', escfw: 'Firmware ESC', gyro: 'Gyroscope', baro: 'Baromètre', bb: 'Blackbox', osd: 'OSD analogique', rx: 'Récepteur intégré', sys: 'Système', taille: 'Taille', vmin: 'Tension min (V)', vmax: 'Tension max (V)', pmax: 'Puissance max (mW)', camI: 'Caméra incluse', camT: 'Taille caméra (mm)', cmd: 'Pilotage depuis Betaflight', proto: 'Protocole', sortie: 'Sortie', ant: 'Antennes', baie: 'Baie externe', forme: 'Forme', ecran: 'Écran', bande: 'Bande (GHz)', conn: 'Connecteur', pol: 'Polarisation', gain: 'Gain (dBi)', chimie: 'Chimie', s: 'Cellules', mah: 'Capacité (mAh)', c: 'Décharge (C)', puce: 'Puce', compas: 'Compas', note: 'Conseil', w: 'Puissance (W)' };
  const en3D = ['chassis', 'moteur', 'helice', 'elec', 'esc', 'video', 'camera', 'batterie'].includes(p.cat === 'elec' && p.type === 'esc' ? 'esc' : p.cat);
  return `<div class="plaque fiche"><div class="r ec"><h3>${esc(p.marque)} ${esc(p.nom)}</h3><button class="btn t pt_" data-a="fiche:">Fermer</button></div>
  ${illusIA(p)}${photoPerso(p.id)}${en3D ? `<div class="scene piece" id="scp" data-p="${p.id}"><div class="att">Vue 3D de la pièce…</div><span class="leg">Vue 3D aux vraies dimensions, glisse pour tourner</span></div>` : ''}
  <p class="x-normal p" style="margin:8px 0">${esc(specsN(p))}</p>${pmHtml(p.cat === 'elec' && p.type === 'esc' ? 'esc' : p.cat, p, B_(), null).replace('<details class="pm"', '<details class="pm" open')}<dl class="kv x-expert">${kv.map(([k, v]) => `<dt>${NOMS[k] || k}</dt><dd>${esc(v === 1 && ['baro', 'osd', 'camI', 'compas'].includes(k) ? 'oui' : v === 0 ? 'non' : k === 'classe' ? CLASSES[v]?.[0] : k === 'sys' ? L_(v).map(x => SYS[x] || x).join(', ') : k === 'proto' ? L_(v).map(x => PROTO[x] || x).join(', ') : k === 'chimie' ? CHIMIE[v] : v)}</dd>`).join('')}</dl>
  ${p.cat === 'elec' || p.cat === 'video' || p.cat === 'rx' || p.cat === 'gps' ? `<button class="btn s pt_" data-va="regler/cablage">Voir son câblage avec ton drone</button>` : ''}
  <h4>Voir, se documenter (avec internet)</h4><div class="liens">${lienExt('https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(qAchat(p)), 'Vraies photos', 'Les images officielles du produit')}${lienExt(notice(p)[0], 'Notice et câblage officiels (PDF)', notice(p)[1])}${SITES_MARQUE[p.marque] ? lienExt(SITES_MARQUE[p.marque], 'Site de ' + esc(p.marque), 'Fiches officielles') : ''}</div>
  <h4>Acheter (avec internet)</h4><div class="liens">${liensAchat(p).map(([n, u]) => lienExt(u, n, 'Recherche de cette pièce')).join('')}</div></div>`;
}
const CHAMPS_AJOUT = { chassis: 'classe hel emp poids fc mot cam vtx', moteur: 'stator kv poids mont axe cel imax', helice: 'd pas pales fix poids', elec: 'type mcu mont uarts bec cel escA rx poids', esc: 'mont cel escA poids', video: 'sys taille vmin vmax pmax poids camI camT', camera: 'sys taille poids', rx: 'proto sortie poids', antenne: 'bande conn pol gain poids', batterie: 'chimie s mah c poids conn', gps: 'puce compas poids', acc: 'poids note', radio: 'proto baie', lunettes: 'sys ecran', chargeur: 'w cel' };
function formAjout(k) {
  const ex = CATS[k === 'esc' ? 'elec' : k].find(p => k !== 'esc' || p.type === 'esc');
  return `<form class="plaque" id="fajout" style="margin:10px 0"><h3>Ajouter ma pièce</h3><p class="p g">Recopie les valeurs de sa fiche. Les exemples viennent d’une pièce du catalogue.</p>
  <div class="champs"><div><label>Marque</label><input name="marque" required></div><div><label>Nom</label><input name="nom" required></div>${CHAMPS_AJOUT[k].split(' ').map(c => `<div><label>${c}</label><input name="${c}" placeholder="${esc(ex?.[c] ?? '')}"></div>`).join('')}<div><label>prix (€)</label><input name="prix" inputmode="decimal"></div></div>
  <div class="btns"><button class="btn">Ajouter au catalogue</button><button type="button" class="btn t" data-a="ajoute:">Annuler</button></div></form>`;
}
document.addEventListener('submit', e => { if (e.target.id !== 'fajout') return; e.preventDefault(); const k = V.ajout, f = new FormData(e.target), p = { id: 'perso-' + uid(), cat: k === 'esc' ? 'elec' : k, marque: '', nom: '' };
  for (const [c, v] of f) { const x = String(v).trim(); if (!x) continue; p[c] = /^-?(0|[1-9]\d*)([.,]\d+)?$/.test(x) ? +x.replace(',', '.') : x; } if (k === 'esc') p.type = 'esc'; if (k === 'moteur' && p.stator) p.stator = String(p.stator).padStart(4, '0');
  (D.pieces ||= []).push(p); pieceAjoutee(p); V.ajout = null; sauve(); toast('Pièce ajoutée au catalogue'); redessine(); });

ACT.etape = k => { V.etape = k; V.fiche = null; redessine(); scrollTo({ top: $('.etapes_')?.offsetTop - 70 || 0 }); };
ACT.suivante = () => { const et = etapesDe(B_()), i = et.indexOf(V.etape); V.etape = et[Math.min(i + 1, et.length - 1)]; V.fiche = null; redessine(); scrollTo({ top: ($('.etapes_')?.offsetTop || 80) - 70 }); };
ACT.choisit = (v, a, e) => { if (e.target.closest('[data-a^="fiche"]')) return; const [k, id] = v.split(':'), b = B_();
  if (k === 'acc') { b.acc = b.acc || []; b.acc = b.acc.includes(id) ? b.acc.filter(x => x !== id) : [...b.acc, id]; }
  else { b[k] = b[k] === id ? null : id; if (k === 'elec' && PIECE[id]?.type !== 'fc') b.esc = null; if (k === 'video' && PIECE[id]?.camI) b.camera = null; }
  sauve(); const y = scrollY; redessine(); scrollTo(0, y); vue3D?.maj(b); };
ACT.fiche = id => { V.fiche = V.fiche === id ? null : id || null; redessine(); montrePhotos(); const sc = $('#scp'); if (sc) { const p = PIECE[sc.dataset.p], c = p.cat === 'elec' && p.type === 'esc' ? 'esc' : p.cat; monte3D(sc, { ...B_(), [p.cat]: p.id, ...(c === 'esc' ? { elec: p.id } : {}), ...(c === 'helice' ? { moteur: B_().moteur || 'tmv2306' } : {}) }, { seul: c, tourne: true }); } };
ACT.filtre = v => { const [k, c] = v.split(':'); V.filtre[k] = c; redessine(); };
ACT.q = (k, a) => { V.q[k] = a.value; const pos = a.selectionStart; redessine(); const n = $(`[data-in="q:${k}"]`); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
ACT.bnom = (v, a) => { B_().nom = a.value; sauve(); };
ACT.types = () => { V.types = !V.types; redessine(); };
ACT.type = i => { const [n, , b] = MODELES_DRONES[+i]; D.build = { nom: n, acc: [], ...JSON.parse(JSON.stringify(b)) }; V.types = false; V.etape = 'chassis'; sauve(); redessine(); vue3D?.maj(D.build); toast('Base « ' + n + ' » chargée'); };
ACT.vide = () => { if (!confirm('Vider toutes les pièces de ce drone ?')) return; D.build = neuf(); V.etape = 'chassis'; sauve(); redessine(); vue3D?.maj(D.build); };
ACT.garde = () => { const b = B_(); b.id ||= uid(); b.t = Date.now(); D.builds = [b, ...D.builds.filter(x => x.id !== b.id)].map(x => JSON.parse(JSON.stringify(x))); sauve(); toast('« ' + b.nom + ' » est dans Mes drones'); };
ACT.ajoute = k => { V.ajout = V.ajout === k || !k ? null : k; redessine(); };
ACT.v3 = (k, a) => { if (k === 'noms') { V.lab3 = !(vue3D?.nomsVus?.() ?? V.lab3 ?? true); vue3D?.noms(); a.setAttribute('aria-pressed', V.lab3); return; } if (k === 'eclate') { V.ecl = !V.ecl; vue3D?.eclate(V.ecl); } else { V.hel = !V.hel; vue3D?.helices(V.hel); } a.setAttribute('aria-pressed', k === 'eclate' ? V.ecl : V.hel); };
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.piece[role=button]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('page', e => { if (e.detail.p !== 'composer') return; const sc = $('#sc3d'); if (sc) monte3D(sc, B_(), { helices: V.hel }).then(v => { if (v && V.ecl) v.eclate(1); }); });

/* ---------- mes drones ---------- */
function vueMes() {
  return `<div class="r ec wrap"><h2>Mes drones</h2><button class="btn" data-a="nouveau">Nouveau drone</button></div><p class="g" style="margin:6px 0 16px">Enregistrés sur cet appareil${MOI ? ' et dans ta sauvegarde si elle est activée' : ''}.</p>
  ${D.builds.length ? `<div class="grille">${D.builds.map(b => { const r = b.moteur && b.helice && b.batterie ? analyse(b, { rapide: 1 }) : null; return `<div class="carte"><b>${esc(b.nom)}</b><span class="g">${esc(CLASSES[PIECE[b.chassis]?.classe]?.[0] || 'Sans châssis')}${r ? ` · ${nb(r.masse, 0)} g · ${nb(r.vmax.v * 3.6, 0)} km/h · ${nb(r.temps.freestyle, 1)} min` : ''}</span><span class="g">${nb(prixBuild(b), 0)} €</span><div class="btns" style="margin-top:6px"><button class="btn pt_" data-a="ouvre:${b.id}">Ouvrir</button><button class="btn s pt_" data-a="dupli:${b.id}">Dupliquer</button><button class="btn t x pt_" data-a="suppr:${b.id}">Supprimer</button></div></div>`; }).join('')}</div>` : `<div class="vide"><p>Aucun drone enregistré. Compose un drone, puis touche Enregistrer.</p><button class="btn" data-va="composer/pieces">Composer un drone</button></div>`}`;
}
ACT.nouveau = () => { D.build = neuf(); V.etape = 'chassis'; sauve(); va('composer', 'pieces'); };
ACT.ouvre = id => { const b = D.builds.find(x => x.id === id); if (b) { D.build = JSON.parse(JSON.stringify(b)); sauve(); va('composer', 'pieces'); } };
ACT.dupli = id => { const b = D.builds.find(x => x.id === id); if (!b) return; const c = { ...JSON.parse(JSON.stringify(b)), id: uid(), nom: b.nom + ' (copie)' }; D.builds.unshift(c); sauve(); redessine(); };
ACT.suppr = id => { if (!confirm('Supprimer ce drone ?')) return; D.builds = D.builds.filter(x => x.id !== id); sauve(); redessine(); };
