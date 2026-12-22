// Strate, par lopamplemousse. Tous droits réservés.
// Moi : compte, sauvegarde, installation, aide et formulaire de contact.
const ADR = ['Magma.app', 'protonmail.com'].join('@'); // jamais affichée : le formulaire l'utilise seulement pour l'envoi
PG.moi = s => {
  const sous = s[0] || '', P = [['compte', 'Compte et sauvegarde', moiCompte], ['affichage', 'Affichage : normal ou expert', moiAffichage], ['aide', 'Questions fréquentes', moiAide], ['ecrire', 'Écrire à l’auteur', moiEcrire], ['installer', 'Installer l’app', () => `<p class="g" style="margin:0 0 6px">Une fois installée, Strate s’ouvre comme une app et marche sans internet.</p>${INSTALLE ? '<div class="note">' + ico('ok') + '<span>Strate est déjà installée sur cet appareil.</span></div>' : ''}${guideInstall()}<div class="note" style="margin-top:12px">${ico('info')}<span>Ton ordinateur proposait « Ouvrir avec l’app » Magma ? C’est réglé : recharge cette page en appuyant sur Ctrl + F5 (Cmd + Maj + R sur Mac), puis installe Strate depuis le menu du navigateur (⋯ › Applications › Installer Strate). Magma reste installée à côté.</span></div>`], ['notifs', 'Mises à jour et notifications', () => moiNotifs()], ['nouveautes', 'Nouveautés', () => moiNouveautes()], ['apropos', 'À propos', moiApropos]];
  return `<div class="titre"><div class="f1"><h1>${MOI ? 'Bonjour ' + esc(MOI.nom) : 'Mon espace'}</h1><p>${MOI ? 'Compte « ' + esc(MOI.u) + ' » sur cet appareil.' : 'Sans compte : tout est enregistré sur cet appareil seulement.'}</p></div></div>
  <div class="moi-vis"><div class="f1"><b>Les visites guidées</b><span class="g">Pour découvrir Strate, ou le mode expert, en une minute. Tu peux les refaire quand tu veux.</span></div><div class="btns" style="margin:0"><button class="btn" data-a="visite:app">${ico('av')} Visite de l’app</button><button class="btn s" data-a="visite:expert">Visite du mode expert</button><button class="btn s" data-va="innover/tutos">Tutos des logiciels</button></div></div>
  <div class="moi-l">${P.map(([k, t, f]) => `<details class="moi-p" id="m-${k}" ${k === (sous || 'compte') ? 'open' : ''}><summary>${t}</summary><div class="moi-c">${f()}</div></details>`).join('')}</div>`;
};
const moiAffichage = () => `<p>En mode <b>normal</b>, Strate montre l’essentiel : les chiffres utiles, les réglages courants. En mode <b>expert</b>, toutes les données des pièces, tous les filtres, les onglets Betaflight avancés et les modes de transmission.</p><div class="btns"><button class="btn" data-a="expert">${EXPERT() ? 'Repasser en mode normal' : 'Passer en mode expert'}</button></div><p class="p g">Le bouton en haut de l’écran fait la même chose, partout.</p>`;
document.addEventListener('page', e => { if (e.detail.p === 'moi' && e.detail.s[0]) setTimeout(() => { const el = document.getElementById('m-' + e.detail.s[0]); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70 }); }, 50); });
function moiCompte() {
  const sy = typeof Sync !== 'undefined' && MOI ? Sync.c() : null;
  return `${MOI ? `<div class="plaque"><h3>Retrouver tes données sur un autre appareil</h3><p class="p g" style="margin:6px 0 12px">Facultatif, comme dans Magma. Une copie chiffrée avec ton mot de passe va dans un fichier secret de ton propre compte GitHub, nulle part ailleurs. Il faut une clé GitHub avec le seul droit « gist ».</p>
    ${sy?.tok ? `<p>Copie GitHub active${Sync.e === 'ok' ? ', à jour' : Sync.e === 'erreur' ? ' : ' + esc(Sync.msg) : Sync.e === 'horsligne' ? ', en attente d’internet' : ''}.</p><div class="btns"><button class="btn s" data-a="sync:go">Synchroniser maintenant</button><button class="btn t x" data-a="sync:stop">Arrêter la copie</button></div>`
      : `<label for="tok">Clé GitHub (droit « gist »)</label><input id="tok" type="password" autocomplete="off"><div class="btns"><button class="btn" data-a="sync:on">Activer la copie chiffrée</button>${lienExt('https://github.com/settings/tokens/new?scopes=gist&description=Strate', 'Créer une clé sur GitHub', 'Coche seulement « gist »')}</div>`}</div>` : `<div class="plaque"><h3>Créer un compte</h3><p class="p g" style="margin:6px 0 12px">Un identifiant et un mot de passe, rien d’autre : pas d’e-mail. Tes drones actuels passent dans le compte.</p><button class="btn" data-a="compte:creer">Créer un compte</button></div>`}
  <div class="plaque" style="margin-top:12px"><h3>Fichier de sauvegarde</h3><p class="p g" style="margin:6px 0 12px">Tous tes drones, batteries, vols et réglages dans un fichier. Garde-le sur une clé USB ou ouvre-le sur un autre appareil.</p>
    <div class="btns"><button class="btn s" data-a="sauvegarde:export">Enregistrer le fichier</button><button class="btn s" data-a="sauvegarde:usb">Sur une clé USB</button><button class="btn s" data-a="sauvegarde:import">Ouvrir un fichier</button><input type="file" id="fimp" accept=".strate,.json" hidden></div></div>
  <div class="plaque" style="margin-top:12px"><h3>Illustrations IA</h3><p class="p g" style="margin:6px 0 10px">Service tiers utilisé pour illustrer les pièces (avec internet). Si le service change, mets ici l’adresse d’un autre générateur : {p} est remplacé par la description, {s} par un numéro.</p><input value="${esc(iaUrl())}" data-ch="iaurl" aria-label="Adresse du générateur d’images"><div class="btns"><button class="btn t pt_" data-a="iadef">Remettre Pollinations</button></div></div>
  <div class="plaque" style="margin-top:12px"><h3>Affichage</h3><div style="margin-top:10px">${seg('theme', [['auto', 'Comme l’appareil'], ['light', 'Clair'], ['dark', 'Sombre']], THEME)}</div></div>
  <div class="btns">${MOI ? '<button class="btn s" data-a="compte:sortir">Se déconnecter</button>' : '<button class="btn s" data-a="compte:sortir">Revenir à l’écran de connexion</button>'}<button class="btn t x" data-a="compte:effacer">Effacer les données de cet appareil</button></div>`;
}
ACT['seg:theme'] = v => { LS.set('st:theme', v); location.reload(); };
ACT.compte = async k => {
  if (k === 'creer') { CPT.vue = 'creer'; CP.cur = 'anon'; cpSauve(); document.getElementById('appli').hidden = true; document.getElementById('cpt').hidden = false; cptStart(); }
  if (k === 'sortir') { CP.cur = null; cpSauve(); location.reload(); }
  if (k === 'effacer' && confirm('Effacer tous les drones, vols et réglages de ce compte sur cet appareil ? Garde un fichier de sauvegarde avant.')) { localStorage.removeItem(K('d')); if (MOI) { CP.l = CP.l.filter(c => c.id !== MOI.id); CP.cur = null; cpSauve(); } location.reload(); }
};
ACT.sync = async k => { if (k === 'on') { const t = $('#tok').value.trim(); if (!t) return toast('Colle ta clé GitHub'); Sync.garde({ tok: t }); await Sync.go(); toast(Sync.e === 'ok' ? 'Copie chiffrée activée' : 'Erreur : ' + Sync.msg); redessine(); } if (k === 'go') { await Sync.go(); redessine(); } if (k === 'stop' && confirm('Arrêter la copie ? Le fichier chiffré restera sur GitHub.')) { await Sync.oublie(); redessine(); } };
document.addEventListener('sync', () => { if (route().p === 'moi') redessine(); });
const fichierSauvegarde = () => new Blob([JSON.stringify({ app: 'strate', v: 1, t: Date.now(), nom: MOI?.nom || '', d: D }, null, 1)], { type: 'application/json' });
ACT.sauvegarde = k => { const nom = `strate-sauvegarde-${new Date().toISOString().slice(0, 10)}.strate`; if (k === 'export') telecharge(nom, fichierSauvegarde()); if (k === 'usb') surCle(nom, fichierSauvegarde()); if (k === 'import') $('#fimp').click(); };
async function importeFichier(f, anon) { if (!f) throw Error('Aucun fichier'); let o; try { o = JSON.parse(await f.text()); } catch { throw Error('Ce fichier n’est pas une sauvegarde Strate'); } if (o.app !== 'strate' || !o.d) throw Error('Ce fichier n’est pas une sauvegarde Strate');
  if (anon) { localStorage.setItem('st:anon:d', JSON.stringify(o.d)); CP.cur = 'anon'; cpSauve(); return; } Object.assign(D, o.d, { t: Date.now() }); LS.set(K('d'), D); }
document.addEventListener('change', async e => { if (e.target.id !== 'fimp') return; try { await importeFichier(e.target.files[0]); toast('Sauvegarde ouverte'); redessine(); } catch (x) { toast(x.message); } });

/* ---------- aide ---------- */
const FAQ = [
  ['Strate marche-t-elle sans internet ?', 'Oui, une fois installée : le configurateur, les calculs, Betaflight, les procédures, les schémas de câblage, les tutos et les 500 modèles 3D sont dans l’app. Internet sert seulement pour la météo, les cartes de zones de vol, les liens d’achat et les sites officiels.'],
  ['Où sont mes données ?', 'Sur ton appareil. Avec un compte, tu peux en plus activer une copie chiffrée sur ton propre GitHub. Sans compte, rien ne sort de l’appareil.'],
  ['Les prix et caractéristiques sont-ils exacts ?', 'Ils sont indicatifs. Les fabricants changent leurs versions et les boutiques leurs prix : vérifie toujours la fiche officielle avant d’acheter. Les liens « Acheter » cherchent la pièce dans les boutiques connues.'],
  ['Une pièce manque dans le catalogue', 'Dans Composer, à chaque étape, touche « Ma pièce n’est pas dans la liste » et recopie ses valeurs. Elle est ensuite jugée comme les autres.'],
  ['Les calculs sont-ils fiables ?', 'Ils viennent d’un vrai modèle physique (moteur, hélice, batterie, air). Ils sont bons pour comparer et pour l’ordre de grandeur. Un banc de poussée réel peut différer de 10 à 15 %.'],
  ['Comment enregistrer un modèle 3D sur une clé USB ?', 'Sur ordinateur avec Chrome ou Edge, le bouton « Sur la clé USB » te laisse choisir la clé et y écrit le fichier directement. Ailleurs, le fichier se télécharge et tu le déplaces sur la clé.'],
  ['La vue 3D ne s’affiche pas', 'Elle a besoin de WebGL. Mets ton navigateur à jour, ou active l’accélération matérielle dans ses réglages.'],
  ['Comment mettre Strate à jour ?', 'Toute seule : à chaque ouverture avec internet, la nouvelle version se télécharge, puis s’applique à l’ouverture suivante.'],
];
const moiAide = () => `<div class="plaque" style="margin-bottom:18px"><h3>Le guide de Strate</h3><p class="p g" style="margin:6px 0 10px">Toute l’app expliquée simplement, en 17 pages illustrées.</p><div class="btns" style="margin-top:0"><a class="btn" href="guide/Strate-guide.pdf" target="_blank" rel="noopener">${ico('dl')} Guide en PDF</a><a class="btn s" href="guide/Strate-guide.pptx" download>${ico('dl')} Présentation PowerPoint</a></div></div><h2>Questions fréquentes</h2><div style="margin-top:10px">${FAQ.map(([q, r]) => pli(q, `<p>${r}</p>`)).join('')}</div>
  <div class="sec"><h2>Un problème avec ton drone ?</h2><div class="grille" style="--min:220px"><button class="carte" data-va="regler/pannes"><b>Pannes et solutions</b><span class="g">Le drone ne s’arme pas, se retourne, la vidéo coupe…</span></button><button class="carte" data-va="apprendre"><b>Apprendre</b><span class="g">Les bases, pièce par pièce.</span></button><button class="carte" data-va="moi/ecrire"><b>Écrire à l’auteur</b><span class="g">Un bug, une idée, une pièce à ajouter.</span></button></div></div>`;
/* ---------- formulaire : l'adresse n'est jamais montrée ---------- */
const appareil = () => IOS ? 'iPhone ou iPad' : /Android/.test(navigator.userAgent) ? 'Android' : /Mac/.test(navigator.userAgent) ? 'Mac' : /Win/.test(navigator.userAgent) ? 'Windows' : /Linux/.test(navigator.userAgent) ? 'Linux' : 'Autre';
function moiEcrire() { const o = V.ecr ||= { t: 'idee', app: 1 }, att = LS.get('st:msgs', []);
  return `<h2>Écrire à l’auteur de Strate</h2><p class="g" style="margin:6px 0 14px">Un bug, une idée, une pièce à ajouter au catalogue : ton message arrive directement à l’auteur.</p>
  ${seg('ecrt', [['bug', 'Un bug'], ['idee', 'Une idée'], ['piece', 'Une pièce à ajouter'], ['autre', 'Autre chose']], o.t)}
  <form id="fecr"><label for="etx">${o.t === 'bug' ? 'Que s’est-il passé ? Qu’attendais-tu ?' : o.t === 'piece' ? 'Marque, modèle et lien vers sa fiche' : 'Ton message'}</label><textarea id="etx" maxlength="3000" required placeholder="${o.t === 'bug' ? 'Dans Composer, quand je choisis…' : 'J’aimerais…'}">${esc(o.x || '')}</textarea>
  <label for="erep">Pour une réponse, une adresse ou un pseudo (facultatif)</label><input id="erep" maxlength="120" autocomplete="off">
  <label class="r" style="gap:10px;color:var(--ink)"><input type="checkbox" id="eapp" ${o.app ? 'checked' : ''}> Joindre le type d’appareil (${appareil()}) et la version de Strate</label>
  <div class="btns"><button class="btn">Envoyer</button></div></form>
  ${att.length ? `<p class="cpt">${att.length} message${att.length > 1 ? 's attendent' : ' attend'} internet : ${att.length > 1 ? 'ils partiront' : 'il partira'} tout seul.</p>` : ''}
  <div class="note" style="margin-top:16px">${ico('info')}<span>Aucun compte n’est joint. Le message passe par un service d’envoi gratuit (FormSubmit) qui le transmet à l’auteur. N’écris rien qui permette de te reconnaître, sauf si tu veux une réponse.</span></div>`; }
ACT['seg:ecrt'] = v => { V.ecr.t = v; V.ecr.x = $('#etx')?.value; };
const CLE_W3F = ''; // clé publique Web3Forms de l'adresse : faite pour être visible, elle ne donne accès à rien
async function envoieMsg(m) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = CLE_W3F ? await fetch('https://api.web3forms.com/submit', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: CLE_W3F, subject: 'Strate : ' + m.type, from_name: 'Strate', Type: m.type, message: m.msg, Reponse: m.rep || 'aucune', Appareil: m.app || 'non indiqué', Version: m.v, botcheck: false }) })
      : await fetch('https://formsubmit.co/ajax/e1e5bd051cdadf50bf8d298c7ebc8477', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: 'Strate : ' + m.type, Type: m.type, Message: m.msg, Reponse: m.rep || 'aucune', Appareil: m.app || 'non indiqué', Version: m.v, _template: 'box', _captcha: 'false' }) });
    const j = await r.json().catch(() => ({})); if (!r.ok || j.success === false || j.success === 'false') throw Error(j.message || r.status); return j;
  } finally { clearTimeout(t); }
}
document.addEventListener('submit', async e => { if (e.target.id !== 'fecr') return; e.preventDefault(); const msg = $('#etx').value.trim(); if (msg.length < 5) return toast('Écris quelques mots de plus');
  const m = { type: { bug: 'Bug', idee: 'Idée', piece: 'Pièce à ajouter', autre: 'Autre' }[V.ecr.t], msg, rep: $('#erep').value.trim(), app: $('#eapp').checked ? appareil() : '', v: 'Strate ' + VERSION };
  /* l'envoi se fait en arrière-plan : rien n'attend, et sans réseau le message part plus tard tout seul */
  LS.set('st:msgs', [...LS.get('st:msgs', []), { ...m, t: Date.now() }]); V.ecr = null; toast('Merci, ton message est enregistré'); redessine(); videMsgs(); });
let envMsg = 0;
async function videMsgs() { const L = LS.get('st:msgs', []); if (envMsg || !L.length || !navigator.onLine) return; envMsg = 1; const reste = []; for (const m of L) { try { await envoieMsg(m); } catch { reste.push(m); } } const n = LS.get('st:msgs', []).filter(x => !L.some(y => y.t === x.t && y.msg === x.msg)); LS.set('st:msgs', [...reste, ...n]); envMsg = 0; if (reste.length < L.length) toast('Tes messages en attente sont partis'); }
addEventListener('online', videMsgs); setTimeout(videMsgs, 6000); setInterval(videMsgs, 120000);
const moiApropos = () => `<div class="txt"><h2>Strate</h2><p>Composer, calculer, régler et imprimer ses drones FPV. Gratuit, en français, hors ligne une fois installée. Par lopamplemousse, l’auteur de Magma.</p>
  <p>Catalogue : ${NB_PIECES} pièces, ${Object.keys(CLASSES).length} catégories de drones, du tiny whoop à l’X-Class. Version ${VERSION}.</p>
  <h3>Sources et licences</h3><ul><li>Rendu 3D : three.js (licence MIT).</li><li>Formes 3D : Manifold (licence Apache 2.0).</li><li>Police : Archivo (licence SIL Open Font).</li><li>Météo : Open-Meteo (données CC BY 4.0), indice Kp : NOAA SWPC.</li><li>Réglages : documentation de Betaflight, ExpressLRS et des fabricants, résumée et reformulée.</li></ul>
  <p class="g">Les noms de marques et de produits appartiennent à leurs propriétaires. Strate n’est liée à aucune de ces marques. Les vues des pièces sont dessinées par l’app, ce ne sont pas des photos officielles.</p></div>`;

ACT.iaurl = (v, a) => { LS.set('st:iaurl', a.value.trim() || IA_DEF); toast('Générateur enregistré'); };
ACT.iadef = () => { LS.set('st:iaurl', IA_DEF); redessine(); };
