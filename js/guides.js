// Strate, par lopamplemousse. Tous droits réservés.
// Guides et fiches : lecteur de pages, sommaire, recherche dans tout le texte, et copie hors ligne à la demande.
const GSUJ = { freecad: 'FreeCAD', cura: 'Cura', blender: 'Blender', factor4: 'UltiMaker Factor 4' };
const GTYP = { cao: 'Guide complet', slicer: 'Guide complet', fiche: 'Fiche pratique', machine: 'Fiche machine', matiere: 'Fiches matières', fds: 'Fiche de sécurité' };
const gPage = (g, n) => `guides/${g}/p${String(n).padStart(3, '0')}.webp`;
const gDe = id => GUIDES.find(g => g.id === id);
V.gq ||= ''; V.gOff ||= null;
/* quels guides sont déjà gardés sur l'appareil */
async function gEtatHorsLigne() {
  if (!('caches' in window)) return;
  try { const c = await caches.open('strate-guides'), cles = new Set((await c.keys()).map(r => new URL(r.url).pathname.replace(/^.*?\/guides\//, 'guides/')));
    const o = {}; GUIDES.forEach(g => { let n = 0; for (let i = 1; i <= g.n; i++) if (cles.has(gPage(g.id, i))) n++; o[g.id] = n; }); V.gOff = o; } catch { V.gOff = {}; }
}
async function gGarde(ids) {
  if (!('caches' in window)) { toast('Ce navigateur ne sait pas garder les pages'); return; }
  const c = await caches.open('strate-guides'), l = ids.flatMap(id => Array.from({ length: gDe(id).n }, (_, i) => gPage(id, i + 1)));
  let fait = 0, rate = 0; V.gCharge = { fait, tot: l.length }; redessine();
  for (let i = 0; i < l.length; i += 6) await Promise.all(l.slice(i, i + 6).map(async u => { try { if (!(await c.match(u))) { const r = await fetch(u); if (!r.ok) throw 0; await c.put(u, r); } fait++; } catch { rate++; } V.gCharge = { fait, tot: l.length }; const b = $('#gbar'); if (b) b.style.width = (fait / l.length * 100) + '%'; }));
  V.gCharge = null; await gEtatHorsLigne(); redessine();
  toast(rate ? `${rate} page${rate > 1 ? 's' : ''} n’ont pas pu être gardées : réessaie avec internet` : 'Gardé sur l’appareil : lisible sans réseau');
}
ACT.ggarde = id => gGarde(id ? [id] : GUIDES.map(g => g.id));
ACT.goublie = async id => { const c = await caches.open('strate-guides'); for (let i = 1; i <= gDe(id).n; i++) await c.delete(gPage(id, i)); await gEtatHorsLigne(); redessine(); toast('Pages retirées de l’appareil'); };
const gGardeTag = g => V.gOff ? (V.gOff[g.id] >= g.n ? '<span class="tag ok">Sur l’appareil</span>' : V.gOff[g.id] ? `<span class="tag">${V.gOff[g.id]}/${g.n} pages gardées</span>` : '') : '';
/* recherche dans le texte de toutes les pages */
function gCherche(q) {
  const m = sansAccent(q).split(/\s+/).filter(x => x.length > 1); if (!m.length) return [];
  const r = []; for (const g of GUIDES) (GUIDES_TXT[g.id] || []).forEach((t, i) => { const s = sansAccent(t); if (m.every(x => s.includes(x))) { const k = s.indexOf(m[0]); r.push({ g, p: i + 1, ext: t.slice(Math.max(0, k - 70), k + 150), score: m.reduce((a, x) => a + s.split(x).length - 1, 0) }); } });
  return r.sort((a, b) => b.score - a.score);
}
const ACC_ = { a: 'àâä', e: 'éèêë', i: 'îï', o: 'ôö', u: 'ùûü', c: 'ç' };
const gMarque = (t, q) => { let h = esc(t); for (const x of sansAccent(q).split(/\s+/).filter(x => x.length > 1)) { const re = new RegExp(x.split('').map(c => /[a-z]/.test(c) ? `[${c}${ACC_[c] || ''}]` : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(''), 'gi'); h = h.replace(re, m => `<mark>${m}</mark>`); } return h; };
/* la page des guides */
function iGuides(s) {
  if (s[1]) return gLecteur(decodeURIComponent(s[1]), +s[2] || 1);
  if (!V.gOff) gEtatHorsLigne().then(() => location.hash.includes('guides') && redessine());
  const q = V.gq.trim(), res = q.length > 1 ? gCherche(q) : null, nbP = GUIDES.reduce((a, g) => a + g.n, 0);
  const carte = g => `<button class="gcarte" data-va="imprimer/guides/${g.id}"><span class="gcouv"><img loading="lazy" alt="" src="${gPage(g.id, 1)}" onerror="this.remove()"></span><span class="gtx"><span class="p g">${GTYP[g.typ]} · ${g.n} page${g.n > 1 ? 's' : ''}</span><b>${esc(g.t)}</b><span class="p">${esc(g.res)}</span>${gGardeTag(g)}</span></button>`;
  const groupe = (t, l) => l.length ? `<div class="sec"><h2>${t}</h2><div class="gliste">${l.map(carte).join('')}</div></div>` : '';
  return `<div class="r wrap ec"><p class="g">Les ${GUIDES.length} documents d’origine, page par page (${nbP} pages). Leur contenu est repris et mis en ordre dans <button class="lien" data-va="imprimer/fiches">les cinq fiches</button> : commence plutôt par là.</p>
    ${V.gCharge ? `<div class="gprog"><span id="gbar" style="width:${V.gCharge.fait / V.gCharge.tot * 100}%"></span></div>` : `<button class="btn s pt_" data-a="ggarde:">${ico('dl')} Tout garder hors ligne (≈ 20 Mo)</button>`}</div>
  <div class="cherche" style="margin-top:12px">${ico('cherche')}<input type="search" placeholder="Contrainte, recuit, Breakaway, couture, hélice…" value="${esc(V.gq)}" data-in="gq" aria-label="Chercher dans les guides"></div>
  ${res ? `<div class="sec"><h2>${res.length ? res.length + ' page' + (res.length > 1 ? 's' : '') + ' trouvée' + (res.length > 1 ? 's' : '') : 'Rien trouvé'}</h2>${res.length ? `<div class="gres">${res.slice(0, 60).map(r => `<button data-va="imprimer/guides/${r.g.id}/${r.p}"><span class="p g">${esc(r.g.t)} · page ${r.p}</span><span>${gMarque((r.ext.length > 200 ? r.ext.slice(0, 200) + '…' : r.ext), q)}</span></button>`).join('')}</div>` : '<p class="g">Essaie un autre mot, ou moins de mots.</p>'}</div>` : `
  ${Object.entries(GSUJ).map(([k, t]) => groupe(t, GUIDES.filter(g => g.suj === k && g.typ !== 'fds'))).join('')}
  ${groupe('Fiches de données de sécurité', GUIDES.filter(g => g.typ === 'fds'))}
  <div class="sec"><h2>Les pièces des cours</h2><p class="g">Les fichiers des tutoriels sont dans la bibliothèque, avec leur aperçu 3D et le fichier FreeCAD d’origine.</p><div class="btns"><button class="btn s" data-a="gfich">${ico('cube')} Voir les ${FICHIERS.length} pièces</button></div></div>`}`;
}
ACT.gq = (v, a) => { V.gq = a.value; const pos = a.selectionStart; redessine(); const n = $('[data-in="gq"]'); n?.focus(); n?.setSelectionRange(pos, pos); };
/* le lecteur */
function gLecteur(id, p) {
  const g = gDe(id); if (!g) return `<div class="vide"><p>Ce guide n’existe pas.</p><button class="btn" data-va="imprimer/guides">Tous les guides</button></div>`;
  p = Math.min(g.n, Math.max(1, p)); const tx = (GUIDES_TXT[id] || [])[p - 1] || '', off = V.gOff?.[id] >= g.n, q = V.gq.trim();
  const toc = g.toc.length ? g.toc : Array.from({ length: g.n }, (_, i) => [0, i + 1, 'Page ' + (i + 1)]), ici = toc.reduce((a, t, i) => t[1] <= p ? i : a, 0);
  const fichs = FICHIERS.filter(f => f.guide === id), fds = id.startsWith('fds-') ? FDS_CLAIR : null;
  const nav = `<div class="gnav"><button class="btn s" data-va="imprimer/guides/${id}/${p - 1}" ${p > 1 ? '' : 'disabled'} aria-label="Page précédente">${ico('ret')}</button><span><b>${p}</b> / ${g.n}</span><button class="btn s" data-va="imprimer/guides/${id}/${p + 1}" ${p < g.n ? '' : 'disabled'} aria-label="Page suivante"><span style="display:inline-flex;transform:scaleX(-1)">${ico('ret')}</span></button></div>`;
  return `<button class="btn t pt_" data-va="imprimer/guides">${ico('ret')} Tous les guides</button>
  <div class="compo glect" style="margin-top:8px"><div class="colG"><p class="p g">${GTYP[g.typ]}${g.a ? ' · ' + esc(g.a) : ''}</p><h2>${esc(g.t)}</h2>
    ${nav}<figure class="gfeuille"><img src="${gPage(id, p)}" alt="Page ${p} : ${esc(tx.slice(0, 140))}" onerror="this.parentElement.classList.add('ko')"><figcaption>Cette page n’est pas encore sur l’appareil. Ouvre-la une fois avec internet, ou garde le guide hors ligne. Le texte reste lisible juste en dessous.</figcaption></figure>${nav}
    ${pli('Texte de la page', `<p class="gtexte">${q.length > 1 ? gMarque(tx, q) : esc(tx)}</p>`)}</div>
  <div class="colD">${fds ? `<div class="plaque"><h3>À retenir</h3><ul class="gpts">${[...fds.commun, fds[id]].filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="p g" style="margin-top:8px">Résumé de la fiche complète. En cas de doute, c’est la fiche qui fait foi.</p></div>` : ''}
    <div class="plaque" ${fds ? 'style="margin-top:12px"' : ''}><h3>Sommaire</h3><div class="gtoc">${toc.map((t, i) => `<button data-va="imprimer/guides/${id}/${t[1]}" style="padding-left:${10 + t[0] * 14}px" aria-current="${i === ici}"><span>${esc(t[2])}</span><span class="g">${t[1]}</span></button>`).join('')}</div></div>
    <div class="plaque" style="margin-top:12px"><h3>Sur cet appareil</h3><p class="p g">${off ? 'Toutes les pages sont gardées : ce guide se lit sans réseau.' : 'Les pages ouvertes sont gardées au fur et à mesure. Garde tout pour lire sans réseau.'}</p>
      <div class="btns">${V.gCharge ? `<div class="gprog" style="flex:1"><span id="gbar" style="width:${V.gCharge.fait / V.gCharge.tot * 100}%"></span></div>` : off ? `<button class="btn s" data-a="goublie:${id}">Libérer la place</button>` : `<button class="btn" data-a="ggarde:${id}">${ico('dl')} Garder hors ligne</button>`}<a class="btn s" href="guides/${id}/${id}.pdf" download="${esc(g.t.replace(/[^\p{L}\p{N} ._-]+/gu, ' ').trim())}.pdf">${ico('dl')} PDF (${g.ko > 1000 ? nb(g.ko / 1024, 1) + ' Mo' : g.ko + ' Ko'})</a></div></div>
    ${fichs.length ? `<div class="plaque" style="margin-top:12px"><h3>Les pièces de ce guide</h3><div class="gfich">${fichs.map(f => `<button data-va="imprimer/bibliotheque/${encodeURIComponent(f.id)}"><span class="vg" data-m="${esc(f.id)}">${ico('cube')}</span><span><b>${esc(f.nom)}</b><span class="p g">page ${f.page} · ${f.ext.map(x => ({ stl: 'STL', '3mf': '3MF', fc: 'FreeCAD' })[x]).join(', ')}</span></span></button>`).join('')}</div></div>` : ''}</div></div>`;
}
/* flèches du clavier pour tourner les pages ; la page suivante est préchargée */
document.addEventListener('keydown', e => { const h = location.hash.split('/'); if (h[1] !== 'guides' || !h[2] || /input|textarea|select/i.test(document.activeElement?.tagName)) return; const g = gDe(decodeURIComponent(h[2])), p = +h[3] || 1; if (!g) return;
  if (e.key === 'ArrowRight' && p < g.n) va('imprimer', 'guides', g.id, p + 1); if (e.key === 'ArrowLeft' && p > 1) va('imprimer', 'guides', g.id, p - 1); });
document.addEventListener('page', e => { if (e.detail.p !== 'imprimer' || e.detail.s[0] !== 'guides' || !e.detail.s[1]) return; const g = gDe(decodeURIComponent(e.detail.s[1])), p = +e.detail.s[2] || 1; if (g && p < g.n) new Image().src = gPage(g.id, p + 1); const t = $('.gtoc'), c = t?.querySelector('[aria-current=true]'); if (c) t.scrollTop = c.offsetTop - t.clientHeight / 2; });
/* les pièces des cours dans la bibliothèque */
async function chargeFichier(e) { if (e.M) return e.M; const r = await fetch('fichiers/' + e.f + '.stl'); if (!r.ok) throw Error('fichier absent'); e.M = litSTL(await r.arrayBuffer()); return e.M; }
async function fichierOrig(e, x) { const n = e.f + '.' + ({ stl: 'stl', '3mf': '3mf', fc: 'FCStd' })[x], r = await fetch('fichiers/' + n); if (!r.ok) throw Error(); return [n, await r.blob()]; }
ACT.gfich = () => { V.mcat = 'cours'; V.mq = ''; va('imprimer', 'bibliotheque'); };
/* ---------- les grandes fiches : liste, recherche, lecture ---------- */
const FICHE_DE = { freecad: 'freecad', cura: 'cura', manuelcura: 'cura', blender: 'blender', factor4: 'ultimaker', filaments: 'filaments' };
const ftexte = h => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const fminutes = f => Math.max(3, Math.round(f.sec.reduce((a, x) => a + ftexte(x[1]).split(' ').length, 0) / 210));
V.fq ||= '';
function fCherche(q) { const m = sansAccent(q).split(/\s+/).filter(x => x.length > 1); if (!m.length) return [];
  const r = []; FICHES.forEach(f => f.sec.forEach(([t, h], i) => { const tx = ftexte(h), s = sansAccent(t + ' ' + tx); if (m.every(x => s.includes(x))) { const k = sansAccent(tx).indexOf(m[0]); r.push({ f, i, t, ext: tx.slice(Math.max(0, k - 60), k + 170), sc: m.reduce((a, x) => a + s.split(x).length - 1, 0) + (sansAccent(t).includes(m[0]) ? 20 : 0) }); } }));
  return r.sort((a, b) => b.sc - a.sc); }
function iFiches(s) {
  if (s[1]) return fLecture(s[1]);
  const q = V.fq.trim(), res = q.length > 1 ? fCherche(q) : null;
  return `<p class="g">Cinq fiches à lire d’une traite, pour dessiner, trancher et imprimer sans se tromper.</p>
  <div class="cherche" style="margin-top:12px">${ico('cherche')}<input type="search" placeholder="Jeu entre pièces, Breakaway, gyroïde, recuit, brûlure…" value="${esc(V.fq)}" data-in="fq" aria-label="Chercher dans les fiches"></div>
  ${res ? `<div class="sec"><h2>${res.length ? res.length + ' passage' + (res.length > 1 ? 's' : '') : 'Rien trouvé'}</h2>${res.length ? `<div class="gres">${res.slice(0, 40).map(r => `<button data-a="fva:${r.f.id}:${r.i}"><span class="p g">${esc(r.f.court)} · ${esc(r.t)}</span><span>${gMarque(r.ext + '…', q)}</span></button>`).join('')}</div>` : '<p class="g">Essaie un autre mot, ou moins de mots.</p>'}</div>` : `
  <div class="fcouvs">${FICHES.map((f, n) => `<button class="fcouv" data-va="imprimer/fiches/${f.id}"><span class="fcouv-img">${f.couv ? `<img loading="lazy" alt="" src="fiches/${f.couv}.webp">` : `<span class="fcouv-mat">${F4.slice(0, 6).map(m => `<i>${esc(m.nom)}</i>`).join('')}</span>`}</span><span class="fcouv-tx"><span class="p g">Fiche ${n + 1} · ${fminutes(f)} min de lecture · ${f.sec.length} parties</span><b>${esc(f.titre)}</b><span class="p">${esc(f.sous)}</span></span></button>`).join('')}</div>
  <div class="sec"><h2>Et aussi</h2><div class="grille" style="--min:240px"><button class="carte" data-va="imprimer/tutos"><b>Gestes par logiciel</b><span class="g">Percer, arrondir, exporter… dans chaque logiciel, en quelques étapes.</span></button><button class="carte" data-a="gfich"><b>Les pièces des cours</b><span class="g">${FICHIERS.length} fichiers prêts à imprimer, avec le FreeCAD d’origine.</span></button></div></div>`}`;
}
ACT.fq = (v, a) => { V.fq = a.value; const pos = a.selectionStart; redessine(); const n = $('[data-in="fq"]'); n?.focus(); n?.setSelectionRange(pos, pos); };
ACT.fva = v => { const [id, i] = v.split(':'); V.fvers = +i; va('imprimer', 'fiches', id); };
ACT.fsec = (i, _, __, re) => { const el = $('#fs' + i); if (!re) setTimeout(() => ACT.fsec(i, 0, 0, 1), 450); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 80, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
ACT.fimp = () => { document.body.classList.add('impfiche'); print(); setTimeout(() => document.body.classList.remove('impfiche'), 500); };
function fLecture(id) {
  const n = FICHES.findIndex(f => f.id === id), f = FICHES[n]; if (!f) return `<div class="vide"><p>Cette fiche n’existe pas.</p><button class="btn" data-va="imprimer/fiches">Toutes les fiches</button></div>`;
  return lireFiche(f, { retour: 'imprimer/fiches', retourT: 'Toutes les fiches', rang: `Fiche ${n + 1} sur ${FICHES.length}`, suiv: FICHES[n + 1] && ['imprimer/fiches/' + FICHES[n + 1].id, FICHES[n + 1].titre] });
}
/* une grande fiche à lire : en-tête, sommaire qui suit la lecture, parties numérotées */
function lireFiche(f, o) { const q = (V.fq || '').trim();
  return `${o.retour ? `<button class="btn t pt_" data-va="${o.retour}">${ico('ret')} ${o.retourT}</button>` : ''}
  <div class="compo flect" style="margin-top:8px"><article class="colG fiche" id="fiche">
    <header class="fhead"><span class="p g">${o.rang ? o.rang + ' · ' : ''}${fminutes(f)} min de lecture</span><h1>${esc(f.titre)}</h1><p>${esc(f.sous)}</p>${o.tete || ''}</header>
    <details class="fmtoc"><summary>Sommaire · ${f.sec.length} parties</summary><div class="gtoc">${f.sec.map(([t], i) => `<button data-a="fsec:${i}"><span>${i + 1}. ${esc(t)}</span></button>`).join('')}</div></details>
    ${f.sec.map(([t, h], i) => `<section class="fsec" id="fs${i}"><h2><span>${i + 1}</span>${esc(t)}</h2>${q.length > 1 && o.marque !== false ? h.replace(/>([^<]+)</g, (m, x) => '>' + gMarqueBrut(x, q) + '<') : h}</section>`).join('')}
    ${o.fin || ''}
    ${o.suiv ? `<button class="fsuiv" data-va="${o.suiv[0]}"><span class="p g">À lire ensuite</span><b>${esc(o.suiv[1])}</b></button>` : ''}
  </article>
  <aside class="colD"><div class="plaque"><h3>Sommaire</h3><div class="gtoc ftoc">${f.sec.map(([t], i) => `<button data-a="fsec:${i}"><span>${i + 1}. ${esc(t)}</span></button>`).join('')}</div>
    <div class="btns">${o.pdf ? `<a class="btn" href="${o.pdf[0]}" download="${o.pdf[1]}">${ico('dl')} Le livret en PDF</a>` : ''}<button class="btn s" data-a="fimp">${ico('dl')} Imprimer</button></div></div></aside></div>`; }
const gMarqueBrut = (t, q) => { let h = t; for (const x of sansAccent(q).split(/\s+/).filter(x => x.length > 1)) { const re = new RegExp(x.split('').map(c => /[a-z]/.test(c) ? `[${c}${ACC_[c] || ''}]` : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(''), 'gi'); h = h.replace(re, m => `<mark>${m}</mark>`); } return h; };
/* la partie lue s'allume dans le sommaire ; arrivée depuis une recherche : on va au bon passage */
let fObs = null;
document.addEventListener('page', () => { fObs?.disconnect(); if (!$('#fiche')) return;
  if (V.fvers != null) { const i = V.fvers; V.fvers = null; setTimeout(() => ACT.fsec(i), 60); }
  if (!('IntersectionObserver' in window)) return; const b = $$('.ftoc button');
  fObs = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { const i = +x.target.id.slice(2); b.forEach((y, j) => y.setAttribute('aria-current', j === i)); } }, { rootMargin: '-20% 0px -70% 0px' });
  $$('.fsec[id^="fs"]').forEach(x => fObs.observe(x)); });
