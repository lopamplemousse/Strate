// Strate, par lopamplemousse. Tous droits réservés.
// Calculs : chaque chiffre avec sa façon d'être calculé, en mots simples. Et un bac à sable pour tout essayer.
const ENV = () => ({ t: 15, alt: 100, hum: 50, charge: 0, style: 'freestyle', ...D.calc });
function vueCalculs() {
  const b0 = B_(), e = ENV(), sb = V.sb;
  if (!(b0.moteur && b0.helice && b0.batterie)) return `<div class="vide"><h2>Il manque des pièces</h2><p>Pour calculer, choisis au moins le châssis, les moteurs, les hélices et la batterie. Ou pars d’un drone type.</p><button class="btn" data-va="composer/pieces">Composer</button></div>`;
  const b = sb ? bacASable(b0, sb) : b0, r = analyse(b, sb ? { ...e, charge: (e.charge || 0) + (sb.plus || 0) } : e); if (!r) return '<p>Calcul impossible avec ces pièces.</p>';
  const mo = PIECE[b.moteur], he = PIECE[b.helice], ba = PIECE[b.batterie], style = e.style;
  const ch = (n, t, u, step = 1) => `<div><label for="env-${n}">${t}${u ? ` (${u})` : ''}</label><input id="env-${n}" type="number" step="${step}" data-in="env:${n}" value="${esc(e[n])}"></div>`;
  const twrTxt = r.twr < 2 ? 'Ne décollera presque pas : ajoute de la poussée ou enlève du poids.' : r.twr < 3.5 ? 'Doux : bien pour porter une caméra ou apprendre.' : r.twr < 7 ? 'Vif et polyvalent.' : r.twr < 11 ? 'Très nerveux : freestyle et course.' : 'Extrême : beaucoup de puissance, à doser au gaz.';
  const chiffre = (v, u, t, al) => `<div class="chiffre ${al ? 'alerte' : ''}"><b>${v}<small>${u}</small></b><span>${t}</span></div>`;
  return `<div class="r ec wrap"><h2>${esc(b0.nom)}${sb ? ' (bac à sable)' : ''}</h2><button class="btn ${sb ? 'b' : 's'} pt_" data-a="sb">${sb ? 'Quitter le bac à sable' : 'Essayer d’autres valeurs'}</button></div>
  ${sb ? sbHtml(b0, sb) : ''}
  <div class="plaque" style="margin-top:14px"><h3>Conditions du vol</h3><p class="p g">L’air plus chaud, plus haut ou plus humide est moins dense : les hélices poussent moins.</p><div class="champs">${ch('t', 'Température', '°C')}${ch('alt', 'Altitude', 'm', 50)}${ch('hum', 'Humidité', '%', 5)}${ch('charge', 'Charge utile ajoutée', 'g', 10)}</div>
  <label>Façon de voler</label>${seg('style', Object.entries(STYLES).map(([k, [t]]) => [k, t]), style)}</div>
  <div class="chiffres" style="margin-top:14px">
    ${chiffre(nb(r.masse, 0), 'g', 'Poids au décollage', D.calc.poidsMax && r.masse > D.calc.poidsMax)}${chiffre(nb(r.Tg, 0), 'g', 'Poussée maximale (4 moteurs)')}${chiffre(nb(r.twr, 1), '×', 'Rapport poussée / poids', r.twr < 2)}
    ${chiffre(nb(r.gh * 100, 0), '%', 'Gaz pour tenir en l’air', r.gh > .55)}${chiffre(nb(r.vmax.v * 3.6, 0), 'km/h', 'Vitesse de pointe')}${chiffre(nb(r.temps[style], 1), 'min', 'Temps de vol, ' + STYLES[style][0].toLowerCase())}
    ${chiffre(nb(r.hov.Ib, 1), 'A', 'Courant en vol stationnaire')}${chiffre(nb(r.cPic, 0), 'A', 'Courant à plein gaz', r.cPic > r.cBat * 1.6)}${chiffre(nb(r.chargeMax, 0), 'g', 'Charge utile confortable')}
    ${chiffre(nb(r.pleinF.rpm, 0), 'tr/min', 'Vitesse des moteurs à fond')}${chiffre(nb(r.mach, 2), 'Mach', 'Vitesse en bout de pale', r.mach > .75)}${chiffre(nb(r.wh, 1), 'Wh', 'Énergie de la batterie')}
  </div>
  <p class="p g" style="margin-top:8px">${twrTxt} Densité de l’air : ${nb(r.rho, 3)} kg/m³ (1,225 au niveau de la mer à 15 °C).</p>
  <div class="sec"><h2>Poussée et courant selon le gaz</h2>${grapheGaz(r)}<p class="p g">Trait plein : poussée totale en grammes. Trait jaune : courant tiré à la batterie. Pointillés : le poids à soulever.</p></div>
  <div class="sec"><h2>Temps de vol selon ta façon de voler</h2><div class="defile"><table class="t"><tr><th>Façon de voler</th><th>Courant moyen</th><th class="n">Temps</th></tr>${Object.entries(STYLES).map(([k, [t, f]]) => `<tr><td>${t}</td><td>${nb(Math.min(r.hov.Ib * f, r.plein.Ib * .92), 1)} A</td><td class="n"><b>${nb(r.temps[k], 1)} min</b></td></tr>`).join('')}</table></div>
  <p class="p g">On garde ${nb(r.B.util * 100, 0)} % de la batterie (${nb(r.cap / 60 * 1000, 0)} mAh sur ${ba.mah}) : la vider plus l’abîme.</p></div>
  <div class="sec"><h2>Comment c’est calculé</h2>${explications(r, b, e)}</div>
  <div class="sec"><h2>Ce qu’il faut surveiller</h2><div style="display:grid;gap:8px">${surveiller(r, b).map(([t, x]) => `<div class="note ${t}">${ico(t === 'n' ? 'alerte' : t === 'a' ? 'alerte' : 'ok')}<span>${x}</span></div>`).join('')}</div></div>`;
}
ACT.env = (n, a) => { D.calc = { ...ENV(), [n]: num(a.value) ?? 0 }; sauve(); clearTimeout(ACT.env.t); ACT.env.t = setTimeout(() => { const id = document.activeElement?.id; redessine(); if (id) { const x = document.getElementById(id); x?.focus(); } }, 350); };
ACT['seg:style'] = v => { D.calc = { ...ENV(), style: v }; sauve(); };
function grapheGaz(r) {
  const W = 640, H = 240, p = 38, maxT = Math.max(...r.courbe.map(c => c.T)), maxI = Math.max(...r.courbe.map(c => c.I)), x = g => p + g * (W - p * 2), yT = v => H - p - v / maxT * (H - p * 1.6), yI = v => H - p - v / maxI * (H - p * 1.6);
  const ligne = (f, cl) => `<path class="${cl}" d="${r.courbe.map((c, i) => (i ? 'L' : 'M') + x(c.g).toFixed(1) + ' ' + f(c).toFixed(1)).join('')}"/>`;
  return `<div class="graphe"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Poussée et courant selon le gaz"><path class="axe" d="M${p} ${H - p}H${W - p}M${p} ${p / 2}V${H - p}"/>${[0, .25, .5, .75, 1].map(g => `<text x="${x(g)}" y="${H - p + 18}" text-anchor="middle">${g * 100} %</text>`).join('')}
  <text x="${p - 6}" y="${yT(maxT) + 4}" text-anchor="end">${nb(maxT, 0)} g</text><text x="${W - p + 6}" y="${yI(maxI) + 4}">${nb(maxI, 0)} A</text>${ligne(c => yT(c.T), 'c1')}${ligne(c => yI(c.I), 'c2')}<path class="c3" d="M${p} ${yT(r.masse)}H${W - p}"/><text x="${W - p}" y="${yT(r.masse) - 6}" text-anchor="end">poids ${nb(r.masse, 0)} g</text>
  <circle cx="${x(r.gh)}" cy="${yT(r.masse)}" r="5" fill="var(--ink)"/><text x="${x(r.gh) + 8}" y="${yT(r.masse) + 18}">stationnaire ${nb(r.gh * 100, 0)} %</text></svg></div>`;
}
function explications(r, b, e) {
  const mo = PIECE[b.moteur], he = PIECE[b.helice], ba = PIECE[b.batterie], M = r.X.M, P = r.X.P;
  return pli('Le poids', `<p>On additionne toutes les pièces : 4 moteurs, 4 hélices, la batterie, l’électronique, la vidéo, et environ 8 % du châssis pour les vis, câbles et colliers. Sans batterie : <b>${nb(r.masseSansBat, 0)} g</b>. Avec : <b>${nb(r.masse, 0)} g</b>${e.charge ? `, dont ${e.charge} g de charge` : ''}.</p>`, { d: nb(r.masse, 0) + ' g' })
  + pli('La densité de l’air', `<p>Une hélice pousse de l’air : moins il y en a, moins elle pousse. On part de la pression au niveau de la mer, on la baisse avec l’altitude, puis on tient compte de la température et de la vapeur d’eau.</p><p>Ici : ${e.t} °C, ${e.alt} m, ${e.hum} % d’humidité, soit <b>${nb(r.rho, 3)} kg/m³</b>. À 2 000 m, un drone perd environ 20 % de poussée.</p>`, { d: nb(r.rho, 3) + ' kg/m³' })
  + pli('La vitesse des moteurs', `<p>Le <b>KV</b> dit combien de tours par minute fait le moteur par volt, sans hélice : ${mo.kv} KV × ${nb(ba.s * r.B.plein, 1)} V = <b>${nb(r.rpmVide, 0)} tr/min</b> à vide.</p><p>Avec l’hélice, le moteur ralentit jusqu’au point où il force autant que l’hélice résiste. Strate le calcule avec la résistance du bobinage (${nb(M.Rm * 1000, 0)} mΩ, estimée d’après le stator ${mo.stator}) et le courant à vide (${nb(M.I0, 2)} A). Résultat à plein gaz : <b>${nb(r.pleinF.rpm, 0)} tr/min</b>.</p>`, { d: nb(r.pleinF.rpm, 0) + ' tr/min' })
  + pli('La poussée', `<p>Poussée d’une hélice = Ct × densité de l’air × (tours par seconde)² × diamètre⁴. Le diamètre compte énormément : une hélice deux fois plus grande pousse 16 fois plus au même régime.</p><p>Le coefficient Ct vient du pas (${nb(he.pas, 2)} pouces, l’avance théorique par tour) et du nombre de pales (${he.pales}) : ici <b>${nb(P.Ct, 3)}</b>${r.carene ? ', un peu plus grâce au carénage' : ''}. À plein gaz, batterie à mi-charge : <b>${nb(r.plein.Ttot / G0 * 250, 0)} g par moteur</b>, ${nb(r.Tg, 0)} g en tout.</p>`, { d: nb(r.Tg, 0) + ' g' })
  + pli('Le rapport poussée / poids', `<p>C’est la poussée maximale divisée par le poids : <b>${nb(r.twr, 1)}</b>. En dessous de 2, le drone peine. De 3 à 5, il est doux. De 6 à 12, il est nerveux. Les drones de course dépassent souvent 12.</p>`, { d: nb(r.twr, 1) + ' ×' })
  + pli('Le courant et la batterie', `<p>Chaque moteur tire un courant qui dépend de l’effort de l’hélice. L’ESC transforme la tension de la batterie, avec environ 5 % de pertes. La batterie a une résistance interne (environ ${nb(r.B.ri * 1000, 0)} mΩ pour ce pack) : plus on tire, plus sa tension baisse.</p><p>À plein gaz : <b>${nb(r.cPic, 0)} A</b>. La batterie annonce ${ba.c}C × ${nb(ba.mah / 1000, 2)} Ah = ${nb(r.cBat, 0)} A. Les chiffres C des fabricants sont souvent optimistes.</p>`, { d: nb(r.cPic, 0) + ' A' })
  + pli('Le gaz en vol stationnaire', `<p>On cherche le gaz qui donne une poussée égale au poids : <b>${nb(r.gh * 100, 0)} %</b>, pour ${nb(r.hov.Ib, 1)} A. Idéal entre 20 et 40 % : il reste de la réserve pour remonter vite. Au-dessus de 50 %, le drone est lourd pour ses moteurs.</p><p>Efficacité en stationnaire : <b>${nb(r.effHov, 1)} g par watt</b>.</p>`, { d: nb(r.gh * 100, 0) + ' %' })
  + pli('La vitesse de pointe', `<p>Pour avancer, le drone penche : une partie de la poussée le porte, l’autre le tire en avant. Plus il va vite, plus l’air freine (la traînée grandit avec le carré de la vitesse) et moins l’hélice pousse, car l’air arrive déjà vite sur elle.</p><p>La vitesse de pas (tours × pas) donne la limite haute : ${nb(r.vmax.vp * 3.6, 0)} km/h. L’équilibre est atteint vers <b>${nb(r.vmax.v * 3.6, 0)} km/h</b>, penché à ${nb(r.vmax.angle, 0)}°. Le vent, la batterie qui se vide et la forme exacte du drone changent ce chiffre de 10 à 20 %.</p>`, { d: nb(r.vmax.v * 3.6, 0) + ' km/h' })
  + pli('Le temps de vol', `<p>Temps = capacité utilisable ÷ courant moyen. On garde ${nb(r.B.util * 100, 0)} % de la batterie. Le courant moyen part du stationnaire (${nb(r.hov.Ib, 1)} A) multiplié selon la façon de voler : ×1,2 en balade, ×3,4 en freestyle, ×4,3 en course.</p>`, { d: nb(r.temps[e.style], 1) + ' min' })
  + pli('La charge utile', `<p>On garde au moins 2 fois plus de poussée que de poids pour piloter sans risque : il reste <b>${nb(r.chargeMax, 0)} g</b> pour une caméra ou un objet. Au maximum absolu (1,4 fois le poids, très mou et dangereux), ${nb(r.chargeLimite, 0)} g.</p>`, { d: nb(r.chargeMax, 0) + ' g' })
  + pli('Le bout des pales', `<p>Le bout d’une pale va à ${nb(r.tip, 0)} m/s, soit Mach ${nb(r.mach, 2)}. Au-delà de Mach 0,7 environ, l’hélice devient bruyante et perd du rendement.</p>`, { d: 'Mach ' + nb(r.mach, 2) })
  + pli('L’énergie et l’avion', `<p>Énergie = tension nominale × capacité : ${ba.s} × ${nb(r.B.nom, 2)} V × ${nb(ba.mah / 1000, 2)} Ah = <b>${nb(r.wh, 1)} Wh</b>. En avion, les batteries vont en cabine, sous 100 Wh chacune sans accord de la compagnie.</p>`, { d: nb(r.wh, 1) + ' Wh' })
  + `<p class="p g" style="margin-top:12px">Ces calculs donnent un ordre de grandeur fiable pour comparer des pièces entre elles. Un banc de poussée réel peut différer de 10 à 15 %.</p>`;
}
function surveiller(r, b) {
  const o = [], mo = PIECE[b.moteur]; if (r.twr < 2) o.push(['n', 'Poussée trop faible : le drone ne pourra pas voler correctement.']);
  if (r.gh > .55) o.push(['a', 'Plus de la moitié du gaz pour tenir en l’air : le drone est trop lourd pour ses moteurs.']);
  if (r.plein.I > mo.imax * 1.1) o.push(['a', `Chaque moteur tire ${nb(r.plein.I, 0)} A à fond pour ${mo.imax} A annoncés : il va chauffer. Prends un pas d’hélice plus petit ou un KV plus bas.`]);
  if (r.escA && r.plein.I > r.escA) o.push(['a', `L’ESC tient ${r.escA} A par moteur, il en voit ${nb(r.plein.I, 0)} à fond : pointes brèves seulement.`]);
  if (r.cPic > r.cBat * 1.6) o.push(['a', 'La batterie est sollicitée bien au-delà de son chiffre C : tension qui s’effondre et pack qui gonfle.']);
  if (r.mach > .75) o.push(['a', 'Bout de pale proche de la vitesse du son : bruit et perte de rendement.']);
  if (r.temps.calme < 3) o.push(['a', 'Moins de 3 minutes même en balade : prends une batterie plus grosse si le poids le permet.']);
  if (!o.length) o.push(['', 'Rien d’inquiétant : les pièces travaillent dans leurs limites.']); return o;
}
/* bac à sable : on garde le drone, on change des valeurs pour voir l'effet */
ACT.sb = () => { const b = B_(), m = PIECE[b.moteur], h = PIECE[b.helice], ba = PIECE[b.batterie]; V.sb = V.sb ? null : { kv: m.kv, s: ba.s, mah: ba.mah, d: h.d, pas: h.pas, pales: h.pales, plus: 0 }; redessine(); };
ACT.sbv = (k, a) => { V.sb[k] = num(a.value); const o = a.parentElement.querySelector('output'); if (o) o.textContent = a.value; clearTimeout(ACT.sbv.t); ACT.sbv.t = setTimeout(() => { const y = scrollY; redessine(); scrollTo(0, y); $(`[data-in="sbv:${k}"]`)?.focus(); }, 120); };
function sbHtml(b, sb) { const r = (k, t, a, z, st, u) => `<div><label>${t} <output>${sb[k]}</output> ${u}</label><input type="range" min="${a}" max="${z}" step="${st}" value="${sb[k]}" data-in="sbv:${k}"></div>`;
  return `<div class="plaque" style="margin-top:12px"><p class="p g">Change une valeur, tout est recalculé. Ton drone n’est pas modifié.</p><div class="champs">${r('kv', 'KV moteur', 300, 30000, 50, 'KV')}${r('s', 'Cellules', 1, 8, 1, 'S')}${r('mah', 'Capacité', 150, 9000, 50, 'mAh')}${r('d', 'Diamètre hélice', 1, 14, .1, 'pouces')}${r('pas', 'Pas hélice', .8, 7, .1, 'pouces')}${r('pales', 'Pales', 2, 6, 1, '')}${r('plus', 'Poids ajouté', 0, 1500, 10, 'g')}</div></div>`; }
function bacASable(b, sb) { const m = { ...PIECE[b.moteur], id: 'sb-m', kv: sb.kv }, h = { ...PIECE[b.helice], id: 'sb-h', d: sb.d, pas: sb.pas, pales: sb.pales }, b0 = PIECE[b.batterie], k = sb.mah / b0.mah * sb.s / b0.s, ba = { ...b0, id: 'sb-b', s: sb.s, mah: sb.mah, poids: b0.poids * k };
  PIECE['sb-m'] = m; PIECE['sb-h'] = h; PIECE['sb-b'] = ba; return { ...b, moteur: 'sb-m', helice: 'sb-h', batterie: 'sb-b', charge: (sb.plus || 0) }; }
