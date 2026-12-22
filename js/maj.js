// Strate, par lopamplemousse. Tous droits réservés.
// Mises à jour automatiques et notifications, comme dans Magma. Tout se passe sur l'appareil.
const VERSION = 15, NOUVEAU = [
  'Le guide en PDF et PowerPoint couvre maintenant Innover : projets, tutos interactifs, cartes Uncrashed, apps et masque N3.',
  '20 cartes Uncrashed refaites de zéro : un paquebot à visiter pièce par pièce, un hôtel à atrium, une tour, un centre commercial, une cathédrale, un château, une aréna, un lycée, une gare, une usine… Des chemins qui se croisent, des montées et des plongeons d’étage, dedans comme dehors.',
  'Strate s’installe enfin sur ordinateur à côté de Magma, sans se faire passer pour elle.',
  'Masque DJI N3 sur PC : un seul bouton pour télécharger l’app, et 3 gestes pour la lancer.',
  'Nouvelle rubrique Innover : des projets pour aller plus loin (vol automatique, programmation, retour à la maison), avec et sans Claude.',
  '11 tutos interactifs, un par logiciel : Betaflight, ExpressLRS, EdgeTX, ESC, ArduPilot, Cura, FreeCAD, Blender, masque DJI N3 sur PC, radio sur PlayStation, cartes Uncrashed.',
  'Chaque carte Uncrashed a 3 courses (Grand Prix, À rebours, Sprint), dont 6 lieux réels de New York. Plus une fabrique de cartes nouvelles.',
  'Toutes les apps à installer, avec leur lien officiel.',
  'Une visite guidée à la première ouverture, et une pour le mode expert, à refaire depuis Mon espace.',
  'Le bouton du mode expert est un vrai interrupteur, bien visible.',
  'Une notice officielle à côté de chaque pièce dans Composer.',
  'Les messages pour proposer une idée partent en arrière-plan, sans attendre.',
];
const NOTIF = { tout: 1, maj: 1, ...LS.get('st:notif', {}) }, notifSauve = () => LS.set('st:notif', NOTIF);
const notifOK = () => typeof Notification !== 'undefined' && Notification.permission === 'granted';
const notifPossible = () => typeof Notification !== 'undefined' && 'serviceWorker' in navigator;
let SW_ = null; const swDit = m => { const c = navigator.serviceWorker?.controller || SW_?.active; if (c) c.postMessage(m); };
/* bandeau dans l'app : marche partout, même sans autorisation */
let bandT = 0;
function bandeau(t, b, a = '') {
  let e = $('#bandeau'); if (!e) { e = document.createElement('button'); e.id = 'bandeau'; e.setAttribute('role', 'status'); document.body.append(e); }
  e.dataset.a = 'bandeau:' + a; e.innerHTML = `${ico('ok')}<span class="f1"><strong>${esc(t)}</strong>${b ? `<span>${esc(b)}</span>` : ''}</span>`; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(bandT); bandT = setTimeout(() => e.hidden = true, 7000);
}
function previens(id, t, b, a = '') { if (!NOTIF.tout || !NOTIF.maj) return; if (document.hidden) { if (notifOK()) swDit({ q: 'montre', id, t, b, tag: 'maj' }); return; } bandeau(t, b, a); }
ACT.bandeau = a => { $('#bandeau').hidden = true; if (a) va(...a.split('/')); };
/* ---------- mises à jour ---------- */
const MAJ = { vu: LS.get('st:vu', 0), e: '', pret: 0,
  async verifie(main) { if (!SW_) return main && toast('Les mises à jour marchent une fois l’app en ligne'); if (!navigator.onLine) { this.e = 'Pas de réseau pour l’instant'; return; } try { await SW_.update(); this.vu = Date.now(); LS.set('st:vu', this.vu); this.e = ''; if (main && !SW_.installing && !SW_.waiting && !this.pret) toast('Tu as la dernière version'); } catch { this.e = 'Vérification impossible, nouvel essai plus tard'; } if (route().s[0] === 'notifs') redessine(); },
  occupe: () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') || !!V.cdcEn,
  applique() { if (!this.pret) return; if (this.occupe()) return setTimeout(() => this.applique(), 4000); this.pret = 0; location.reload(); } };
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const avant = !!navigator.serviceWorker.controller; let une = 0;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!avant && !une) { une = 1; return; } MAJ.pret = 1; MAJ.applique(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { SW_ = r; MAJ.verifie(); }).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - MAJ.vu > 6e4) MAJ.verifie(); }); addEventListener('online', () => MAJ.verifie()); setInterval(() => MAJ.verifie(), 18e5);
}
{ const av = LS.get('st:version', 0); if (av !== VERSION) { LS.set('st:version', VERSION); if (av) setTimeout(() => previens('maj' + VERSION, 'Strate vient de se mettre à jour', 'Touche ici pour voir ce qui change', 'moi/nouveautes'), 900); } }
/* ---------- pages ---------- */
function moiNotifs() { const ok = notifOK(), non = notifPossible() && Notification.permission === 'denied', oui = (k, n, d) => `<div class="lx" style="margin-bottom:8px"><span class="f1"><b>${n}</b><span>${d}</span></span><button class="btn ${NOTIF[k] ? '' : 's'} pt_" aria-pressed="${!!NOTIF[k]}" data-a="notif:${k}" ${k !== 'tout' && !NOTIF.tout ? 'disabled' : ''}>${NOTIF[k] ? 'Oui' : 'Non'}</button></div>`;
  return `<h2>Notifications</h2><div style="margin-top:12px">${oui('tout', 'Notifications', 'Tout activer ou tout couper')}${oui('maj', 'Mises à jour', 'Quand une nouvelle version de Strate est installée')}</div>
  ${NOTIF.tout ? ok ? `<p class="cpt">Autorisées sur cet appareil. Quand Strate est ouverte, l’alerte s’affiche en haut de l’écran ; sinon elle arrive comme une notification.</p><div class="btns"><button class="btn s" data-a="notifessai">Faire un essai dans 5 secondes</button></div>` : non ? '<p class="cpt">Ton appareil bloque les notifications de Strate. Rouvre-les dans ses réglages, rubrique Notifications. Le bandeau dans l’app, lui, marche toujours.</p>' : IOS && !INSTALLE ? '<p class="cpt">Sur iPhone, installe d’abord Strate sur l’écran d’accueil : les notifications n’existent que dans l’app installée.</p>' : notifPossible() ? '<p class="cpt">Pour l’instant, les alertes s’affichent seulement dans l’app. Autorise les notifications pour en recevoir aussi quand Strate est en arrière-plan.</p><div class="btns"><button class="btn" data-a="notifauto">Autoriser sur cet appareil</button></div>' : '' : ''}
  <div class="sec"><h2>Mises à jour</h2><p style="margin-top:6px">Tu as la version ${VERSION}. ${MAJ.e || (MAJ.vu ? 'Vérifié ' + (Date.now() - MAJ.vu < 12e4 ? 'à l’instant' : 'le ' + new Date(MAJ.vu).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' à ' + new Date(MAJ.vu).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })) + '.' : '')}</p><p class="g p" style="margin-top:6px">Ouvre Strate avec internet : elle vérifie, télécharge et se relance toute seule, sans toucher à tes données. Une app web ne peut pas le faire quand elle est fermée.</p><div class="btns"><button class="btn s" data-a="majverif">Vérifier maintenant</button><button class="btn s" data-va="moi/nouveautes">Voir les nouveautés</button></div></div>`; }
const moiNouveautes = () => `<h2>Version ${VERSION}</h2><ul style="margin-top:14px;padding-left:22px;display:grid;gap:8px">${NOUVEAU.map(x => `<li>${x}</li>`).join('')}</ul><p class="g p" style="margin-top:16px">Tes drones, tes vols et tes réglages n’ont pas bougé.</p>`;
Object.assign(ACT, {
  notif(k) { NOTIF[k] = NOTIF[k] ? 0 : 1; notifSauve(); if (k === 'tout' && NOTIF.tout && notifPossible() && Notification.permission === 'default' && !(IOS && !INSTALLE)) return ACT.notifauto(); redessine(); },
  async notifauto() { try { await Notification.requestPermission(); } catch {} redessine(); if (notifOK()) toast('Notifications autorisées'); },
  notifessai() { toast('Passe sur une autre app maintenant, ou reste ici'); setTimeout(() => previens('essai' + Date.now(), 'Strate vient de se mettre à jour', 'Ceci est un essai', 'moi/nouveautes'), 5000); },
  majverif() { MAJ.verifie(1); },
});
setTimeout(() => { try { sessionStorage.removeItem('st:rep'); } catch {} }, 9000);
