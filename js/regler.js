// Strate, par lopamplemousse. Tous droits réservés.
// Régler : Betaflight pour ton drone, la CLI prête à coller, les pannes, la vidéo, la radio et le câblage.
const RATES = { tinywhoop: [70, 700, .5], whoop: [70, 700, .5], toothpick: [70, 670, .54], cinewhoop: [50, 420, .4], micro: [70, 670, .54], freestyle: [70, 670, .54], race: [70, 800, .3], longrange: [60, 550, .45], cinelifter: [40, 300, .4], xclass: [55, 450, .45] };
/* tout ce que Strate peut déduire de ton drone pour Betaflight */
function reglagesPour(b) {
  const ch = P_(b, 'chassis'), mo = P_(b, 'moteur'), el = P_(b, 'elec'), es = P_(b, 'esc'), vi = P_(b, 'video'), rx = P_(b, 'rx'), ra = P_(b, 'radio'), ba = P_(b, 'batterie'), gps = P_(b, 'gps'), cl = ch?.classe || 'freestyle';
  const escFw = (el?.escfw || es?.escfw || ''), bidir = /BlueJay|BLHeli_32|AM32/.test(escFw), petit = mo && statorD(mo) <= 8, f411 = el?.mcu === 'F411';
  const uarts = [], libre = () => 'UART' + (uarts.length + 1);
  const proto = ra?.proto.startsWith('djirc') ? 'SBUS' : rx ? ({ ghost: 'GHST', frsky: 'SBUS' }[rx.proto] || 'CRSF') : el?.rx ? 'CRSF' : 'CRSF';
  if (ra?.proto.startsWith('djirc')) uarts.push([libre(), 'Récepteur (Serial RX)', 'Fil SBUS de l’unité DJI']); else if (rx || el?.rx) uarts.push([el?.rx && !rx ? 'Interne' : libre(), 'Récepteur (Serial RX)', rx ? rx.marque + ' ' + rx.nom : 'Récepteur intégré à la carte']);
  if (vi && vi.cmd === 'msp') uarts.push([libre(), 'MSP (DisplayPort pour l’OSD)', vi.marque + ' ' + vi.nom]);
  if (vi && vi.sys === 'analog') uarts.push([libre(), vi.cmd === 'tramp' ? 'VTX (IRC Tramp)' : 'VTX (SmartAudio)', vi.marque + ' ' + vi.nom]);
  if (gps) uarts.push([libre(), 'GPS (vitesse auto)', gps.marque + ' ' + gps.nom]);
  const liion = ba?.chimie === 'liion', [cs, mr, ex] = RATES[cl] || RATES.freestyle;
  const fs = gps ? 'GPS Rescue' : cl === 'longrange' || cl === 'cinelifter' ? 'Atterrir (Landing)' : 'Couper (Drop)';
  const R = {
    ports: uarts,
    config: [['Protocole ESC', f411 || petit ? 'DShot300' : 'DShot600'], ['DShot bidirectionnel', bidir ? 'Activé (filtre RPM)' : escFw ? 'Pas possible avec ' + escFw + ' : passe les ESC en BlueJay si possible' : 'Activé si tes ESC le permettent'], ['Pôles moteur', petit ? 12 : 14], ['Ralenti moteur', cl === 'tinywhoop' || cl === 'whoop' ? '7 %' : '5,5 %'], ['Fréquence PID', f411 ? '4 kHz' : '4 à 8 kHz (défaut)'], ['Orientation de la carte', 'Celle du fabricant, à vérifier dans Setup']],
    batterie: [['Éléments', ba ? ba.s + 'S ' + CHIMIE[ba.chimie] : '?'], ['Tension minimale', liion ? '2,9 V par élément' : '3,3 V par élément'], ['Alerte', liion ? '3,1 V par élément' : '3,5 V par élément'], ['Tension maximale', ba?.chimie === 'lihv' ? '4,35 V par élément' : '4,3 V par élément'], ['Capacité', ba ? ba.mah + ' mAh' : '?']],
    failsafe: [['Procédure (étape 2)', fs], ['Délai avant étape 2', '1 seconde'], ['Gaz d’atterrissage', fs.startsWith('Att') ? 'Juste sous le stationnaire' : '–']],
    rx: [['Mode', 'Récepteur série (Serial RX)'], ['Protocole', proto], ['Ordre des voies', 'AETR1234'], ['Lissage', 'Automatique']],
    modes: [['ARM', 'AUX1, interrupteur à 2 positions (SA ou SF)'], ['ANGLE', cl === 'tinywhoop' || cl === 'cinewhoop' ? 'AUX2 position 1, pour apprendre' : 'AUX2 position 1, facultatif'], ['HORIZON', 'AUX2 position 2, facultatif'], ['BEEPER', 'AUX3'], ['FLIP OVER AFTER CRASH', 'AUX4 (mode tortue)'], ...(gps ? [['GPS RESCUE', 'AUX5']] : [])],
    rates: [['Type', 'Actual'], ['Sensibilité au centre', cs + ' °/s'], ['Vitesse maximale', mr + ' °/s'], ['Expo', ex]],
    osd: [['Format', vi?.sys === 'analog' ? 'PAL (ou NTSC selon la caméra)' : 'HD'], ['À afficher', 'Tension par élément, mAh consommés, minuterie, avertissements, LQ radio' + (gps ? ', vitesse, distance, flèche de retour' : '')]],
    vtx: vi?.sys === 'analog' ? [['Table VTX', 'Celle de ' + vi.marque + ' (fichier JSON)'], ['Bande et canal', 'R1 à R8 hors 5 658 et 5 917 MHz, ou F'], ['Puissance', '25 mW (Europe sans licence)'], ['Pit mode', 'Activé pendant les réglages']] : vi ? [['Système', SYS[vi.sys]], ['Réglages', vi.sys.startsWith('dji') ? 'Dans les lunettes : mode CE et puissance' : 'Dans les lunettes ou l’onglet VTX (MSP)']] : [],
    gps: gps ? [['Protocole', 'UBLOX'], ['Configuration automatique', 'Oui'], ['Galileo', 'Oui'], ['Satellites minimum', '8']] : [],
    blackbox: [['Vitesse', '2 kHz'], ['Debug', 'GYRO_SCALED pour le réglage']],
    pid: [['Base', cl === 'tinywhoop' ? 'Preset « tiny whoop » de ta carte' : cl === 'cinelifter' || cl === 'xclass' ? 'Preset grande taille, P et D plus bas' : 'Valeurs par défaut de Betaflight'], ['Curseurs', cl === 'race' ? 'Master 1,1, Tracking 1,1' : cl === 'cinewhoop' || cl === 'cinelifter' ? 'Master 1,0, Feedforward 0,7 (images plus douces)' : 'Laisse à 1,0 au premier vol']],
  };
  /* CLI : seulement des variables connues de Betaflight ; les ports se règlent dans l'onglet Ports */
  const L = [`# Strate : réglages de départ pour « ${b.nom || 'mon drone'} »`, '# Colle dans l’onglet CLI, vérifie les réponses, puis tape save', ''];
  L.push(`set motor_pwm_protocol = ${f411 || petit ? 'DSHOT300' : 'DSHOT600'}`); if (bidir) L.push('set dshot_bidir = ON'); L.push(`set motor_poles = ${petit ? 12 : 14}`, `set dshot_idle_value = ${cl === 'tinywhoop' || cl === 'whoop' ? 700 : 550}`);
  L.push(`set serialrx_provider = ${proto}`);
  if (ba) L.push(`set vbat_min_cell_voltage = ${liion ? 290 : 330}`, `set vbat_warning_cell_voltage = ${liion ? 310 : 350}`, `set vbat_max_cell_voltage = ${ba.chimie === 'lihv' ? 440 : 430}`, `set bat_capacity = ${ba.mah}`);
  L.push('set small_angle = 180', `set failsafe_procedure = ${gps ? 'GPS-RESCUE' : fs.startsWith('Att') ? 'AUTO-LAND' : 'DROP'}`);
  L.push('set rates_type = ACTUAL'); for (const a of ['roll', 'pitch']) L.push(`set ${a}_rc_rate = ${Math.round(cs / 10)}`, `set ${a}_srate = ${Math.round(mr / 10)}`, `set ${a}_expo = ${Math.round(ex * 100)}`); L.push(`set yaw_rc_rate = ${Math.round(cs / 10)}`, `set yaw_srate = ${Math.round(mr * .85 / 10)}`, `set yaw_expo = ${Math.round(ex * 100)}`);
  if (vi && vi.cmd === 'msp') L.push('set osd_displayport_device = MSP', 'set vcd_video_system = HD');
  if (gps) L.push('feature GPS', 'set gps_provider = UBLOX', 'set gps_auto_config = ON', 'set gps_ublox_use_galileo = ON');
  if ((b.acc || []).includes('led')) L.push('feature LED_STRIP');
  L.push('', 'save'); R.cli = L.join('\n'); return R;
}
const kvTable = l => l.length ? `<table class="t">${l.map(([k, v]) => `<tr><th style="width:42%">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>` : '';
const MAP_ONGLET = { ports: 'ports', config: 'config', batterie: 'batterie', failsafe: 'failsafe', rx: 'rx', modes: 'modes', pid: 'pid', osd: 'osd', vtx: 'vtx', gps: 'gps', blackbox: 'blackbox' };
PG.regler = s => {
  const sous = s[0] || 'betaflight', titre = (t, id) => `<div class="sec" id="${id}"><h2>${t}</h2>`;
  const n = pasDeDrone(), une = h => { if (!n) return h; const l = h.split(n); return l[0] + n + l.slice(1).join(''); };
  return une(`<div class="titre"><div class="f1"><h1>Régler</h1><p>Betaflight, la vidéo, la radio et le câblage${B_().chassis ? ', pour « ' + esc(B_().nom) + ' »' : ''}.</p></div></div>
  ${ongletsG('regler', [['Betaflight', [['betaflight'], ['cli']]], ['Vidéo et radio', [['video'], ['radio'], ['ondes']]], ['Câblage', [['cablage'], ['dossier']]], ['Pannes', [['pannes']]]], sous, { sousnav: false })}
  ${sous === 'betaflight' || sous === 'cli' ? rBetaflight() + titre('La CLI prête à coller', 'cli') + rCli() + '</div>'
    : sous === 'video' || sous === 'radio' || sous === 'ondes' ? '<h2>Vidéo et lunettes</h2>' + rVideo() + titre('Radiocommande et récepteur', 'radio') + rRadio() + '</div>' + `<div class="x-expert">${titre('Les modes de transmission', 'ondes')}${rOndes()}</div></div>`
    : sous === 'dossier' ? `<button class="btn t pt_" data-va="regler/cablage" style="margin-bottom:10px">${ico('ret')} Câblage</button>` + rDossier()
    : sous === 'cablage' ? rCablage() + `<div class="sec"><div class="une" style="--c-apprendre:var(--c-regler)">${ico('dl')}<span><b>Le dossier de montage</b><span class="g">Pièces, outils, étapes, câblage, réglages et liste de contrôle, à imprimer ou garder en PDF.</span></span><button class="btn pt_" data-va="regler/dossier">Ouvrir le dossier</button></div></div>`
    : rPannes()}`);
};
document.addEventListener('page', e => { if (e.detail.p === 'regler' && ['cli', 'radio', 'ondes'].includes(e.detail.s[0])) setTimeout(() => { const el = document.getElementById(e.detail.s[0]); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70 }); }, 60); });
const pasDeDrone = () => B_().chassis ? '' : `<div class="note a" style="margin-bottom:14px">${ico('info')}<span>Compose d’abord ton drone : Strate remplira chaque onglet avec les bonnes valeurs. En attendant, tu lis les explications générales.</span><button class="btn s pt_" data-va="composer/pieces">Composer</button></div>`;
function rBetaflight() {
  const R = reglagesPour(B_());
  return `${pasDeDrone()}<p class="g" style="margin-bottom:12px">Betaflight ${BF_VERSION}, dans l’ordre des onglets du Betaflight App (app.betaflight.com, ou l’application installée). Ouvre un onglet pour savoir à quoi il sert, quoi régler et quels pièges éviter.</p>${EXPERT() ? '' : '<p class="p g" style="margin:-6px 0 12px">Les onglets pour pilotes avancés (PID, Blackbox, LED, servos) apparaissent en mode Expert, en haut de l’écran.</p>'}
  ${BF_ONGLETS.filter(([k]) => EXPERT() || !['pid', 'ajust', 'servos', 'led', 'blackbox', 'cli'].includes(k) && (k !== 'gps' || B_().gps)).map(([k, n, role, faire, pieges]) => { const v = R[MAP_ONGLET[k]], tab = k === 'ports' ? (R.ports.length ? `<table class="t"><tr><th>Port</th><th>Fonction</th><th>Branché</th></tr>${R.ports.map(p => `<tr><td>${p[0]}</td><td>${esc(p[1])}</td><td>${esc(p[2])}</td></tr>`).join('')}</table><p class="p g">Les numéros d’UART dépendent des pastilles où tu soudes : garde le même ordre, ou adapte.</p>` : '') : k === 'pid' ? kvTable(R.pid) + '<h4>Rates</h4>' + kvTable(R.rates) : v ? kvTable(v) : '';
    return pli(n, `<p>${role}</p>${tab && B_().chassis ? `<h4>Tes valeurs</h4>${tab}` : ''}${faire.length ? `<h4>À régler</h4><ul>${faire.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${pieges.length ? `<h4>Pièges</h4><ul>${pieges.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`); }).join('')}
  <div class="sec"><h2>Liens utiles (avec internet)</h2><div class="liens">${lienExt('https://app.betaflight.com', 'Betaflight App', 'Dans Chrome ou Edge, sans installation')}${lienExt('https://betaflight.com/docs/wiki', 'Documentation Betaflight', 'Le wiki officiel')}${lienExt('https://betaflight.com/releases', 'Versions de Betaflight', 'Notes de version')}${lienExt('https://esc-configurator.com', 'ESC Configurator', 'BlueJay, BLHeli_S, AM32')}${lienExt('https://blackbox.betaflight.com', 'Blackbox Explorer', 'Lire tes enregistrements')}${lienExt('https://expresslrs.github.io/web-flasher/', 'ExpressLRS Web Flasher', 'Mettre à jour ta radio et ton récepteur')}</div></div>`;
}
function rCli() { const R = reglagesPour(B_());
  return `${pasDeDrone()}<p style="margin-bottom:12px">Les lignes à coller dans l’onglet CLI de Betaflight pour partir d’une base saine. Les ports et les modes se règlent dans leurs onglets (voir Betaflight).</p>
  <div class="note a" style="margin-bottom:12px">${ico('alerte')}<span>Avant de coller : tape <b>diff all</b>, copie le résultat et garde-le. C’est ta sauvegarde si quelque chose ne va pas.</span></div>
  <pre class="code" id="cli">${esc(R.cli)}</pre><div class="btns"><button class="btn" data-a="copie:#cli">Copier</button><button class="btn s" data-a="clidl">Enregistrer le fichier</button></div>
  <p class="p g" style="margin-top:12px">Si la CLI répond « Invalid name » sur une ligne, c’est que ta version de Betaflight l’appelle autrement : ignore-la et règle la valeur dans l’onglet correspondant.</p>`; }
ACT.clidl = () => telecharge(`strate-${(B_().nom || 'drone').replace(/[^\w]+/g, '-')}.txt`, reglagesPour(B_()).cli, 'text/plain');
function rPannes() { const q = sansAccent(V.qp || '');
  return `<div class="cherche">${ico('cherche')}<input type="search" placeholder="Décris le problème : s’arme pas, vidéo, chauffe…" value="${esc(V.qp || '')}" data-in="qp" aria-label="Chercher une panne"></div><div style="margin-top:12px">
  ${PANNES.filter(([t, c, l]) => !q || sansAccent(t + ' ' + c + ' ' + l.join(' ')).includes(q)).map(([t, c, l]) => pli(t, `<p class="g">${c}</p><ol class="pas_">${l.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`)).join('') || '<p class="g">Aucune panne ne correspond. Écris-nous dans Moi, Écrire à l’auteur.</p>'}</div>`; }
ACT.qp = (v, a) => { V.qp = a.value; const pos = a.selectionStart; redessine(); const n = $('[data-in="qp"]'); n?.focus(); n?.setSelectionRange(pos, pos); };
function rVideo() {
  const b = B_(), vi = P_(b, 'video'), lu = P_(b, 'lunettes'), sys = V.vsys || vi?.sys || 'dji-o4', C = COUPLAGE_VIDEO[sys];
  return `<p class="g">Choisis ton système : la procédure de couplage et les réglages s’affichent. Avec ton drone composé, c’est déjà choisi.</p>
  <div style="margin:12px 0">${seg('vsys', Object.entries(COUPLAGE_VIDEO).map(([k, c]) => [k, c.titre]), sys)}</div>
  <div class="plaque"><h3>${C.titre}${lu ? ' avec ' + esc(lu.marque + ' ' + lu.nom) : ''}</h3><p class="p g" style="margin:4px 0 10px">Lunettes compatibles : ${C.avec.map(i => esc(PIECE[i]?.nom || i)).join(', ')}.</p>
  ${lu && !C.avec.includes(lu.id) ? `<div class="note n" style="margin-bottom:10px">${ico('x')}<span>${esc(lu.nom)} ne reçoit pas ce système.</span></div>` : ''}
  <ol class="pas_">${C.etapes.map(x => `<li><span>${x}</span></li>`).join('')}</ol>${C.doc ? `<div class="liens" style="margin-top:14px">${lienExt(C.doc, 'Manuels officiels', 'Avec internet')}</div>` : ''}</div>
  ${sys === 'analog' || sys === 'hdzero' ? `<div class="sec"><h2>Canaux analogiques</h2><p class="g">En gras : autorisés en Europe sans licence (5 725 à 5 875 MHz, 25 mW). Les autres demandent une licence radioamateur.</p><div class="defile" style="margin-top:10px"><table class="t"><tr><th>Bande</th>${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `<th class="n">${i}</th>`).join('')}</tr>${Object.entries(BANDES).map(([k, l]) => `<tr><td><b>${k === 'R' ? 'R (Raceband)' : k === 'F' ? 'F (Fatshark)' : k}</b></td>${l.map(f => `<td class="n" style="${f >= 5725 && f <= 5875 ? 'font-weight:700' : 'color:var(--gris)'}">${f}</td>`).join('')}</tr>`).join('')}</table></div></div>` : ''}
  <div class="sec"><h2>Le bon réglage selon l’endroit</h2><ul style="padding-left:22px;display:grid;gap:6px"><li>Seul sur un terrain : puissance la plus basse qui donne une image propre.</li><li>À plusieurs : chacun son canal, espacés d’au moins 37 MHz (Raceband R1, R3, R5, R7 par exemple en course).</li><li>Antennes de même polarisation entre drone et lunettes (RHCP avec RHCP).</li><li>Une antenne patch sur les lunettes porte plus loin devant toi, mais moins sur les côtés.</li></ul></div>`;
}
function rRadio() {
  const b = B_(), rx = P_(b, 'rx'), ra = P_(b, 'radio'), p = V.rp || (ra?.proto.startsWith('djirc') ? 'djirc' : rx?.proto) || 'elrs24', C = COUPLAGE_RADIO[p] || COUPLAGE_RADIO.elrs24;
  return `<p class="g">Choisis le protocole de ta radio. ${ra ? 'Ta radio : ' + esc(ra.marque + ' ' + ra.nom) + '.' : ''}</p><div style="margin:12px 0">${seg('rp', Object.entries(COUPLAGE_RADIO).map(([k, c]) => [k, c.titre]), p)}</div>
  <div class="plaque"><h3>${C.titre}</h3><ol class="pas_" style="margin-top:10px">${C.etapes.map(x => `<li><span>${x}</span></li>`).join('')}</ol>${C.doc ? `<div class="liens" style="margin-top:14px">${lienExt(C.doc, 'Documentation officielle', 'Avec internet')}</div>` : ''}</div>
  <div class="sec"><h2>Préparer la radio (EdgeTX)</h2><ol class="pas_"><li><span>Crée un modèle par drone : Modèles, Nouveau, donne-lui le nom du drone.</span></li><li><span>Module interne : choisis le protocole (CRSF pour ExpressLRS) ; module externe désactivé si tu ne t’en sers pas.</span></li><li><span>Mixages : voies 1 à 4 sur les manches (AETR), puis un interrupteur par voie AUX (SA sur la voie 5 pour armer, etc.).</span></li><li><span>Pas de trim ni d’inversion : Betaflight s’en charge.</span></li><li><span>Fréquence des paquets (script ExpressLRS) : 250 Hz pour commencer, 500 Hz en freestyle et en course, 50 à 150 Hz en long range.</span></li><li><span>Vérifie dans l’onglet Récepteur de Betaflight : chaque manche et chaque interrupteur doit bouger la bonne barre.</span></li></ol></div>`;
}
ACT['seg:vsys'] = () => {}; ACT['seg:rp'] = () => {};
V.vsys = null;
const rOndes = () => `<p class="g" style="margin-bottom:12px">Comment l’image et les commandes voyagent entre toi et le drone, et ce que chaque système change en vol.</p>${TRANSMISSION.map(([t, x]) => pli(t, `<p>${x}</p>`)).join('')}
  <div class="sec"><h2>Quel couple vidéo et radio choisir ?</h2><div class="defile"><table class="t"><tr><th>Usage</th><th>Vidéo</th><th>Radio</th></tr><tr><td>Débuter pas cher</td><td>Analogique</td><td>ExpressLRS 2,4 GHz</td></tr><tr><td>Freestyle et belles images</td><td>DJI O4 ou Walksnail</td><td>ExpressLRS 2,4 GHz</td></tr><tr><td>Course</td><td>HDZero ou analogique</td><td>ExpressLRS 2,4 GHz à 500 Hz ou plus</td></tr><tr><td>Long range</td><td>DJI O3 ou O4 Pro</td><td>ExpressLRS 900 MHz ou Gemini</td></tr><tr><td>Tiny whoop dans la maison</td><td>Analogique ou Walksnail 1S</td><td>ExpressLRS 2,4 GHz intégré</td></tr></table></div></div>`;
