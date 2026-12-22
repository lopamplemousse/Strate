// Strate, par lopamplemousse. Tous droits réservés.
// Démarrage : compte ou app, menu, mise en cache hors ligne.
(function () {
  /* la page de garde : un court instant à chaque ouverture, ou jusqu'à ce qu'on touche */
  const g = document.getElementById('garde'), part = () => { if (!g || g.classList.contains('fin')) return; g.classList.add('fin'); setTimeout(() => g.remove(), 450); };
  if (g) { g.addEventListener('click', part); addEventListener('keydown', part, { once: true }); setTimeout(part, 2200); }
  majExpert();
  $$('[data-ico]').forEach(b => b.innerHTML = ico(b.dataset.ico));
  if (!MOI && !ANON) { document.getElementById('cpt').hidden = false; cptStart(); return; }
  $('#appli').hidden = false;
  $('#nav').innerHTML = ONGLETS.map(([k, t]) => `<button data-va="${k}" aria-current="false">${ico(k)}<span>${t}</span></button>`).join('');
  const hl = () => { $('#hl').hidden = navigator.onLine; }; addEventListener('online', hl); addEventListener('offline', hl); hl();
  $('#hl').addEventListener('click', () => toast('Hors ligne : tout marche, sauf la météo, les cartes et les liens.'));
  document.addEventListener('donnees', () => redessine());
  dessine();
  navigator.storage?.persist?.();
  // première ouverture : la visite guidée, juste après la page de garde
  if (!LS.get('st:visite', false)) setTimeout(() => Visite.lance('app'), g ? 2500 : 400);
})();
