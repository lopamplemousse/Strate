// Strate, par lopamplemousse. Tous droits réservés.
// Socle : outils, rangement sur l'appareil, navigation entre les pages.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nb = (v, p = 1) => v == null || !isFinite(v) ? '–' : (Math.round(v * 10 ** p) / 10 ** p).toLocaleString('fr-FR', { maximumFractionDigits: p });
const num = s => { const v = parseFloat(String(s ?? '').replace(',', '.')); return isNaN(v) ? null : v; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sansAccent = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };

/* données de la personne : un seul objet, rangé sous le compte courant */
const D = Object.assign({ build: null, builds: [], vols: [], lipos: [], imp: null, logs: [], favs: [], meteo: null, check: {}, calc: {} }, LS.get(K('d'), {}));
let tSauve = 0;
const sauve = () => { D.t = Date.now(); clearTimeout(tSauve); tSauve = setTimeout(() => { LS.set(K('d'), D); if (typeof Sync !== 'undefined') Sync.bientot(); }, 250); };

/* icônes : traits fins, dessinées à la main */
const I = {
  atelier: '<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
  composer: '<circle cx="6" cy="6" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M8 8l8 8M16 8l-8 8"/>',
  regler: '<path d="M5 4v6M5 14v6M12 4v3M12 11v9M19 4v9M19 17v3"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="9" r="2"/><circle cx="19" cy="15" r="2"/>',
  imprimer: '<path d="M4 19h16M7 19V8h10v11"/><path d="M9 5h6l-1 3h-4z"/><path d="M10 12h4M10 15h4"/>',
  ciel: '<path d="M7 17h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 10a3.5 3.5 0 0 0 1 7Z"/>',
  apprendre: '<path d="M3 8l9-4 9 4-9 4-9-4Z"/><path d="M7 10v5c3 2 7 2 10 0v-5"/>',
  innover: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
  moi: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  aide: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>',
  av: '<path d="M9 5l7 7-7 7"/>', ret: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', cherche: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  usb: '<path d="M8 3h8v6H8z"/><path d="M6 9h12v6a6 6 0 0 1-12 0Z"/><path d="M11 5h.01M13 5h.01"/>', lien: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  alerte: '<path d="M12 4 2.5 20h19Z"/><path d="M12 10v4M12 17v.01"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>', copie: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  tourne: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>', eclate: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  helice: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10.2C11 6 12 3 14 3s1.5 4-2 7.2ZM13.8 12.6c3.6 2.3 5.4 4.8 4.2 6.4s-4.2-1-6-4.8ZM10.2 12.6c-3.6 2.3-6.4 2.6-7.2.8s3-3.4 7.2-3.2Z"/>',
  vent: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>', carte: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14"/>', etoile: '<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z"/>',
  batt: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M7 10v4M11 10v4"/>', liste: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', poubelle: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  lettre: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>', telephone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', cube: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
};
const ico = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

/* petites briques d'interface */
const toast = (t, ton = '') => { let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.className = ton; e.textContent = t; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(e._t); e._t = setTimeout(() => e.hidden = true, 3200); };
const pli = (titre, corps, o = {}) => `<details class="pli ${o.c || ''}" ${o.ouvert ? 'open' : ''}><summary><span class="f1">${titre}</span>${o.d ? `<span class="pd">${o.d}</span>` : ''}${ico('av', 'chev')}</summary><div class="plic">${corps}</div></details>`;
const seg = (nom, l, v) => `<div class="seg" role="group" aria-label="${esc(nom)}">${l.map(([k, t]) => `<button type="button" data-seg="${esc(nom)}:${esc(k)}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>`;
const lienExt = (u, t, s = '') => `<a class="lx" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span class="f1"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</span>${ico('lien')}</a>`;
const copier = async t => { try { await navigator.clipboard.writeText(t); toast('Copié'); } catch { toast('Copie impossible ici : sélectionne le texte à la main'); } };
const telecharge = (nom, data, type = 'application/octet-stream') => { const b = data instanceof Blob ? data : new Blob([data], { type }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
/* clé USB : Chrome et Edge sur ordinateur savent écrire directement dans un dossier choisi */
let dossierUSB = null;
async function surCle(nom, data) {
  if (!window.showDirectoryPicker) { telecharge(nom, data); toast('Fichier téléchargé : déplace-le sur ta clé USB'); return; }
  try { if (!dossierUSB || (await dossierUSB.queryPermission?.({ mode: 'readwrite' })) !== 'granted') dossierUSB = await showDirectoryPicker({ mode: 'readwrite', id: 'strate-usb', startIn: 'desktop' });
    const f = await dossierUSB.getFileHandle(nom, { create: true }), w = await f.createWritable(); await w.write(data instanceof Blob ? data : new Blob([data])); await w.close(); toast('Enregistré sur ' + dossierUSB.name); }
  catch (e) { if (e.name !== 'AbortError') { telecharge(nom, data); toast('Fichier téléchargé à la place'); } }
}

/* navigation : #/page/sous-page */
const PG = {}, V = {};
const ONGLETS = [['atelier', 'Atelier'], ['composer', 'Composer'], ['regler', 'Régler'], ['imprimer', 'Imprimer'], ['ciel', 'Ciel'], ['apprendre', 'Apprendre'], ['innover', 'Innover']];
const route = () => { const h = location.hash.replace(/^#\/?/, '').split('/'); return { p: PG[h[0]] ? h[0] : 'atelier', s: h.slice(1).map(decodeURIComponent) }; };
/* mode normal ou expert : l'expert voit toutes les données, le normal seulement l'utile */
const EXPERT = () => !!LS.get('st:expert', false);
const majExpert = () => { document.body.classList.toggle('expert', EXPERT()); const b = document.getElementById('bexp'); if (b) { b.setAttribute('aria-pressed', EXPERT()); b.innerHTML = `<span class="bx-s" aria-hidden="true"><i></i></span><span>Mode expert</span>`; b.title = EXPERT() ? 'Mode expert : toutes les données sont affichées. Clique pour revenir au mode normal.' : 'Mode normal : l’essentiel. Clique pour voir toutes les données.'; } };
/* onglets : peu d'onglets en haut ; le détail juste dessous seulement si on le demande */
const ongletsG = (page, G, sous, o = {}) => { const g = G.find(x => x[1].some(y => y[0] === sous)) || G[0];
  return `<div class="onglets" role="tablist">${G.map(x => `<button data-va="${page}/${x[1][0][0]}" aria-current="${x === g}">${x[0]}</button>`).join('')}</div>${o.sousnav !== false && g[1].length > 1 ? `<div class="sousnav" role="tablist">${g[1].map(([k, t]) => `<button data-va="${page}/${k}" aria-pressed="${k === sous}">${t}</button>`).join('')}</div>` : ''}`; };
const va = (p, ...s) => { const h = '#/' + [p, ...s].map(encodeURIComponent).join('/'); if (location.hash === h) dessine(); else location.hash = h; };
let pageAvant = '';
function dessine(garder) {
  const r = route(), v = $('#vue'), y = scrollY;
  document.body.dataset.page = r.p;
  $$('#nav [data-va]').forEach(b => b.setAttribute('aria-current', b.dataset.va === r.p ? 'page' : 'false'));
  if (typeof quitte3D === 'function') quitte3D();
  try { v.innerHTML = PG[r.p](r.s); } catch (e) { console.error(e); v.innerHTML = `<div class="vide"><h2>Cette page n’a pas pu s’afficher</h2><p>${esc(e.message)}</p><button class="btn" data-va="atelier">Revenir à l’atelier</button></div>`; }
  const cle = r.p + '/' + r.s.join('/');
  if (garder || cle === pageAvant) scrollTo(0, y); else scrollTo(0, 0);
  pageAvant = cle; document.dispatchEvent(new CustomEvent('page', { detail: r }));
}
const redessine = () => dessine(true);
addEventListener('hashchange', () => dessine());

/* un seul écouteur pour tous les boutons : data-a="action:valeur" */
const ACT = {};
document.addEventListener('click', e => {
  const n = e.target.closest('[data-va]'); if (n && !n.closest('a[href]')) { e.preventDefault(); const [p, ...s] = n.dataset.va.split('/'); return va(p, ...s); }
  const s = e.target.closest('[data-seg]'); if (s) { const [k, ...x] = s.dataset.seg.split(':'); V[k] = x.join(':'); if (ACT['seg:' + k]) ACT['seg:' + k](V[k]); return redessine(); }
  const a = e.target.closest('[data-a]'); if (!a) return; const [k, ...x] = a.dataset.a.split(':'); if (ACT[k]) { e.preventDefault(); ACT[k](x.join(':'), a, e); }
});
document.addEventListener('input', e => { const a = e.target.closest('[data-in]'); if (!a) return; const [k, ...x] = a.dataset.in.split(':'); ACT[k]?.(x.join(':'), a, e); });
document.addEventListener('change', e => { const a = e.target.closest('[data-ch]'); if (!a) return; const [k, ...x] = a.dataset.ch.split(':'); ACT[k]?.(x.join(':'), a, e); });
ACT.copie = (v, a) => copier(a.closest('[data-copie]')?.dataset.copie ?? $(v)?.textContent ?? '');

/* thème clair ou sombre, au choix ou selon l'appareil */
const THEME = LS.get('st:theme', 'auto'); if (THEME !== 'auto') document.documentElement.dataset.theme = THEME;
const sombre = () => THEME === 'dark' || THEME === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches;
/* ---------- rangées qui défilent de côté : glisser à la souris ou au doigt, molette, flèches ---------- */
const DEFIL = '.etapes_, .onglets, .filtres.ligne'; let TIRE = null;
addEventListener('pointermove', e => { if (!TIRE) return; const dx = e.clientX - TIRE.x0; if (Math.abs(dx) > 5) { TIRE.bouge = true; TIRE.r.classList.add('tire'); } if (TIRE.bouge) TIRE.r.scrollLeft = TIRE.s0 - dx; });
addEventListener('pointerup', () => { if (!TIRE) return; const { r, bouge } = TIRE; TIRE = null; r.classList.remove('tire'); if (bouge) { const stop = e => { e.stopPropagation(); e.preventDefault(); }; r.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => r.removeEventListener('click', stop, { capture: true }), 60); } });
function defileurs() {
  $$(DEFIL).forEach(r => {
    if (!r.parentElement.classList.contains('defil')) { const w = document.createElement('div'); w.className = 'defil'; r.before(w); w.append(r);
      w.insertAdjacentHTML('beforeend', `<button class="defil-f g_" type="button" tabindex="-1" aria-label="Voir à gauche"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><button class="defil-f d_" type="button" tabindex="-1" aria-label="Voir à droite"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg></button>`); }
    const w = r.parentElement, maj = () => { const max = r.scrollWidth - r.clientWidth; w.classList.toggle('peut-g', r.scrollLeft > 2); w.classList.toggle('peut-d', r.scrollLeft < max - 2); };
    if (!r.dataset.defil) { r.dataset.defil = 1; r.addEventListener('scroll', maj, { passive: true });
      /* la molette verticale fait défiler de côté tant qu'il reste de la place */
      r.addEventListener('wheel', e => { if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || r.scrollWidth <= r.clientWidth) return; const av = r.scrollLeft; r.scrollLeft += e.deltaY; if (r.scrollLeft !== av) e.preventDefault(); }, { passive: false });
      /* glisser avec la souris, comme au doigt ; un vrai glissé n'ouvre pas l'onglet sous le curseur */
      r.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) TIRE = { r, x0: e.clientX, s0: r.scrollLeft, bouge: false }; });
      w.querySelector('.g_').onclick = () => r.scrollBy({ left: -r.clientWidth * .7, behavior: 'smooth' }); w.querySelector('.d_').onclick = () => r.scrollBy({ left: r.clientWidth * .7, behavior: 'smooth' });
      new ResizeObserver(maj).observe(r); }
    const act = r.querySelector('[aria-current=true],[aria-current=page]'); if (act && !r.dataset.vu) { r.dataset.vu = 1; const g = act.offsetLeft - r.clientWidth / 2 + act.offsetWidth / 2; if (g > 0) r.scrollLeft = g; }
    maj(); });
}
document.addEventListener('page', () => requestAnimationFrame(defileurs));
ACT.expert = () => { LS.set('st:expert', !EXPERT()); majExpert(); redessine(); toast(EXPERT() ? 'Mode expert : toutes les données sont affichées' : 'Mode normal : l’essentiel seulement');
  if (EXPERT() && !LS.get('st:visite-expert', false) && typeof Visite !== 'undefined') setTimeout(() => Visite.lance('expert'), 400); };
