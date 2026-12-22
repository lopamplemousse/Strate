// Strate, par lopamplemousse. Tous droits réservés.
// Visites guidées : à la première ouverture, et à la première fois qu'on passe en mode expert.
// Un voile sombre, un trou de lumière sur l'élément montré, une bulle qui explique. On peut tout passer à tout moment.
const VISITES = {
  app: { nom: 'Visite de Strate', fin: 'st:visite', e: [
    { titre: 'Bienvenue dans Strate', txt: 'Strate t’aide à construire ton drone FPV, à le régler, à le faire voler et à imprimer ses pièces en 3D. Tout marche sans internet, une fois l’app installée. On fait le tour en une minute ?', cta: 'C’est parti' },
    { va: 'atelier', cible: '#nav [data-va=atelier]', titre: 'L’atelier, ta page d’accueil', txt: 'Ton drone en 3D, ses chiffres clés (poids, vitesse, temps de vol), et les boutons pour l’enregistrer ou repartir de zéro.' },
    { va: 'composer', cible: '#nav [data-va=composer]', titre: 'Composer ton drone', txt: 'Tu choisis chaque pièce, une par une. Celles qui ne vont pas avec les autres se grisent, avec la raison. Sous chaque pièce, ses + et ses −.' },
    { va: 'regler', cible: '#nav [data-va=regler]', titre: 'Régler', txt: 'Comment régler Betaflight, appairer la vidéo et la radio, câbler chaque fil, et réparer quand ça ne marche pas. Strate prépare même les lignes à copier.' },
    { va: 'imprimer', cible: '#nav [data-va=imprimer]', titre: 'Imprimer en 3D', txt: 'Des centaines de modèles à imprimer, un bot qui dessine une forme à partir d’une phrase ou d’une photo, et les grandes fiches pour bien régler ton imprimante.' },
    { va: 'ciel', cible: '#nav [data-va=ciel]', titre: 'Le ciel', txt: 'Avant de sortir : la météo heure par heure, le vent, et la carte des zones où tu as le droit de voler.' },
    { va: 'apprendre', cible: '#nav [data-va=apprendre]', titre: 'Apprendre', txt: 'Le livret qui explique chaque pièce du drone simplement, des cours et un glossaire pour tous les mots bizarres.' },
    { va: 'innover', cible: '#nav [data-va=innover]', titre: 'Innover', txt: 'Les choses qui ont l’air dures, rendues simples : drone qui vole tout seul, programmation, tutos interactifs de chaque logiciel, et 31 cartes de course pour Uncrashed.' },
    { cible: '#bexp', titre: 'Normal ou expert', txt: 'En normal, Strate montre l’essentiel. En expert, toutes les données, pour ceux qui veulent tout régler. Tu peux changer quand tu veux.' },
    { cible: '#tete [data-va=moi]', titre: 'Ton espace', txt: 'Ton compte, ta sauvegarde, l’aide, l’installation de l’app. Et tu peux y relancer cette visite à tout moment.', cta: 'Terminer' },
  ] },
  expert: { nom: 'Visite du mode expert', fin: 'st:visite-expert', e: [
    { titre: 'Mode expert activé', txt: 'Tu vois maintenant toutes les données que Strate connaît, celles qu’un pro regarde. Rien n’a changé de place : il y en a juste plus. On regarde où ?', cta: 'Montre-moi' },
    { va: 'composer/pieces', cible: '.colG', titre: 'Toutes les caractéristiques', txt: 'Chaque pièce affiche ses chiffres complets, et des filtres détaillés apparaissent : par taille, par tension, par poids… pour trouver exactement ce que tu cherches.' },
    { va: 'regler/betaflight', cible: '#vue .sec, #vue .pli', titre: 'Betaflight au complet', txt: 'Les onglets avancés s’ajoutent : PID, ajustements, servos, LED, boîte noire, et le CLI pour tout taper à la main.' },
    { va: 'regler/video', cible: '#ondes, #vue .x-expert', titre: 'La transmission en détail', txt: 'Les modes de transmission vidéo et radio, les antennes, les fréquences : tout ce qu’il faut pour optimiser la portée.' },
    { cible: '#bexp', titre: 'Revenir à l’essentiel', txt: 'Un clic ici pour repasser en mode normal. Tes réglages ne bougent pas, seul l’affichage change.', cta: 'Compris' },
  ] },
};
const Visite = (() => {
  let V_ = null, i = 0, el = null;
  const fin = () => { if (!V_) return; LS.set(V_.fin, true); el?.remove(); el = null; V_ = null; removeEventListener('resize', place); };
  function place() { if (!el || !V_) return; const e = V_.e[i], trou = el.querySelector('.vi-trou'), b = el.querySelector('.vi-b');
    const t = e.cible && e.cible.split(',').map(s => $(s.trim())).find(x => x && x.offsetParent !== null);
    if (!t) { trou.style.cssText = 'left:50%;top:40%;width:0;height:0'; b.classList.add('centre'); b.style.cssText = ''; return; }
    b.classList.remove('centre'); let r = t.getBoundingClientRect(); const m = 6, W = innerWidth, H = innerHeight; if (r.top > H * .7 || r.bottom < 60) { scrollTo({ top: scrollY + r.top - 90 }); r = t.getBoundingClientRect(); }
    const rr = { l: Math.max(4, r.left - m), t: Math.max(4, r.top - m), w: Math.min(r.width + 2 * m, W - 8), h: Math.min(r.height + 2 * m, H * .6) };
    trou.style.cssText = `left:${rr.l}px;top:${rr.t}px;width:${rr.w}px;height:${rr.h}px`;
    const bw = Math.min(360, W - 24), bh = b.offsetHeight || 200; let x, y;
    if (rr.l + rr.w + bw + 20 < W) { x = rr.l + rr.w + 14; y = clamp(rr.t, 12, H - bh - 12); }
    else if (rr.t + rr.h + bh + 20 < H) { x = clamp(rr.l, 12, W - bw - 12); y = rr.t + rr.h + 12; }
    else { x = clamp(rr.l, 12, W - bw - 12); y = Math.max(12, rr.t - bh - 12); }
    y = clamp(y, 12, H - bh - 12); b.style.cssText = `left:${x}px;top:${y}px;width:${bw}px`; }
  function montre() { const e = V_.e[i], n = V_.e.length;
    if (e.va) { const [p, ...s] = e.va.split('/'); if (route().p !== p || (s[0] && route().s[0] !== s[0])) va(p, ...s); }
    el.querySelector('.vi-b').innerHTML = `<span class="vi-n">${V_.nom} · ${i + 1} / ${n}</span><h2>${e.titre}</h2><p>${e.txt}</p>
      <div class="vi-pts">${V_.e.map((x, k) => `<i${k <= i ? ' class="f"' : ''}></i>`).join('')}</div>
      <div class="vi-btn"><button class="btn t" data-vi="passer">${i === n - 1 ? '' : 'Passer'}</button><span class="f1"></span>${i ? '<button class="btn s" data-vi="avant">Retour</button>' : ''}<button class="btn" data-vi="apres">${e.cta || 'Suivant'}</button></div>`;
    setTimeout(place, e.va ? 260 : 20); setTimeout(place, 700); el.querySelector('[data-vi=apres]').focus(); }
  function lance(nom) { fin(); V_ = VISITES[nom]; if (!V_) return; i = 0;
    el = document.createElement('div'); el.className = 'visite'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', V_.nom);
    el.innerHTML = '<div class="vi-trou"></div><div class="vi-b"></div>'; document.body.append(el);
    el.addEventListener('click', ev => { const b = ev.target.closest('[data-vi]'); if (!b) return; const k = b.dataset.vi;
      if (k === 'passer') return fin(); if (k === 'avant') { i = Math.max(0, i - 1); return montre(); } if (i >= V_.e.length - 1) return fin(); i++; montre(); });
    el.addEventListener('keydown', ev => { if (ev.key === 'Escape') fin(); if (ev.key === 'ArrowRight') el.querySelector('[data-vi=apres]').click(); if (ev.key === 'ArrowLeft' && i) el.querySelector('[data-vi=avant]').click(); });
    addEventListener('resize', place); montre(); }
  document.addEventListener('page', () => { if (el) setTimeout(place, 60); });
  return { lance, fin, get active() { return !!el; } };
})();
ACT.visite = nom => Visite.lance(nom);
