// Strate, par lopamplemousse. Tous droits réservés.
// Innover : les projets (ce qu'il faut ajouter, câbler, régler, programmer, avec et sans Claude) et toutes les apps à installer.

/* ---------- les projets ---------- */
const LUA_BATT = `-- Strate : annonce la tension de la batterie toutes les 10 secondes
local function boucle()
  local v = battery:voltage(0)
  if v then
    gcs:send_text(6, string.format("Batterie : %.2f V", v))
  end
  return boucle, 10000
end
return boucle, 10000`;
const LUA_HAUT = `-- Strate : prévient quand le drone dépasse 50 m au-dessus du départ
local LIMITE = 50
local deja = false
local function boucle()
  local p = ahrs:get_relative_position_NED_home()
  if p then
    local h = -p:z()          -- l'axe z pointe vers le bas
    if h > LIMITE and not deja then
      gcs:send_text(4, string.format("Attention : %.0f m de haut", h))
      deja = true
    elseif h < LIMITE - 5 then
      deja = false
    end
  end
  return boucle, 1000
end
return boucle, 1000`;
const PROJETS = [
  { id: 'autonome', titre: 'Le drone qui vole tout seul', pitch: 'Tu poses des points sur une carte, le drone décolle, passe par chaque point et revient se poser.', niv: 3, budget: 'environ 60 à 120 €', col: '#3a8f8a',
    apporte: ['Des vols répétables à l’identique : inspection, repérage, cartographie.', 'Un retour automatique au départ si la radio coupe.', 'Une porte d’entrée vers la programmation de drones.'],
    ajouter: [['Une carte de vol compatible ArduPilot', 'Beaucoup de F405 et H743 récentes le sont. Choisis une H743 si tu veux programmer en Lua plus tard (les F4 ne peuvent pas).', 'elec'], ['Un GPS avec boussole (compas)', 'Un module M10 avec compas, fixé loin des fils de puissance, flèche vers l’avant.', 'gps'], ['Une carte SD dans la carte de vol', 'Pour les journaux de vol et, plus tard, les scripts.', null], ['Une télémétrie (facultatif)', 'Pour voir le drone sur la carte de Mission Planner en vol. ExpressLRS sait la faire passer.', 'rx']],
    cablage: [['GPS : TX → RX d’un port série libre', 'Les fils se croisent : la sortie de l’un dans l’entrée de l’autre.'], ['GPS : RX → TX du même port', ''], ['Compas : SDA → SDA, SCL → SCL', 'Le compas est souvent dans le même boîtier, sur deux fils de plus.'], ['GPS : 5 V et GND sur les pastilles 5 V et GND', 'Jamais sur la tension batterie.']],
    sans: ['Installe ArduPilot (Copter) depuis Mission Planner : SETUP › Install Firmware.', 'Fais les réglages obligatoires : type de châssis, accéléromètre, compas, radio, modes de vol, failsafe.', 'Mets Stabilize, AltHold, Loiter et RTL sur ton interrupteur à 3 positions.', 'Premier vol manuel en Stabilize, puis en Loiter : le drone doit tenir sa position tout seul.', 'Onglet PLAN : pose 4 à 6 points, une hauteur de 20 m, termine par RTL. Write WPs.', 'Teste la mission dans SIMULATION avant de la voler.', 'Sur le terrain : décolle en Loiter, passe en AUTO, garde la main sur l’interrupteur RTL.'],
    avec: [['Choisir les pièces', 'J’ai ce drone FPV : [colle la liste de Strate]. Je veux le faire voler en mission GPS avec ArduPilot. Dis-moi quelle carte de vol et quel GPS ajouter, et comment les câbler. Vérifie que la carte est dans la liste officielle des cartes ArduPilot.'], ['Préparer la mission', 'Je veux une mission ArduPilot Copter de 6 points autour de ce terrain : [décris le terrain]. Hauteur 20 m, vitesse 5 m/s, retour RTL à la fin. Donne-moi le fichier .waypoints que Mission Planner sait ouvrir, et explique chaque ligne.'], ['Comprendre un problème', 'Voici le message de Mission Planner : [colle le message]. Que veut-il dire, et que dois-je vérifier en premier ?']],
    regles: 'En France, en catégorie ouverte, le drone doit toujours rester à vue, et tu dois pouvoir reprendre la main à tout moment : le vol automatique ne t’en dispense pas. Pas au-dessus des gens, 120 m au plus, et seulement dans les zones autorisées (onglet Ciel).',
    tuto: 'ardupilot', apps: ['missionplanner', 'qgc'] },
  { id: 'lua', titre: 'Programmer ton drone en Lua', pitch: 'Des petits programmes qui tournent dans le drone pendant qu’il vole : messages, alertes, comportements nouveaux.', niv: 4, budget: 'une carte H743 (60 à 90 €)', col: '#7a5fb0',
    apporte: ['Tu ajoutes des fonctions sans toucher au code de vol.', 'Un script plante ? Le drone continue de voler normalement.', 'Tu apprends la vraie programmation, avec un résultat que tu vois en vrai.'],
    ajouter: [['Une carte de vol avec au moins 2 Mo de mémoire', 'Les cartes F4 ne peuvent pas faire tourner de scripts. Prends une H743, et une carte SD.', 'elec']],
    cablage: [['Rien de plus que le projet « Le drone qui vole tout seul »', 'Les scripts vont sur la carte SD de la carte de vol.']],
    sans: ['Dans Mission Planner : CONFIG › Full Parameter List, mets SCR_ENABLE à 1 et redémarre.', 'Le dossier APM/scripts apparaît sur la carte SD.', 'Copie ton fichier .lua dedans (par MAVFTP dans CONFIG, ou en sortant la carte SD).', 'Redémarre : le script tourne. Ses messages s’affichent dans l’onglet Messages de DATA.', 'Teste toujours dans le simulateur d’abord (SIMULATION) : le dossier scripts est alors celui du simulateur.'],
    code: [['Ton premier script : la tension de la batterie', LUA_BATT], ['Une alerte de hauteur', LUA_HAUT]],
    avec: [['Écrire un script', 'Écris un script Lua pour ArduPilot Copter qui [décris ce que tu veux]. Utilise seulement des fonctions qui existent dans la documentation officielle de l’API de scripting, explique chaque ligne simplement, et dis-moi comment le tester dans le simulateur SITL avant de voler.'], ['Corriger un script', 'Mon script Lua ArduPilot affiche cette erreur : [colle l’erreur]. Voici le script : [colle-le]. Explique ce qui ne va pas et corrige-le.'], ['Apprendre', 'Explique-moi comme à quelqu’un de 15 ans comment marche la boucle « return boucle, 1000 » dans un script Lua ArduPilot.']],
    regles: 'Un script ne remplace jamais ta vigilance : teste en simulation, puis en vrai drone attaché ou sans hélices, puis en vol prudent, toujours à vue.',
    tuto: 'ardupilot', apps: ['missionplanner', 'vscode'] },
  { id: 'sitl', titre: 'Un drone virtuel pour tout tester', pitch: 'ArduPilot sait faire voler un drone qui n’existe pas, sur ton ordinateur, avec les vrais réglages et les vraies missions.', niv: 2, budget: 'gratuit', col: '#4f7fb0',
    apporte: ['Tu essaies une mission ou un script sans rien casser.', 'Tu apprends Mission Planner sans drone.', 'Tu comprends les failsafe en les déclenchant exprès.'],
    ajouter: [['Rien', 'Juste un ordinateur sous Windows pour Mission Planner.', null]],
    cablage: [],
    sans: ['Ouvre Mission Planner, onglet SIMULATION.', 'Choisis Multirotor : le simulateur télécharge ce qu’il faut une première fois (il faut internet ce jour-là).', 'Un drone virtuel apparaît sur la carte. Arme-le, passe en Loiter, monte.', 'Charge ta mission dans PLAN, Write WPs, puis passe en AUTO.', 'Essaie de couper la « radio » virtuelle : le drone doit faire son failsafe.'],
    avec: [['Inventer des exercices', 'Je débute avec le simulateur SITL d’ArduPilot dans Mission Planner. Donne-moi 5 exercices de plus en plus durs, avec ce que je dois observer à chaque fois.']],
    regles: 'Aucune règle de vol ici : c’est un drone virtuel. C’est même l’endroit idéal pour faire des erreurs.',
    tuto: 'ardupilot', apps: ['missionplanner'] },
  { id: 'gpsrescue', titre: 'Le retour à la maison sur Betaflight', pitch: 'Si la radio coupe, ton drone FPV remonte, revient vers toi et descend doucement au lieu de tomber.', niv: 2, budget: 'environ 20 à 35 €', col: '#d9a21b',
    apporte: ['Moins de drones perdus au fond d’un bois.', 'Un drone qui rentre seul quand la radio est trop loin.', 'Tu restes sur Betaflight, que tu connais déjà.'],
    ajouter: [['Un GPS', 'Un module M10 léger. Le compas n’est pas obligatoire pour cette fonction.', 'gps']],
    cablage: [['GPS TX → RX d’un port série libre', ''], ['GPS RX → TX du même port', ''], ['5 V et GND', 'Sur une pastille 5 V de la carte de vol.']],
    sans: ['Betaflight › Ports : active GPS sur le port du GPS.', 'Configuration : active GPS, protocole UBLOX.', 'Failsafe : choisis la procédure « GPS Rescue ».', 'Règle une hauteur de retour plus haute que les arbres autour de toi.', 'Attends que le GPS voie assez de satellites avant de décoller : Betaflight refuse d’armer sinon (réglage par défaut).', 'Teste-le en coupant la radio en hauteur, au-dessus d’un champ, prêt à la rallumer.'],
    avec: [['Régler pour ton terrain', 'J’utilise Betaflight 4.5 avec un GPS M10. Mon terrain a des arbres de 15 m. Quels réglages de GPS Rescue me conseilles-tu, et comment le tester sans risque ?']],
    regles: 'Le retour automatique est une sécurité, pas un pilote : il peut se tromper si le GPS est mauvais. Teste-le dans un grand champ vide.',
    tuto: 'betaflight', apps: ['betaflight'] },
  { id: 'autotune', titre: 'Le drone qui se règle tout seul', pitch: 'ArduPilot sait trouver ses propres réglages de stabilité en vol, en faisant de petits mouvements tout seul.', niv: 3, budget: 'gratuit', col: '#5e9c80',
    apporte: ['Un drone stable sans passer des heures sur les PID.', 'Des réglages adaptés à ton châssis et à tes moteurs.', 'Tu vois comment un ordinateur « apprend » un drone.'],
    ajouter: [['Rien', 'Le projet « Le drone qui vole tout seul » suffit.', null]],
    cablage: [],
    sans: ['Mets le mode AUTOTUNE sur un interrupteur (CONFIG › Extended Tuning ou Flight Modes).', 'Jour sans vent, grand terrain dégagé.', 'Décolle en AltHold, monte à 10–15 m.', 'Active AUTOTUNE : le drone se secoue doucement axe par axe, plusieurs minutes.', 'Si le drone dérive, reprends la main : il s’arrête et attend.', 'À la fin, pose-toi sans quitter le mode AUTOTUNE, puis désarme : les nouveaux réglages sont gardés.'],
    avec: [['Lire le résultat', 'Voici mes valeurs PID avant et après AutoTune ArduPilot : [colle-les]. Explique ce qui a changé et ce que je vais ressentir en vol.']],
    regles: 'Toujours à vue, loin des gens, et prêt à reprendre la main.',
    tuto: 'ardupilot', apps: ['missionplanner'] },
  { id: 'gyroflow', titre: 'Des vidéos stables comme au cinéma', pitch: 'Gyroflow utilise le gyroscope de ta caméra ou de ta carte de vol pour stabiliser la vidéo après le vol, sans perte de netteté.', niv: 2, budget: 'gratuit', col: '#c27c5f',
    apporte: ['Des images fluides même en freestyle.', 'Tu choisis l’horizon fixe ou libre après le vol.', 'Pas besoin de stabilisation dans la caméra.'],
    ajouter: [['Une caméra qui enregistre son gyroscope', 'Beaucoup de caméras d’action le font. Sinon, la boîte noire de la carte de vol peut servir.', 'acc']],
    cablage: [],
    sans: ['Désactive la stabilisation dans la caméra et filme en grand angle.', 'Ouvre la vidéo dans Gyroflow : il lit le gyroscope tout seul si la caméra l’enregistre.', 'Choisis un profil d’objectif, ajuste le lissage.', 'Exporte : la vidéo est stabilisée.'],
    avec: [['Choisir les réglages', 'Je filme en freestyle avec [ta caméra]. Quels réglages de lissage Gyroflow donnent un rendu fluide sans effet « flottant » ?']],
    regles: '',
    tuto: null, apps: ['gyroflow'] },
];
function listeProjets() {
  return `<p style="max-width:66ch;font-size:17px;margin:4px 0 14px">Des choses qui ont l’air réservées aux pros. Pour chacune : ce que ça t’apporte, ce qu’il faut ajouter au drone, comment câbler, comment faire seul, et comment te faire aider par Claude.</p>
  <div class="grille" style="--min:280px">${PROJETS.map(p => `<button class="carte proj-c" data-va="innover/projets/${p.id}" style="--tc:${p.col}"><span class="r ec">${NIV(p.niv)}<span class="tag">${p.budget}</span></span><b style="font-size:19px">${p.titre}</b><span class="g">${p.pitch}</span></button>`).join('')}</div>
  <div class="sec"><h2>Avec ou sans Claude ?</h2><div class="grille" style="--min:280px;margin-top:10px"><div class="plaque"><b>Sans Claude</b><p class="g" style="margin-top:6px">Chaque projet a ses étapes complètes, dans l’ordre. Tout est faisable seul, et tout marche sans internet dans Strate.</p></div><div class="plaque"><b>Avec Claude</b><p class="g" style="margin-top:6px">Copie une des demandes toutes prêtes dans Claude : il choisit les pièces avec toi, écrit le code, explique les erreurs. Toujours tester en simulation avant de voler.</p></div></div></div>`;
}
function lireProjet(id) {
  const p = PROJETS.find(x => x.id === id); if (!p) return listeProjets(); const t = p.tuto && TUTOS.find(x => x.id === p.tuto);
  const lienPiece = c => c ? `<button class="btn t" data-va="composer/pieces/${c}" style="min-height:32px;padding:0 10px">Voir dans Composer ${ico('av')}</button>` : '';
  return `<button class="btn t pt_" data-va="innover/projets">${ico('ret')} Tous les projets</button>
  <article class="proj" style="--tc:${p.col}"><div class="r ec wrap" style="margin-top:12px">${NIV(p.niv)}<span class="tag">${p.budget}</span></div><h2>${p.titre}</h2><p class="proj-p">${p.pitch}</p>
  <div class="proj-s"><h3>Ce que ça t’apporte</h3><ul>${p.apporte.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="proj-s"><h3>Ce qu’il faut ajouter</h3><div class="proj-aj">${p.ajouter.map(([n, d, c]) => `<div class="plaque"><b>${n}</b><span class="g">${d}</span>${lienPiece(c)}</div>`).join('')}</div></div>
  ${p.cablage.length ? `<div class="proj-s"><h3>Le câblage</h3><div class="proj-cab">${p.cablage.map(([a, b]) => `<div><b>${a}</b>${b ? `<span class="g">${b}</span>` : ''}</div>`).join('')}</div><p class="g p" style="margin-top:6px">Le schéma complet de ton drone est dans Régler › Câblage.</p></div>` : ''}
  <div class="proj-s"><h3>Sans Claude, étape par étape</h3><ol class="pas-i">${p.sans.map(x => `<li>${x}</li>`).join('')}</ol></div>
  ${p.code ? `<div class="proj-s"><h3>Du code prêt à essayer</h3>${p.code.map(([n, c]) => `<div class="proj-code"><div class="r ec"><b>${n}</b><button class="btn t" data-a="copie" data-copie="${esc(c)}">${ico('copie')} Copier</button></div><pre class="code-pre">${esc(c)}</pre></div>`).join('')}<p class="g p">Enregistre le texte dans un fichier qui finit par <code>.lua</code>, puis mets-le dans APM/scripts.</p></div>` : ''}
  <div class="proj-s"><h3>Avec Claude</h3><p class="g" style="margin-bottom:8px">Ouvre Claude, colle une de ces demandes et complète les crochets. Claude t’explique tout, pas seulement la réponse.</p>${p.avec.map(([n, q]) => `<div class="proj-q"><div class="f1"><b>${n}</b><p>${esc(q)}</p></div><button class="btn s" data-a="copie" data-copie="${esc(q)}">${ico('copie')} Copier</button></div>`).join('')}</div>
  ${p.regles ? `<div class="proj-s"><div class="plaque r" style="gap:12px;align-items:flex-start">${ico('alerte')}<span>${p.regles}</span></div></div>` : ''}
  <div class="btns">${t ? `<button class="btn" data-va="innover/tutos/${t.id}">Faire le tuto ${t.titre} ${ico('av')}</button>` : ''}${p.apps.length ? `<button class="btn s" data-va="innover/apps">Les apps à installer</button>` : ''}</div></article>`;
}

/* ---------- toutes les apps à installer ---------- */
// [id, nom, à quoi ça sert, systèmes, lien officiel, hors ligne ?]
const APPS = [
  ['Régler le drone', [
    ['betaflight', 'Betaflight App', 'Régler la carte de vol : ports, radio, modes, moteurs, OSD.', 'Navigateur Chrome ou Edge, ordinateur', 'https://app.betaflight.com', 'S’installe comme une app depuis le navigateur. Une connexion est utile pour télécharger un nouveau firmware.'],
    ['inav', 'INAV Configurator', 'L’équivalent de Betaflight pour les ailes volantes et les drones à GPS.', 'Windows, Mac, Linux', 'https://github.com/iNavFlight/inav-configurator/releases', 'Marche hors ligne une fois installé, sauf pour télécharger un firmware.'],
    ['esc', 'ESC Configurator', 'Lire, régler et mettre à jour les ESC (BLHeli_S, Bluejay, AM32).', 'Navigateur Chrome ou Edge', 'https://esc-configurator.com', 'Site web : il faut internet.'],
    ['blackbox', 'Blackbox Explorer', 'Lire les journaux de vol de la carte de vol pour comprendre les vibrations.', 'Navigateur', 'https://blackbox.betaflight.com', 'Site web : il faut internet.'],
    ['pidtoolbox', 'PIDtoolbox', 'Analyser la boîte noire en détail pour affiner les réglages.', 'Windows, Mac', 'https://pidtoolbox.com', 'Marche hors ligne une fois installé.']]],
  ['Radio et vidéo', [
    ['elrs', 'ExpressLRS Configurator', 'Mettre à jour la radio et le récepteur ExpressLRS, choisir la phrase d’appairage.', 'Windows, Mac, Linux', 'https://github.com/ExpressLRS/ExpressLRS-Configurator/releases', 'Il a besoin d’internet pour récupérer le firmware à envoyer.'],
    ['edgetx', 'EdgeTX Buddy', 'Mettre à jour une radio EdgeTX et préparer sa carte SD.', 'Navigateur Chrome ou Edge', 'https://buddy.edgetx.org', 'Site web : il faut internet.'],
    ['companion', 'EdgeTX Companion', 'Régler les modèles de ta radio sur l’ordinateur et les sauvegarder.', 'Windows, Mac, Linux', 'https://edgetx.org', 'Marche hors ligne une fois installé.'],
    ['djiassist', 'DJI Assistant 2', 'Mettre à jour le masque et les modules vidéo DJI par câble.', 'Windows, Mac', 'https://www.dji.com/downloads/softwares/dji-assistant-2-consumer-drones-series', 'Il faut internet pour les mises à jour.'],
    ['n3pc', 'OpenN3Display', 'Voir l’écran du PC dans un masque DJI N3. Outil communautaire, pas officiel. Le lien télécharge directement l’app (un seul fichier .zip) ; le tuto « Masque DJI N3 sur le PC » explique la suite.', 'Windows', 'https://github.com/nitinbngowda/OpenN3Display/releases/latest/download/OpenN3Display-Portable-Windows-x64.zip', 'Marche hors ligne une fois téléchargé.']]],
  ['Vol automatique et programmation', [
    ['missionplanner', 'Mission Planner', 'Installer et régler ArduPilot, tracer des missions, simuler un drone.', 'Windows', 'https://ardupilot.org/planner/', 'Marche hors ligne, sauf les fonds de carte et les téléchargements de firmware.'],
    ['qgc', 'QGroundControl', 'Comme Mission Planner, sur tous les systèmes, téléphones compris.', 'Windows, Mac, Linux, Android, iPhone', 'https://qgroundcontrol.com', 'Marche hors ligne, sauf les fonds de carte (on peut les garder à l’avance).'],
    ['vscode', 'Visual Studio Code', 'Écrire des scripts Lua proprement, avec la couleur et l’aide.', 'Windows, Mac, Linux', 'https://code.visualstudio.com', 'Marche hors ligne une fois installé.']]],
  ['Dessiner et imprimer en 3D', [
    ['cura', 'UltiMaker Cura', 'Préparer l’impression : matière, qualité, supports.', 'Windows, Mac, Linux', 'https://ultimaker.com/software/ultimaker-cura/', 'Marche hors ligne une fois installé.'],
    ['freecad', 'FreeCAD', 'Dessiner des pièces techniques aux mesures exactes.', 'Windows, Mac, Linux', 'https://www.freecad.org/downloads.php', 'Marche hors ligne une fois installé.'],
    ['blender', 'Blender', 'Modeler des formes libres : figurines, logos, coques.', 'Windows, Mac, Linux', 'https://www.blender.org/download/', 'Marche hors ligne une fois installé.'],
    ['orca', 'OrcaSlicer', 'Un autre trancheur gratuit, très complet, pour beaucoup d’imprimantes.', 'Windows, Mac, Linux', 'https://github.com/SoftFever/OrcaSlicer/releases', 'Marche hors ligne une fois installé.']]],
  ['Simulateurs', [
    ['uncrashed', 'Uncrashed', 'Simulateur réaliste avec un éditeur de cartes : les 31 cartes de Strate s’y chargent.', 'Windows, Mac (Steam)', 'https://store.steampowered.com/app/1682970/', 'Marche hors ligne une fois installé, en jeu solo.'],
    ['liftoff', 'Liftoff', 'Simulateur très connu, beaucoup de circuits et de réglages.', 'Windows, Mac, Linux (Steam)', 'https://store.steampowered.com/app/410340/', 'Marche hors ligne en solo.'],
    ['tryp', 'TRYP FPV', 'Simulateur aux grands décors réalistes.', 'Windows (Steam)', 'https://store.steampowered.com/app/1881200/', 'Marche hors ligne en solo.'],
    ['velocidrone', 'VelociDrone', 'Le simulateur préféré des pilotes de course.', 'Windows, Mac, Linux', 'https://www.velocidrone.com', 'Une connexion est demandée pour le compte et le multijoueur.'],
    ['gyroflow', 'Gyroflow', 'Stabiliser les vidéos de vol après coup.', 'Windows, Mac, Linux', 'https://gyroflow.xyz', 'Marche hors ligne une fois installé.']]],
];
function pageApps() {
  return `<p style="max-width:68ch;font-size:17px;margin:4px 0 6px">Toutes les apps dont tu peux avoir besoin, avec leur lien officiel. Télécharge-les quand tu as internet, garde les fichiers d’installation sur une clé USB : tu pourras les réinstaller n’importe où, sans réseau.</p>
  <p class="g p" style="margin-bottom:16px">Strate elle-même fonctionne sans internet une fois installée (Mon espace › Installer).</p>
  ${APPS.map(([fam, l]) => `<div class="sec"><h2>${fam}</h2><div class="apps">${l.map(([id, n, d, os, u, hl]) => `<a class="app-l" href="${u}" target="_blank" rel="noopener noreferrer"><span class="f1"><b>${n}</b><span>${d}</span><span class="g p">${os} · ${hl}</span></span>${ico('lien')}</a>`).join('')}</div></div>`).join('')}
  <p class="g p" style="margin-top:14px">Liens vérifiés en décembre 2026. Télécharge toujours depuis le site officiel de l’app, jamais depuis un site de téléchargement.</p>`;
}
