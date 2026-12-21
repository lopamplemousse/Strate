// Strate, par lopamplemousse. Tous droits réservés.
// Les + et les − d'une pièce, comparée aux pièces de sa famille, et ce qu'elle donne sur ton drone.
const medi = (l, f) => { const v = l.map(f).filter(x => x != null && isFinite(x)).sort((a, b) => a - b); return v.length ? v[v.length >> 1] : null; };
function plusMoins(k, p, b) {
  const P = [], M = [], c = p.cat, sd = x => stator(x.stator);
  const fam = (CATS[c] || []).filter(x => x !== p && (k === 'esc' ? x.type === 'esc' : c !== 'elec' || x.type !== 'esc') && (c === 'chassis' ? x.classe === p.classe : c === 'moteur' ? Math.abs(sd(x).d - sd(p).d) <= 3 : c === 'helice' ? Math.abs(x.d - p.d) < .6 : c === 'batterie' ? x.s === p.s : c === 'video' ? (x.sys === 'analog') === (p.sys === 'analog') : true));
  const mp = medi(fam, x => x.poids), mprix = medi(fam, x => x.prix);
  if (p.poids != null && mp) { const r = p.poids / mp; if (r < .87) P.push(`Plus léger que la moyenne de sa famille (${nb(p.poids, 1)} g contre ${nb(mp, 0)} g)`); else if (r > 1.15) M.push(`Plus lourd que la moyenne de sa famille (${nb(p.poids, 1)} g contre ${nb(mp, 0)} g)`); }
  if (p.prix && mprix) { if (p.prix < mprix * .8) P.push('Moins cher que la plupart'); else if (p.prix > mprix * 1.3) M.push('Plus cher que la plupart'); }
  if (c === 'chassis') { const st = { deadcat: ['Les hélices restent hors de l’image', 'Un peu moins équilibré qu’un X'], truex: ['Réactions identiques dans tous les sens : précis', 'Plus long de l’avant à l’arrière'], squashx: ['Plus stable d’avant en arrière', ''], x: ['Polyvalent : freestyle comme balade', ''], duct: ['Hélices protégées : vole près des gens et à l’intérieur', 'Moins rapide, sensible au vent'], whoop: ['Hélices protégées, quasi incassable en intérieur', 'Craint le vent dehors'], tooth: ['Très léger et silencieux', 'Fragile en cas de gros choc'] }[p.style];
    if (st) { P.push(st[0]); if (st[1]) M.push(st[1]); } if (p.hel >= 7) { P.push('Grandes hélices : vols longs et posés'); M.push('Encombrant et moins vif'); } else if (p.hel <= 3) { P.push('Petit : pour l’intérieur et les petits espaces'); M.push('Peu d’autonomie'); } }
  if (c === 'moteur') { const mk = medi(fam, x => x.kv), mv = medi(fam, x => sd(x).d ** 2 * sd(x).h), v = sd(p).d ** 2 * sd(p).h;
    if (mk && p.kv > mk * 1.1) { P.push(`KV élevé (${p.kv}) : plus vif et plus rapide`); M.push('Consomme et chauffe plus : vols plus courts'); } else if (mk && p.kv < mk * .9) { P.push(`KV bas (${p.kv}) : plus économe et plus coupleux`); M.push('Moins nerveux'); }
    if (mv && v > mv * 1.12) P.push('Stator volumineux : plus de couple pour de grandes hélices'); else if (mv && v < mv * .88) P.push('Stator compact : réagit vite'); if (p.imax && p.imax >= 45) P.push(`Encaisse beaucoup de courant (${p.imax} A)`); }
  if (c === 'helice') { const r = p.pas / p.d, mr = medi(fam, x => x.pas / x.d);
    if (mr && r > mr * 1.08) { P.push('Pas élevé : plus de vitesse'); M.push('Tire plus de courant'); } else if (mr && r < mr * .92) { P.push('Pas faible : douce et économe'); M.push('Moins rapide en pointe'); }
    if (p.pales >= 3) { P.push(`${p.pales} pales : plus d’accroche et de stabilité`); M.push('Un peu moins d’autonomie qu’une bipale'); } else { P.push('Bipale : la plus économe'); M.push('Moins d’accroche dans les virages serrés'); } }
  if (c === 'elec') { if (/H7/.test(p.mcu)) P.push('Processeur H7 : le plus puissant'); else if (/F7/.test(p.mcu)) P.push('Processeur F7 : rapide, plusieurs ports'); else if (/F4/.test(p.mcu)) M.push('Processeur F4 : suffit, mais moins de ports');
    if (p.uarts >= 5) P.push(`${p.uarts} ports série : de la place pour GPS, vidéo, récepteur…`); else if (p.uarts && p.uarts <= 3) M.push(`Seulement ${p.uarts} ports série`);
    if (p.rx) P.push('Récepteur intégré : moins de câbles, moins de poids'); if (p.bb) P.push('Enregistre les vols (blackbox) pour régler finement');
    const ma = medi(fam.filter(x => x.escA), x => x.escA); if (p.escA && ma) { if (p.escA > ma * 1.15) P.push(`ESC costaud (${p.escA} A) : de la marge`); else if (p.escA < ma * .85) M.push(`ESC plus juste (${p.escA} A)`); }
    if (p.type === 'aio') { P.push('Tout-en-un : simple et léger'); M.push('Si une partie grille, on change toute la carte'); } if (p.type === 'stack') { P.push('Deux cartes : on remplace seulement celle qui casse'); M.push('Un peu plus lourd et plus haut'); } }
  if (c === 'video') { if (p.sys === 'analog') { P.push('Latence la plus faible, peu cher, se répare facilement'); M.push('Image floue et parasitée à côté du numérique'); } else if (String(p.sys).startsWith('dji')) { P.push('Image HD très nette, enregistre ton vol'); M.push('Plus cher et plus lourd'); } else if (p.sys === 'hdzero') { P.push('HD avec une latence très faible : idéal en course'); M.push('Image moins fine que DJI'); } else if (p.sys === 'avatar') { P.push('Image HD, bonne portée'); M.push('Lunettes du même système obligatoires'); }
    if (p.camI) P.push('Caméra incluse'); if (p.pmax > 25) M.push(`Monte à ${p.pmax} mW, mais 25 mW seulement sont autorisés en France`); }
  if (c === 'camera') { if (p.taille <= 14) { P.push('Petite et légère'); M.push('Image un peu moins bonne en basse lumière'); } else if (p.taille >= 19) { P.push('Grand capteur : meilleure image dans le contre-jour'); M.push('Plus lourde'); } }
  if (c === 'rx') { if (String(p.proto).startsWith('elrs')) P.push('ExpressLRS : latence faible et grande portée'); if (String(p.proto).includes('crsf') || p.proto === 'crossfire') P.push('Crossfire : passe très bien les obstacles'); if (/2 ×|divers/i.test(p.ant + p.nom)) P.push('Deux antennes : liaison plus sûre dans toutes les positions'); else if (/céramique/.test(p.ant)) { P.push('Antenne intégrée : rien à fixer'); M.push('Portée plus courte qu’une antenne en T'); } }
  if (c === 'antenne') { if (p.pol && p.pol !== 'lin') P.push('Polarisation circulaire : image plus stable quand le drone tourne'); if (p.gain >= 3) { P.push('Gain élevé : porte plus loin dans l’axe'); M.push('Moins bonne sur les côtés et au-dessus'); } }
  if (c === 'batterie') { const mm_ = medi(fam, x => x.mah), mc = medi(fam, x => x.c);
    if (mm_ && p.mah > mm_ * 1.15) { P.push(`Grande capacité (${p.mah} mAh) : vols plus longs`); M.push('Plus lourde : moins vive'); } else if (mm_ && p.mah < mm_ * .85) { P.push('Légère : drone plus vif'); M.push('Vols plus courts'); }
    if (p.chimie === 'liion') { P.push('Li-ion : très grande autonomie pour son poids'); M.push('Peu de courant : pas pour le freestyle ni la course'); } else if (mc && p.c > mc * 1.12) P.push(`Taux de décharge élevé (${p.c}C) : du punch dans les accélérations`); else if (mc && p.c < mc * .85) M.push(`Taux de décharge plus bas (${p.c}C)`); }
  if (c === 'gps') { if (p.compas) P.push('Compas intégré : retour automatique plus précis'); }
  return { P: P.slice(0, 4), M: M.slice(0, 4) };
}
/* la rubrique à dérouler, sous la pièce choisie */
function pmHtml(k, p, b, j) {
  const { P, M } = plusMoins(k, p, b), mo = [...M, ...(j?.att || []).slice(0, 2)];
  let eff = ''; if (['moteur', 'helice', 'batterie', 'chassis'].includes(p.cat) && b.moteur && b.helice && b.batterie) { try { const r = analyse(b, { ...ENV(), rapide: 1 }); eff = `<p class="pm-eff">Avec elle, ton drone : <b>${nb(r.masse, 0)} g</b>, <b>${nb(r.temps[ENV().style], 1)} min</b> de vol, <b>${nb(r.vmax.v * 3.6, 0)} km/h</b> en pointe.</p>`; } catch {} }
  if (!P.length && !mo.length && !eff) return '';
  return `<details class="pm" data-pm="${p.id}"><summary><span>Ce qu’elle t’apporte</span><span class="pm-n">${P.length ? '<i class="pp">' + P.length + ' +</i>' : ''}${mo.length ? '<i class="mm">' + mo.length + ' −</i>' : ''}</span></summary>
    <div class="pm-c">${P.length ? `<ul class="pm-l pp">${P.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${mo.length ? `<ul class="pm-l mm">${mo.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>${eff}</details>`;
}
