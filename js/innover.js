// Strate, par lopamplemousse. Tous droits réservés.
// Innover : des choses qui ont l'air dures, rendues simples. Projets, tutos interactifs, cartes Uncrashed, apps à installer.
PG.innover = s => {
  const sous = s[0] || 'projets';
  const G = [['Projets', [['projets', 'Projets']]], ['Tutos', [['tutos', 'Tutos']]], ['Cartes Uncrashed', [['uncrashed', 'Cartes'], ['fabrique', 'Fabrique']]], ['Les apps', [['apps', 'Apps']]]];
  const corps = sous === 'tutos' ? (s[1] ? lireTuto(s[1]) : listeTutos()) : sous === 'uncrashed' ? (s[1] ? ficheCarte(s[1]) : listeCartes()) : sous === 'fabrique' ? fabriqueHtml() : sous === 'apps' ? pageApps() : (s[1] ? lireProjet(s[1]) : listeProjets());
  return `<div class="titre"><div class="f1"><h1>Innover</h1><p>Des choses qui ont l’air difficiles, expliquées pas à pas.</p></div></div>
  ${ongletsG('innover', G, sous, { sousnav: false })}${corps}`;
};

/* ================= cartes Uncrashed ================= */
const NIV = n => `<span class="niv" title="Difficulté ${n} sur 4" aria-label="Difficulté ${n} sur 4">${[1, 2, 3, 4].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
const longueur = S => { let l = 0; S.legs.forEach(([a, b]) => l += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); return l; };
const etapesInstall = () => `<ol class="pas-i">
  <li><b>Une seule fois : fais apparaître ton dossier de cartes.</b> Ouvre Uncrashed, va dans l’éditeur de cartes (<i>Map Editor</i>), crée une carte vide et enregistre-la sous le nom <code>test</code>. Le jeu crée alors son dossier de cartes sur ton ordinateur.</li>
  <li><b>Ouvre ce dossier.</b> Sur Windows, ouvre l’Explorateur de fichiers, clique dans la barre d’adresse, tape <code>%LOCALAPPDATA%\\Uncrashed</code> puis Entrée. Sur Mac, dans le Finder : menu Aller › Aller au dossier, puis <code>~/Library/Application Support/Uncrashed</code>.
  Tu vois un dossier nommé avec 17 chiffres : c’est ton identifiant Steam. Ouvre-le, puis <code>MapEditor</code>, puis <code>User</code> : ta carte <code>test</code> est là.
  <span class="g p" style="display:block;margin-top:4px">Pas trouvé ? Lance une recherche de <code>test.info</code> dans l’Explorateur : le dossier qui le contient est le bon.</span></li>
  <li><b>Donne ton identifiant Steam à Strate</b> (les 17 chiffres, juste en dessous). C’est facultatif : les cartes seront signées à ton nom, comme celles que tu crées dans le jeu.</li>
  <li><b>Télécharge une carte</b> puis décompresse le .zip <b>dans le dossier User</b>. Tu dois obtenir trois dossiers, un par course : par exemple <code>User\\Strate_CruiseShip_GrandPrix</code>.</li>
  <li><b>Joue.</b> Relance Uncrashed, ouvre l’éditeur de cartes : les trois courses sont dans tes cartes. Charge-en une et lance la course : départ, portes, tours et chrono fonctionnent comme sur les circuits du jeu.</li></ol>
  <p class="g p">Pour retirer une carte, supprime-la depuis le jeu : Steam la remettrait sinon au prochain lancement, car il sauvegarde ce dossier en ligne.</p>`;
const steamHtml = () => `<label class="champ" style="max-width:420px"><span>Ton identifiant Steam (17 chiffres)</span><input inputmode="numeric" maxlength="17" placeholder="7656119…" value="${esc(CV.STEAM())}" data-ch="steam"></label>`;
ACT.steam = (v, a) => { const x = a.value.replace(/\D/g, ''); a.value = x; LS.set('st:steam', x); toast(x.length === 17 ? 'Identifiant enregistré : il signera tes cartes' : x ? 'Un identifiant Steam fait 17 chiffres' : 'Identifiant effacé'); };

function listeCartes() {
  const T = typeof REELLES !== 'undefined' ? REELLES : [], vrais = T.filter(c => c.type !== 'elabore'), bats = T.filter(c => c.type === 'elabore');
  const tuile = (c, sous) => `<button class="carte cu" data-va="innover/uncrashed/${c.id}"><img alt="" loading="lazy" src="unc/${c.id}.jpg" width="320" height="200"><span class="r ec"><b>${c.nom}</b>${NIV(c.niveau)}</span><span class="g">${sous}</span></button>`;
  return `<div class="une-unc"><div class="f1"><b>${T.length} cartes, 3 courses chacune</b><span class="g">Chaque carte arrive avec un Grand Prix, la même course à rebours et un sprint. Les courses ont leur départ, leurs portes, leurs tours et leur chrono, comme les circuits du jeu.</span></div>
    <button class="btn" data-a="unctout">${ico('dl')} Tout télécharger</button></div>
  ${pli('Comment mettre les cartes dans Uncrashed', etapesInstall() + steamHtml(), { ouvert: !LS.get('st:unc-vu', false) })}
  ${bats.length ? `<div class="sec"><h2>Des bâtiments à traverser</h2><p class="g" style="margin:4px 0 10px;max-width:68ch">On entre, on passe de pièce en pièce, on monte et on descend d’étage, on ressort par le toit. Les chemins se croisent à des hauteurs différentes, dedans comme dehors.</p>
  <div class="grille cartes-u" style="--min:260px">${bats.map(c => tuile(c, `${c.lieu} · ${c.ambiance}`)).join('')}</div></div>` : ''}
  ${vrais.length ? `<div class="sec"><h2>Des lieux réels</h2><p class="g" style="margin:4px 0 10px;max-width:68ch">Chaque bâtiment est à sa vraie place et à sa vraie hauteur, chaque rue à sa vraie largeur, d’après les données ouvertes de la ville de New York. Les fichiers sont lourds : c’est le prix du réalisme.</p><p class="g p" style="margin:-4px 0 10px">Central Park : arbres, lacs et allées © contributeurs OpenStreetMap, licence ODbL.</p>
  <div class="grille cartes-u" style="--min:260px">${vrais.map(c => tuile(c, `${c.lieu} · ${c.ambiance} · ${nb(c.n / 1000, 1)} k objets`)).join('')}</div></div>` : ''}
  <div class="plaque r ec wrap" style="margin-top:16px;gap:14px"><span class="f1"><b>Envie d’une carte qui n’existe pas ?</b><span class="g" style="display:block">La fabrique en invente une nouvelle à chaque essai : tu choisis le décor, la difficulté, la taille.</span></span><button class="btn s" data-va="innover/fabrique">Ouvrir la fabrique</button></div>`;
}
// les vignettes se dessinent après coup, une par une, pour ne pas bloquer l'écran
document.addEventListener('page', () => { const l = $$('img[data-vign]'); let i = 0; const un = () => { const im = l[i++]; if (!im) return; if (!im.isConnected) return; im.src = CV.vignette(im.dataset.vign, 640, 400); (window.requestIdleCallback || setTimeout)(un); }; if (l.length) setTimeout(un, 60); });

const COURSES = ['Grand Prix', 'À rebours', 'Sprint'];
function ficheCarte(id) {
  const c = CU.CARTES.find(x => x.id === id) || CV.reelle(id); if (!c) return listeCartes(); const S = CV.scene(id);
  if (!S) { CV.charge(id).then(() => { if (route().s[1] === id) redessine(); }).catch(e => toast('La carte n’a pas pu se charger : ' + e.message)); return `<button class="btn t pt_" data-va="innover/uncrashed">${ico('ret')} Toutes les cartes</button><div class="unc-tete"><div class="f1"><h2>${c.nom}</h2><p class="g">${c.lieu || ''}</p></div></div><div class="unc-3d"><div class="att">Chargement de ${nb(c.n / 1000, 1)} k objets…</div></div>`; } S.choix(V.ucourse = clamp(V.ucourse ?? 0, 0, S.courses.length - 1)); LS.set('st:unc-vu', true);
  const LT = [...(typeof REELLES !== 'undefined' ? [...REELLES.filter(x => x.type === 'elabore'), ...REELLES.filter(x => x.type !== 'elabore')] : []), ...CU.CARTES], i = LT.indexOf(c), av = LT[i - 1], ap = LT[i + 1], types = [...new Set(S.portes.map(p => p.g.nom))];
  return `<button class="btn t pt_" data-va="innover/uncrashed">${ico('ret')} Toutes les cartes</button>
  <div class="unc-tete"><div class="f1"><h2>${c.nom}</h2><p class="g">${c.lieu ? c.lieu + ' · ' : ''}${c.ambiance} · <span lang="en">${c.titre}</span> dans le jeu</p></div>${NIV(c.niveau)}</div>
  <p style="max-width:68ch;font-size:17px">${c.desc}</p>
  ${seg('ucourse', S.courses.map((R, k) => [String(k), R.nom]), String(V.ucourse))}
  <div class="unc-3d" id="unc3d"><div class="att">Chargement de l’aperçu 3D…</div></div>
  <div class="btns"><button class="btn s" data-a="usurvol" aria-pressed="false">${ico('helice')} Survoler la course</button><button class="btn" data-a="udl:${id}">${ico('dl')} Télécharger les 3 courses</button></div>
  <div class="unc-faits">${[[S.portes.length, 'portes'], [nb(longueur(S), 0), 'm par tour'], [S.tours, 'tours'], [nb(Math.max(...S.portes.map(p => p.zc)), 0), 'm au plus haut']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
  <div class="unc-plan"><img alt="Plan de la course vue du dessus : départ, ligne de vol et portes numérotées" src="${CV.plan(S, 1100, 640).toDataURL('image/jpeg', .85)}"></div>
  <p class="g p">Portes utilisées : ${types.join(', ')}. Chaque tronçon de la course a été vérifié par le calcul : au moins 1,5 m de vide autour de la ligne, et aucun montant de porte en travers.</p>
  ${pli('Comment la mettre dans Uncrashed', etapesInstall() + steamHtml())}
  <div class="btns" style="justify-content:space-between">${av ? `<button class="btn s" data-va="innover/uncrashed/${av.id}">${ico('ret')} ${av.nom}</button>` : '<span></span>'}${ap ? `<button class="btn s" data-va="innover/uncrashed/${ap.id}">${ap.nom} ${ico('av')}</button>` : ''}</div>`;
}
ACT['seg:ucourse'] = v => { V.ucourse = +v; };
document.addEventListener('page', e => { const el = $('#unc3d'); if (!el) return; const r = e.detail, S = r.s[0] === 'fabrique' ? V.ufab : CV.scene(r.s[1]); if (S && el.querySelector('.att')) setTimeout(() => CV.monte(el, S), 30); });
ACT.usurvol = (v, a) => { const on = CV.vue?.survol(!CV.vue.enSurvol); a.setAttribute('aria-pressed', !!on); a.lastChild.textContent = on ? ' Vue libre' : ' Survoler la course'; };
const fichiers3 = async (S, titre) => { const lots = []; const ici = S.ici; for (let k = 0; k < S.courses.length; k++) { S.choix(k); lots.push(await CV.fichiersDe(S, titre + ' - ' + ['Grand Prix', 'Rebours', 'Sprint'][k])); } S.choix(ici); return lots.flat(); };
ACT.udl = async id => { const c = CU.CARTES.find(x => x.id === id) || CV.reelle(id), S = await CV.charge(id); toast('Préparation des 3 courses…'); const f = await fichiers3(S, c.titre); CV.zipper([f], CV.nomDossier(c.titre) + '.zip'); };
ACT.unctout = async (v, a) => { a.disabled = true; const lots = [], T = [...(typeof REELLES !== 'undefined' ? REELLES : []), ...CU.CARTES]; for (const c of T) { a.textContent = `Préparation ${lots.length + 1} / ${T.length}…`; await new Promise(r => setTimeout(r, 0)); lots.push(await fichiers3(await CV.charge(c.id), c.titre)); }
  CV.zipper(lots, 'Strate_cartes_Uncrashed.zip'); a.disabled = false; a.innerHTML = `${ico('dl')} Tout télécharger`; toast(`${lots.length * 3} courses prêtes : décompresse-les dans le dossier User`); };

/* ---------- la fabrique ---------- */
V.ufo = Object.assign({ theme: 'foret', niveau: 2, portes: 12, taille: 1, graine: 1 }, LS.get('st:ufab', {}));
function fabriqueHtml() {
  const o = V.ufo; V.ufab = CU.fabrique(o); const S = V.ufab; S.choix(V.ucourse = clamp(V.ucourse ?? 0, 0, 2));
  return `<p style="max-width:66ch;font-size:17px">Choisis un décor et une difficulté : la fabrique trace une course nouvelle, l’habille, et vérifie qu’elle se vole. Chaque numéro d’essai donne une carte différente, toujours la même pour un même numéro.</p>
  <div class="fab">
    <div class="fab-c"><span class="g p">Décor</span>${seg('ufth', Object.entries(CU.THEMES).map(([k, t]) => [k, t.nom]), o.theme)}</div>
    <div class="fab-c"><span class="g p">Difficulté</span>${seg('ufniv', [['1', 'Facile'], ['2', 'Moyenne'], ['3', 'Dure'], ['4', 'Extrême']], String(o.niveau))}</div>
    <div class="fab-c"><span class="g p">Taille</span>${seg('uftai', [['0.7', 'Petite'], ['1', 'Moyenne'], ['1.4', 'Grande']], String(o.taille))}</div>
    <div class="fab-c"><span class="g p">Portes : <b id="ufnp">${o.portes}</b></span><input type="range" min="7" max="20" value="${o.portes}" data-ch="ufp" data-in="ufpv" aria-label="Nombre de portes"></div>
    <div class="fab-c"><span class="g p">Essai n° <b>${o.graine}</b></span><div class="btns" style="margin:0"><button class="btn s" data-a="ufg:-1" aria-label="Essai précédent">${ico('ret')}</button><button class="btn" data-a="ufg:0">${ico('tourne')} Une autre</button><button class="btn s" data-a="ufg:1" aria-label="Essai suivant">${ico('av')}</button></div></div>
  </div>
  ${seg('ucourse', S.courses.map((R, k) => [String(k), R.nom]), String(V.ucourse))}
  <div class="unc-3d" id="unc3d"><div class="att">Chargement de l’aperçu 3D…</div></div>
  <div class="btns"><button class="btn s" data-a="usurvol" aria-pressed="false">${ico('helice')} Survoler la course</button><button class="btn" data-a="ufdl">${ico('dl')} Télécharger les 3 courses</button></div>
  <div class="unc-faits">${[[S.portes.length, 'portes'], [nb(longueur(S), 0), 'm par tour'], [S.tours, 'tours'], [nb(Math.max(...S.portes.map(p => p.zc)), 0), 'm au plus haut']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
  <div class="unc-plan"><img alt="Plan de la course inventée" src="${CV.plan(S, 1100, 640).toDataURL('image/jpeg', .85)}"></div>
  ${pli('Comment la mettre dans Uncrashed', etapesInstall() + steamHtml())}`;
}
const ufMaj = () => { LS.set('st:ufab', V.ufo); redessine(); };
ACT['seg:ufth'] = v => { V.ufo.theme = v; LS.set('st:ufab', V.ufo); }; ACT['seg:ufniv'] = v => { V.ufo.niveau = +v; LS.set('st:ufab', V.ufo); }; ACT['seg:uftai'] = v => { V.ufo.taille = +v; LS.set('st:ufab', V.ufo); };
ACT.ufpv = (v, a) => { const n = $('#ufnp'); if (n) n.textContent = a.value; }; ACT.ufp = (v, a) => { V.ufo.portes = +a.value; ufMaj(); };
ACT.ufg = v => { V.ufo.graine = +v ? Math.max(1, V.ufo.graine + +v) : 1 + Math.floor(Math.random() * 99999); ufMaj(); };
ACT.ufdl = async () => { const o = V.ufo, titre = `${CU.THEMES[o.theme].nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '')} ${o.graine}`; const f = await fichiers3(V.ufab, titre); CV.zipper([f], CV.nomDossier(titre) + '.zip'); };
