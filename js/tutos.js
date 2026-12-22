// Strate, par lopamplemousse. Tous droits réservés.
// Les tutos interactifs : une fausse fenêtre du logiciel où l'on clique au bon endroit, des questions, des étapes à remettre
// dans l'ordre, des réglages à trouver. Court, complet, et on avance seulement quand on a compris.
const TUTO_P = () => LS.get('st:tutos', {});
const tutoP = id => TUTO_P()[id] || { i: 0, ok: [] };
const tutoSet = (id, v) => { const t = TUTO_P(); t[id] = v; LS.set('st:tutos', t); };

/* ---------- la fausse fenêtre ---------- */
// f : { app, cote:[onglets], haut:[boutons], actif, corps (html avec des [data-fx]) }
const fenetre = (f, cible) => `<div class="fx" style="--fx:${f.col || '#2b2f36'}"><div class="fx-t"><i></i><i></i><i></i><span>${f.app}</span></div>
  ${f.haut ? `<div class="fx-h">${f.haut.map(b => `<button type="button" data-a="fx:${esc(b)}"${b === f.actifH ? ' aria-current="true"' : ''}>${b}</button>`).join('')}</div>` : ''}
  <div class="fx-b">${f.cote ? `<div class="fx-c">${f.cote.map(b => `<button type="button" data-a="fx:${esc(b)}"${b === f.actif ? ' aria-current="true"' : ''}>${b}</button>`).join('')}</div>` : ''}
  <div class="fx-m">${f.corps || ''}</div></div></div>`;
// petits morceaux d'interface pour le corps des fenêtres
const fxB = (t, c = '') => `<button type="button" class="fx-btn ${c}" data-a="fx:${esc(t)}">${t}</button>`;
const fxL = (l, v) => `<div class="fx-l"><span>${l}</span><b>${v}</b></div>`;
const fxI = (l, v) => `<div class="fx-l"><span>${l}</span><button type="button" class="fx-in" data-a="fx:${esc(l)}">${v}</button></div>`;
const fxT = t => `<p class="fx-tx">${t}</p>`;

/* ---------- la liste ---------- */
const FAMILLES = [['drone', 'Le drone et la radio'], ['3d', 'Dessiner et imprimer en 3D'], ['jeu', 'Simulateurs et jeu']];
function listeTutos() { const P = TUTO_P(), faits = TUTOS.filter(t => P[t.id]?.fini).length;
  return `<div class="une-unc"><div class="f1"><b>${TUTOS.length} tutos, un par logiciel</b><span class="g">Chacun dure 5 à 10 minutes. On clique dans une fausse fenêtre du logiciel, on répond, on règle : on n’avance que quand c’est compris. Ta progression est gardée.</span></div><div class="tuto-score"><b>${faits}</b><span>sur ${TUTOS.length} finis</span></div></div>
  ${FAMILLES.map(([f, nom]) => `<div class="sec"><h2>${nom}</h2><div class="grille" style="--min:260px;margin-top:10px">${TUTOS.filter(t => t.fam === f).map(t => { const p = P[t.id], n = t.e.length, k = p?.fini ? n : p?.i || 0;
    return `<button class="carte tuto-c" data-va="innover/tutos/${t.id}" style="--tc:${t.col}"><span class="r ec"><span class="tuto-ic">${t.ic}</span>${p?.fini ? '<span class="tag ok">' + ico('ok') + ' Fini</span>' : `<span class="tag">${t.min} min</span>`}</span><b style="font-size:18px">${t.titre}</b><span class="g">${t.but}</span><span class="tuto-bar"><i style="width:${Math.round(k / n * 100)}%"></i></span></button>`; }).join('')}</div></div>`).join('')}`; }

/* ---------- un tuto ---------- */
function lireTuto(id) {
  const t = TUTOS.find(x => x.id === id); if (!t) return listeTutos(); const p = tutoP(id), n = t.e.length;
  if (p.fini && V.tutoRe !== id) { const i = TUTOS.indexOf(t), ap = TUTOS[i + 1];
    return `<button class="btn t pt_" data-va="innover/tutos">${ico('ret')} Tous les tutos</button><div class="tuto-fin" style="--tc:${t.col}"><span class="tuto-ic grand">${t.ic}</span><h2>${t.titre} : c’est fait</h2><p>${t.fin}</p>
      <div class="btns" style="justify-content:center"><button class="btn s" data-a="tutore:${id}">${ico('tourne')} Le refaire</button>${ap ? `<button class="btn" data-va="innover/tutos/${ap.id}">Tuto suivant : ${ap.titre} ${ico('av')}</button>` : ''}</div>${t.app ? `<p class="g p" style="margin-top:14px">Le logiciel : <a href="${t.app[0]}" target="_blank" rel="noopener noreferrer">${t.app[1]}</a></p>` : ''}</div>`; }
  const i = clamp(p.i, 0, n - 1), e = t.e[i], fait = p.ok.includes(i) || e.t === 'info';
  return `<button class="btn t pt_" data-va="innover/tutos">${ico('ret')} Tous les tutos</button>
  <div class="tuto" style="--tc:${t.col}"><div class="tuto-tete"><span class="tuto-ic">${t.ic}</span><div class="f1"><b>${t.titre}</b><span class="g">Étape ${i + 1} sur ${n}</span></div></div>
  <div class="tuto-pts" aria-hidden="true">${t.e.map((x, k) => `<i class="${k < i || p.ok.includes(k) ? 'f' : ''}${k === i ? ' ici' : ''}"></i>`).join('')}</div>
  <div class="tuto-e"><h2>${e.titre}</h2>${e.txt ? `<p class="tuto-txt">${e.txt}</p>` : ''}${etapeCorps(t, e, i, fait)}</div>
  <div class="tuto-res" id="tres" role="status">${fait && e.bravo ? `<span class="ok">${ico('ok')} ${e.bravo}</span>` : ''}</div>
  <div class="btns" style="justify-content:space-between"><button class="btn s" data-a="tutop:-1"${i ? '' : ' disabled'}>${ico('ret')} Retour</button><button class="btn" data-a="tutop:1" id="tsuiv"${fait ? '' : ' disabled'}>${i === n - 1 ? 'Terminer' : 'Continuer'} ${ico('av')}</button></div></div>`;
}
function etapeCorps(t, e, i, fait) {
  if (e.t === 'info') return (e.schema || '') + (e.liste ? `<ul class="tuto-l">${e.liste.map(x => `<li>${x}</li>`).join('')}</ul>` : '');
  if (e.t === 'clic') return `<p class="tuto-cons">${ico('av')} ${e.cons}</p>${fenetre(Object.assign({}, t.fen, e.fen || {}))}`;
  if (e.t === 'qcm') return `<div class="tuto-q">${e.r.map((r, k) => `<button type="button" class="tuto-r${fait && k === e.ok ? ' bon' : ''}" data-a="tutoq:${k}">${r}</button>`).join('')}</div>`;
  if (e.t === 'ordre') { const ordre = V.tordre?.id === t.id + i ? V.tordre.l : (V.tordre = { id: t.id + i, l: [] }).l; const mel = e.items.map((x, k) => [x, k]).sort((a, b) => Math.sin((a[1] + 1) * 99.7) - Math.sin((b[1] + 1) * 99.7));
    return `<p class="tuto-cons">${ico('av')} Clique les étapes dans le bon ordre.</p><div class="tuto-o">${mel.map(([x, k]) => { const pos = fait ? k : ordre.indexOf(k); return `<button type="button" class="tuto-ob${pos >= 0 ? ' pris' : ''}" data-a="tutoo:${k}"${pos >= 0 ? ' disabled' : ''}><span>${pos >= 0 ? pos + 1 : ''}</span>${x}</button>`; }).join('')}</div>`; }
  if (e.t === 'regle') { const v = V.treg?.id === t.id + i ? V.treg.v : e.init; return `<div class="tuto-reg"><b id="tregv">${v} ${e.unite}</b><input type="range" min="${e.min}" max="${e.max}" step="${e.pas}" value="${v}" data-in="tutor" aria-label="${esc(e.titre)}"><div class="r ec g p"><span>${e.min} ${e.unite}</span><span>${e.max} ${e.unite}</span></div></div>${e.schema || ''}`; }
  return ''; }
const tutoCourant = () => { const r = route(); if (r.p !== 'innover' || r.s[0] !== 'tutos') return null; const t = TUTOS.find(x => x.id === r.s[1]); if (!t) return null; const p = tutoP(t.id); return { t, p, i: clamp(p.i, 0, t.e.length - 1) }; };
const tutoReussi = (msg) => { const c = tutoCourant(); if (!c) return; const { t, p, i } = c; if (!p.ok.includes(i)) p.ok.push(i); tutoSet(t.id, p); const r = $('#tres'); if (r) r.innerHTML = `<span class="ok">${ico('ok')} ${msg || t.e[i].bravo || 'Bien vu.'}</span>`; const s = $('#tsuiv'); if (s) s.disabled = false; };
const tutoRate = msg => { const r = $('#tres'); if (r) { r.innerHTML = `<span class="non">${msg}</span>`; r.classList.remove('secoue'); void r.offsetWidth; r.classList.add('secoue'); } };
ACT.fx = v => { const c = tutoCourant(); if (!c) return; const e = c.t.e[c.i]; if (e.t !== 'clic') return; if (v === e.cible) { tutoReussi(); $$('.fx [data-a]').forEach(b => b.classList.toggle('vise', b.dataset.a === 'fx:' + v)); } else tutoRate(e.aide || 'Pas ici. Relis la consigne.'); };
ACT.tutoq = v => { const c = tutoCourant(); if (!c) return; const e = c.t.e[c.i]; $$('.tuto-r').forEach((b, k) => b.classList.toggle('bon', +v === e.ok && k === e.ok)); if (+v === e.ok) tutoReussi(e.pourquoi); else { $$('.tuto-r')[+v]?.classList.add('faux'); tutoRate(e.non || 'Ce n’est pas ça. Essaie encore.'); } };
ACT.tutoo = v => { const c = tutoCourant(); if (!c) return; const e = c.t.e[c.i], l = V.tordre.l, k = +v;
  if (k !== l.length) { V.tordre.l = []; tutoRate('Pas dans cet ordre. On recommence la liste.'); setTimeout(redessine, 650); return; }
  l.push(k); if (l.length === e.items.length) { redessine(); tutoReussi(e.bravo); } else redessine(); };
ACT.tutor = (v, a) => { const c = tutoCourant(); if (!c) return; const e = c.t.e[c.i], x = +a.value; V.treg = { id: c.t.id + c.i, v: x }; $('#tregv').textContent = `${x} ${e.unite}`;
  if (x >= e.cible[0] && x <= e.cible[1]) tutoReussi(e.bravo); else { const s = $('#tsuiv'); if (s && !c.p.ok.includes(c.i)) s.disabled = true; const r = $('#tres'); if (r && !c.p.ok.includes(c.i)) r.innerHTML = `<span class="g">${x < e.cible[0] ? e.bas : e.haut}</span>`; } };
ACT.tutop = v => { const c = tutoCourant(); if (!c) return; const { t, p, i } = c, n = t.e.length;
  if (+v > 0 && i === n - 1) { p.fini = true; tutoSet(t.id, p); V.tutoRe = null; toast('Tuto terminé : ' + t.titre); return redessine(); }
  p.i = clamp(i + +v, 0, n - 1); tutoSet(t.id, p); V.tordre = null; V.treg = null; redessine(); scrollTo(0, 0); };
ACT.tutore = id => { tutoSet(id, { i: 0, ok: [] }); V.tutoRe = id; redessine(); };
