// Strate, par lopamplemousse. Tous droits réservés.
// Tes photos de pièces : rangées sur cet appareil (IndexedDB), jamais envoyées.
const MANUELS = { djio4: 'https://www.dji.com/o4-air-unit/downloads', djio4pro: 'https://www.dji.com/o4-air-unit/downloads', djio3: 'https://www.dji.com/downloads/products/o3-air-unit', rp1: 'https://cdn.shopify.com/s/files/1/0609/8324/7079/files/RP1_User_Manual.pdf' };
const PH = { db: null, url: {}, ids: new Set(),
  ouvre() { return this.db ||= new Promise((ok, ko) => { const r = indexedDB.open('strate-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); },
  async tx(m, f) { const db = await this.ouvre(); return new Promise((ok, ko) => { const t = db.transaction('p', m), s = t.objectStore('p'), r = f(s); t.oncomplete = () => ok(r?.result); t.onerror = () => ko(t.error); }); },
  async charge() { try { const k = await this.tx('readonly', s => s.getAllKeys()); (k || []).forEach(i => this.ids.add(i)); } catch {} },
  async lit(id) { if (this.url[id]) return this.url[id]; const b = await this.tx('readonly', s => s.get(id)); return b ? this.url[id] = URL.createObjectURL(b) : null; },
  async met(id, f) { const b = await reduit(f); await this.tx('readwrite', s => s.put(b, id)); this.ids.add(id); delete this.url[id]; },
  async ote(id) { await this.tx('readwrite', s => s.delete(id)); this.ids.delete(id); delete this.url[id]; },
};
/* une photo de téléphone pèse lourd : on la réduit à 1200 px avant de la ranger */
async function reduit(f) { const im = await createImageBitmap(f), k = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .86)); }
const photoPerso = id => `<div class="photop" data-ph="${id}">${PH.ids.has(id) ? '<img alt="Ta photo de cette pièce">' : ''}<div class="r wrap" style="gap:8px"><label class="btn s pt_" style="margin:0;color:var(--ink)">${PH.ids.has(id) ? 'Changer ma photo' : 'Ajouter ma photo de cette pièce'}<input type="file" accept="image/*" hidden data-phin="${id}"></label>${PH.ids.has(id) ? `<button class="btn t x pt_" data-a="phote:${id}">Retirer</button>` : ''}<span class="p g">Elle reste sur cet appareil.</span></div></div>`;
async function montrePhotos() { for (const d of $$('[data-ph]')) { const img = d.querySelector('img'); if (img && !img.src) { const u = await PH.lit(d.dataset.ph); if (u) img.src = u; } } for (const v of $$('[data-vph]')) { const u = await PH.lit(v.dataset.vph); if (u) v.innerHTML = `<img alt="" src="${u}">`; } }
document.addEventListener('change', async e => { const id = e.target.dataset?.phin; if (!id || !e.target.files[0]) return; try { await PH.met(id, e.target.files[0]); toast('Photo enregistrée sur cet appareil'); redessine(); } catch { toast('Photo impossible à enregistrer ici'); } });
ACT.phote = async id => { await PH.ote(id); redessine(); };
document.addEventListener('page', () => setTimeout(montrePhotos, 30));
PH.charge();
/* ---------- illustrations IA (service tiers, avec internet) : décrites d'après les vraies caractéristiques, sans marque ni logo ---------- */
const IA_DEF = 'https://image.pollinations.ai/prompt/{p}?width=1024&height=640&nologo=true&model=flux&seed={s}';
const iaUrl = () => LS.get('st:iaurl', IA_DEF);
const NOM_COUL = { '#b51c25': 'deep red', '#2459cc': 'royal blue', '#2d3036': 'gunmetal grey', '#6a27b0': 'purple', '#d06b10': 'orange', '#18925c': 'green', '#b52040': 'crimson', '#d9a400': 'gold yellow', '#a9aeb6': 'silver', '#b82828': 'red', '#1795aa': 'teal' };
function promptIA(p) { const fond = 'isolated on a seamless light grey studio background, soft diffused lighting, gentle shadow, photorealistic product photography, ultra detailed, 85mm lens, no text, no logo, no brand marks';
  switch (p.cat) {
    case 'chassis': return `top three-quarter view of a bare ${nb(p.hel, 1)} inch FPV drone frame kit, ${p.style === 'duct' ? 'with black plastic propeller ducts, ' : ''}glossy twill carbon fiber plates with chamfered edges, ${p.emp} mm wheelbase, aluminium standoffs, small screws, ${fond}`;
    case 'moteur': { const s = stator(p.stator); return `a single brushless FPV drone motor, ${s.d} mm stator, ${NOM_COUL[COUL_CLOCHE[p.marque]] || 'anodized'} anodized aluminium bell with cutouts showing copper windings, black base, ${p.axe === 'm5' ? 'M5 threaded shaft' : 'thin steel shaft'}, three short black wires, ${fond}`; }
    case 'helice': return `a set of four ${p.pales}-blade FPV drone propellers, ${nb(p.d, 1)} inch, translucent colored polycarbonate, ${fond}`;
    case 'elec': return p.type === 'esc' ? `a 4-in-1 ESC circuit board for FPV drone, ${p.mont} mm mounting holes, black PCB, eight MOSFETs, gold solder pads, ${fond}` : `an FPV drone ${p.type === 'aio' ? 'all-in-one flight controller with integrated ESC' : 'flight controller stack, two black circuit boards stacked'}, ${p.mont} by ${p.mont} mm, rubber grommets, gold pads, small connectors, ${fond}`;
    case 'video': return p.sys === 'analog' ? `a small analog 5.8 GHz video transmitter board for FPV drone with silver RF shield and an antenna pigtail, ${fond}` : `a compact digital HD video transmitter module for FPV drone with aluminium heatsink fins, a tiny ${p.camT} mm camera on a flat cable and two dipole antennas, ${fond}`;
    case 'camera': return `a ${p.taille} mm FPV drone camera with a black body and glass lens, ${fond}`;
    case 'batterie': return `a ${p.chimie === 'liion' ? 'lithium-ion cylindrical cell pack' : 'LiPo battery pack'} for FPV drone, ${p.s}S ${p.mah} mAh, colored shrink wrap, short silicone leads with a yellow ${CONN[p.conn] || 'XT60'} connector and a white balance plug, ${fond}`;
    case 'rx': return `a tiny radio receiver board for FPV drone with ${p.ant} antenna, ${fond}`;
    case 'radio': return `a handheld RC radio transmitter for FPV drones, ${p.forme === 'compacte' ? 'compact gamepad style' : 'full size with gimbals and switches'}, ${fond}`;
    case 'lunettes': return `FPV goggles headset for drone pilots, ${p.ecran}, ${fond}`;
    case 'antenne': return `${p.pol === 'lin' ? 'a slim dipole' : 'a mushroom shaped circularly polarized'} 5.8 GHz FPV antenna, ${fond}`;
    case 'gps': return `a small square GPS module with ceramic patch antenna for FPV drone, ${fond}`;
    default: return `${p.nom} accessory for FPV drone, ${fond}`; } }
async function genereIA(p) { const seed = [...p.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99999, 7), u = iaUrl().replace('{p}', encodeURIComponent(promptIA(p))).replace('{s}', seed);
  const r = await fetch(u); if (!r.ok) throw Error('Le générateur a répondu ' + r.status); const b = await r.blob(); if (!b.type.startsWith('image')) throw Error('Pas d’image reçue'); await PH.tx('readwrite', s => s.put(b, 'ia:' + p.id)); PH.ids.add('ia:' + p.id); delete PH.url['ia:' + p.id]; }
const illusIA = p => PH.ids.has('ia:' + p.id) ? `<figure class="iafig" data-ph="ia:${p.id}"><img alt="Illustration IA de ${esc(p.nom)}"><figcaption>Illustration IA, d’après les caractéristiques : ce n’est pas une photo du produit. <button class="btn t pt_" data-a="iasuppr:${p.id}">Retirer</button></figcaption></figure>` : `<button class="btn s pt_" data-a="iagen:${p.id}" ${navigator.onLine ? '' : 'disabled'}>Générer une illustration IA${navigator.onLine ? '' : ' (il faut internet)'}</button>`;
ACT.iagen = async id => { const p = PIECE[id]; toast('Création de l’illustration, environ 10 à 30 secondes…'); try { await genereIA(p); toast('Illustration gardée sur cet appareil'); } catch (x) { toast('Illustration impossible : ' + x.message); } redessine(); montrePhotos(); };
ACT.iasuppr = async id => { await PH.ote('ia:' + id); redessine(); };
