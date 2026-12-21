// Strate, par lopamplemousse. Tous droits réservés.
// Impression 3D : imprimantes, logiciels, matières et tutos. Caractéristiques indicatives, à vérifier chez le fabricant.
/* id|marque|nom|technologie|volume X×Y×Z mm|fermée|multicolore|trancheur conseillé|prix € */
const IMPRIMANTES = T_('id marque nom techno vol fermee multi slicer prix'.split(' '), `
a1mini|Bambu Lab|A1 mini|FDM|180x180x180|0|AMS lite (4 couleurs)|bambu|249
a1|Bambu Lab|A1|FDM|256x256x256|0|AMS lite (4 couleurs)|bambu|349
p1s|Bambu Lab|P1S|FDM|256x256x256|1|AMS (4 à 16 couleurs)|bambu|599
p2s|Bambu Lab|P2S|FDM|256x256x256|1|AMS 2 Pro|bambu|649
x1c|Bambu Lab|X1-Carbon|FDM|256x256x256|1|AMS (4 à 16 couleurs)|bambu|1199
factor4|UltiMaker|Factor 4|FDM|330x240x300|1|2 têtes, Material Station 6 bobines, filament 2,85 mm|cura|sur devis
s7|UltiMaker|S7|FDM|330x240x300|1|2 têtes (AA, BB, CC), filament 2,85 mm|cura|sur devis
h2s|Bambu Lab|H2S|FDM|340x320x340|1|AMS 2 Pro|bambu|1099
h2d|Bambu Lab|H2D (double buse)|FDM|325x320x325|1|AMS 2 Pro, deux buses|bambu|1899
mk4s|Prusa Research|MK4S|FDM|250x210x220|0|MMU3 (5 couleurs)|prusa|819
coreone|Prusa Research|Core One|FDM|250x220x270|1|MMU3 (5 couleurs)|prusa|1199
miniplus|Prusa Research|MINI+|FDM|180x180x180|0|non|prusa|459
xl|Prusa Research|XL (jusqu’à 5 têtes)|FDM|360x360x360|0|5 têtes indépendantes|prusa|2199
e3v3se|Creality|Ender-3 V3 SE|FDM|220x220x250|0|non|creality|179
e3v3ke|Creality|Ender-3 V3 KE|FDM|220x220x240|0|non|creality|259
e3v3|Creality|Ender-3 V3|FDM|220x220x250|0|non|creality|299
k1c|Creality|K1C|FDM|220x220x250|1|CFS (avec version Combo)|creality|449
k1max|Creality|K1 Max|FDM|300x300x300|1|non|creality|699
k2plus|Creality|K2 Plus Combo|FDM|350x350x350|1|CFS (16 couleurs)|creality|1299
hi|Creality|Hi Combo|FDM|260x260x300|0|CFS (4 couleurs)|creality|429
n4pro|Elegoo|Neptune 4 Pro|FDM|225x225x265|0|non|orca|269
n4max|Elegoo|Neptune 4 Max|FDM|420x420x480|0|non|orca|449
cc|Elegoo|Centauri Carbon|FDM|256x256x256|1|non|elegoo|299
kobra3|Anycubic|Kobra 3 Combo|FDM|250x250x260|0|ACE Pro (4 couleurs)|anycubic|399
kobras1|Anycubic|Kobra S1 Combo|FDM|250x250x250|1|ACE Pro (4 couleurs)|anycubic|549
kobra3max|Anycubic|Kobra 3 Max|FDM|420x420x500|0|non|anycubic|499
q1pro|QIDI|Q1 Pro|FDM|245x245x240|1|non|qidi|469
plus4|QIDI|Plus4|FDM|305x305x280|1|non|qidi|799
xmax3|QIDI|X-Max 3|FDM|325x325x315|1|non|qidi|899
sv06|Sovol|SV06 Plus ACE|FDM|300x300x340|0|non|orca|349
sv08|Sovol|SV08|FDM|350x350x345|0|non|orca|579
ad5m|Flashforge|Adventurer 5M|FDM|220x220x220|0|non|flashforge|299
ad5mpro|Flashforge|Adventurer 5M Pro|FDM|220x220x220|1|non|flashforge|399
ad5x|Flashforge|AD5X|FDM|220x220x220|0|IFS (4 couleurs)|flashforge|399
voron24|Voron (kit)|2.4 R2|FDM|350x350x340|1|selon montage|orca|1200
trident|Voron (kit)|Trident|FDM|300x300x250|1|selon montage|orca|950
v0|Voron (kit)|0.2|FDM|120x120x120|1|non|orca|450
u1|Snapmaker|U1 (changeur d’outils)|FDM|270x270x270|0|4 têtes|orca|999
s5|UltiMaker|S5|FDM|330x240x300|1|2 buses|cura|5500
raise|Raise3D|Pro3|FDM|300x300x300|1|2 buses|ideamaker|4500
sat4u|Elegoo|Saturn 4 Ultra 16K|Résine|211x118x220|1|non|chitubox|549
mars5u|Elegoo|Mars 5 Ultra|Résine|153x77x165|1|non|chitubox|299
m7pro|Anycubic|Photon Mono M7 Pro|Résine|223x126x230|1|non|photon|429
m7max|Anycubic|Photon Mono M7 Max|Résine|298x164x300|1|non|photon|699
form4|Formlabs|Form 4|Résine|200x125x210|1|non|preform|4500
halot|Creality|Halot-Mage S 14K|Résine|228x128x230|1|non|chitubox|399
`);
/* logiciels : dessin (cao) et trancheurs */
const LOGICIELS = {
  tinkercad: { n: 'Tinkercad', type: 'cao', niv: 'Débutant', ou: 'Navigateur, gratuit', url: 'https://www.tinkercad.com', pour: 'Assembler des formes simples comme des briques : idéal pour débuter et pour des supports simples.' },
  fusion: { n: 'Autodesk Fusion', type: 'cao', niv: 'Intermédiaire à pro', ou: 'Windows et Mac, gratuit pour un usage personnel', url: 'https://www.autodesk.com/products/fusion-360/personal', pour: 'La référence des pièces mécaniques précises : esquisses cotées, historique, assemblages.' },
  onshape: { n: 'Onshape', type: 'cao', niv: 'Intermédiaire à pro', ou: 'Navigateur et tablettes, gratuit si les fichiers sont publics', url: 'https://www.onshape.com', pour: 'Comme Fusion mais dans le navigateur, même sur Linux et tablette.' },
  freecad: { n: 'FreeCAD', type: 'cao', niv: 'Intermédiaire', ou: 'Windows, Mac et Linux, libre et gratuit', url: 'https://www.freecad.org', pour: 'La CAO libre et complète, sans compte et sans abonnement.' },
  shapr3d: { n: 'Shapr3D', type: 'cao', niv: 'Débutant à pro', ou: 'iPad, Mac et Windows', url: 'https://www.shapr3d.com', pour: 'Dessiner au stylet sur iPad, très intuitif.' },
  blender: { n: 'Blender', type: 'cao', niv: 'Intermédiaire', ou: 'Windows, Mac et Linux, libre et gratuit', url: 'https://www.blender.org', pour: 'Formes organiques, figurines, sculpture : moins adapté aux cotes précises.' },
  openscad: { n: 'OpenSCAD', type: 'cao', niv: 'Intermédiaire', ou: 'Windows, Mac et Linux, libre', url: 'https://openscad.org', pour: 'On écrit la forme en code : parfait pour des pièces paramétriques.' },
  nomad: { n: 'Nomad Sculpt', type: 'cao', niv: 'Débutant à intermédiaire', ou: 'iPad, iPhone et Android', url: 'https://nomadsculpt.com', pour: 'Sculpter du bout du doigt : personnages et animaux.' },
  bambu: { n: 'Bambu Studio', type: 'slicer', niv: 'Débutant', ou: 'Windows, Mac et Linux, gratuit', url: 'https://bambulab.com/fr/download/studio', pour: 'Le trancheur des Bambu Lab : profils prêts, multicolore, envoi direct.' },
  orca: { n: 'OrcaSlicer', type: 'slicer', niv: 'Débutant à expert', ou: 'Windows, Mac et Linux, libre', url: 'https://github.com/SoftFever/OrcaSlicer', pour: 'Le trancheur libre qui gère presque toutes les imprimantes, avec des calibrations intégrées.' },
  prusa: { n: 'PrusaSlicer', type: 'slicer', niv: 'Débutant à expert', ou: 'Windows, Mac et Linux, libre', url: 'https://www.prusa3d.com/page/prusaslicer_424/', pour: 'Précis et fiable, profils pour Prusa et de nombreuses autres marques.' },
  cura: { n: 'UltiMaker Cura', type: 'slicer', niv: 'Débutant à expert', ou: 'Windows, Mac et Linux, libre', url: 'https://ultimaker.com/software/ultimaker-cura/', pour: 'Très répandu, des centaines de réglages et de profils.' },
  creality: { n: 'Creality Print', type: 'slicer', niv: 'Débutant', ou: 'Windows, Mac et Linux, gratuit', url: 'https://www.creality.com/pages/download-software', pour: 'Le trancheur des Creality récentes, avec envoi par Wi-Fi.' },
  elegoo: { n: 'ElegooSlicer', type: 'slicer', niv: 'Débutant', ou: 'Windows et Mac, gratuit', url: 'https://www.elegoo.com', pour: 'Trancheur des imprimantes Elegoo FDM récentes, basé sur OrcaSlicer.' },
  anycubic: { n: 'Anycubic Slicer Next', type: 'slicer', niv: 'Débutant', ou: 'Windows et Mac, gratuit', url: 'https://www.anycubic.com', pour: 'Pour les Kobra récentes et le multicolore ACE.' },
  qidi: { n: 'QIDI Studio', type: 'slicer', niv: 'Débutant', ou: 'Windows et Mac, gratuit', url: 'https://qidi3d.com', pour: 'Le trancheur des QIDI.' },
  flashforge: { n: 'Orca-Flashforge', type: 'slicer', niv: 'Débutant', ou: 'Windows et Mac, gratuit', url: 'https://www.flashforge.com', pour: 'Version d’OrcaSlicer pour les Flashforge.' },
  chitubox: { n: 'Chitubox', type: 'slicer', niv: 'Débutant', ou: 'Windows, Mac et Linux, version de base gratuite', url: 'https://www.chitubox.com', pour: 'Le trancheur résine le plus répandu.' },
  lychee: { n: 'Lychee Slicer', type: 'slicer', niv: 'Débutant à expert', ou: 'Windows, Mac et Linux, version gratuite', url: 'https://mango3d.io', pour: 'Résine : supports intelligents, très bon pour les figurines.' },
  photon: { n: 'Anycubic Photon Workshop', type: 'slicer', niv: 'Débutant', ou: 'Windows et Mac, gratuit', url: 'https://www.anycubic.com', pour: 'Le trancheur des imprimantes résine Anycubic.' },
  preform: { n: 'PreForm', type: 'slicer', niv: 'Débutant', ou: 'Windows et Mac, gratuit', url: 'https://formlabs.com/software/preform/', pour: 'Le logiciel des Formlabs, tout automatique.' },
  ideamaker: { n: 'ideaMaker', type: 'slicer', niv: 'Intermédiaire', ou: 'Windows, Mac et Linux, gratuit', url: 'https://www.raise3d.com/ideamaker/', pour: 'Le trancheur des Raise3D.' },
};
const CAO_CONSEIL = { FDM: ['tinkercad', 'fusion', 'onshape', 'freecad', 'shapr3d', 'openscad'], 'Résine': ['blender', 'nomad', 'fusion', 'shapr3d', 'onshape'] };
/* matières : densité g/cm³, prix €/kg, buse °C, plateau °C, caisson, traction MPa, tenue en chaleur °C, souplesse */
const MATIERES = T_('id nom dens prix buse plateau caisson trac chaleur souple usage'.split(' '), `
pla|PLA|1.24|20|200-220|55-60|0|50|55|0|Facile, précis, rigide. Pièces d’intérieur, prototypes, boîtes. Ramollit au soleil.
plap|PLA+ / PLA Pro|1.24|22|205-225|55-65|0|52|57|0|Un peu plus solide et moins cassant que le PLA.
placf|PLA-CF (fibre de carbone)|1.3|32|210-230|55-65|0|45|58|0|Mat et rigide, joli aspect carbone. Buse en acier trempé.
petg|PETG|1.27|22|230-250|70-85|0|50|70|0|Solide, tient mieux la chaleur, résiste à l’eau. Bon choix d’extérieur.
petgcf|PETG-CF|1.3|35|240-260|70-85|0|55|75|0|Rigide et stable. Buse en acier trempé.
abs|ABS|1.04|22|240-260|95-110|1|40|95|0|Tient la chaleur, se ponce, se colle. Caisson fermé indispensable, odeurs.
asa|ASA|1.07|27|240-260|95-110|1|45|95|0|Comme l’ABS mais résiste aux UV : parfait dehors.
tpu95|TPU 95A (souple)|1.21|30|220-240|40-60|0|30|80|1|Souple et quasi incassable : LE matériau des supports de drone, bumpers et protections.
tpu85|TPU 85A (très souple)|1.2|35|210-230|40-60|0|25|75|1|Encore plus souple : patins, amortisseurs.
pa|Nylon (PA)|1.14|45|250-280|80-100|1|60|120|0|Très résistant à l’usure et aux chocs. Sèche-le avant d’imprimer.
pacf|PA-CF (nylon carbone)|1.2|70|260-300|80-100|1|90|150|0|Pièces techniques rigides et légères, proche du métal léger. Buse acier.
pc|Polycarbonate (PC)|1.2|40|260-300|100-120|1|65|130|0|Très solide et résistant à la chaleur. Imprimante fermée et chaude.
petcf|PET CF (UltiMaker)|1.3|110|265-270|80|1|60|76|0|Très rigide, faible retrait, recuit jusqu’à 180 °C. Tête CC ou HT.
nylcfs|Nylon CF Slide (UltiMaker)|1.17|140|280-300|70|1|60|135|0|Glisse et s’use peu : remplace le POM. Tête CC ou HT, à sécher souvent.
ppscf|PPS CF (UltiMaker)|1.35|300|320|80|1|70|230|0|Haute température, ignifuge, résiste aux carburants. Tête HT, Factor 4.
breakaway|Breakaway (support détachable)|1.22|90|220-225|60|0|0|50|0|Support qui se retire à la main, sans bain. Pas avec le PC ni le PPS CF.
pva|PVA (support soluble)|1.23|60|190-210|50-60|0|0|50|0|Se dissout dans l’eau : supports de formes impossibles.
resstd|Résine standard|1.12|35|–|–|1|45|50|0|Détails très fins (figurines), cassante.
restough|Résine résistante (ABS-like)|1.12|45|–|–|1|50|60|0|Moins cassante, pièces fonctionnelles fines.
resflex|Résine flexible|1.1|60|–|–|1|8|45|1|Souple, joints et pièces qui se plient.
`);
/* bibliothèque de manips : chaque geste, dans chaque logiciel, en quelques étapes */
const MANIPS = [
  ['esquisse', 'Dessiner une esquisse cotée', 'esquisse', { fusion: ['Créer, Créer une esquisse, choisis un plan (XY pour le sol).', 'Dessine un rectangle ou un cercle : clique le point de départ, puis le point d’arrivée.', 'Tape les dimensions au clavier, Tab pour passer à la suivante.', 'Les lignes deviennent noires : l’esquisse est entièrement contrainte.', 'Terminer l’esquisse.'], onshape: ['Esquisse, choisis le plan Dessus.', 'Outil Rectangle ou Cercle, dessine la forme.', 'Outil Cote (D) : clique une ligne, tape la valeur.', 'Coche la marque verte pour valider.'], freecad: ['Atelier Part Design, Créer un corps, puis Créer une esquisse sur le plan XY.', 'Dessine avec les outils de géométrie.', 'Ajoute des contraintes de distance (icônes rouges) jusqu’à « Entièrement contrainte ».', 'Fermer pour sortir.'], shapr3d: ['Touche le plan du sol pour y dessiner.', 'Trace au stylet une ligne, un rectangle ou un cercle.', 'Touche une cote pour la taper au clavier.'], tinkercad: ['Pas d’esquisse : prends directement une forme de base à droite.'], openscad: ['Une esquisse = une forme 2D : square([20, 10]); circle(d = 8);'], blender: ['Ajouter, Maillage, Plan ou Cercle, puis Tab pour passer en mode édition.'] }],
  ['extrusion', 'Extruder (donner de l’épaisseur)', 'extrusion', { fusion: ['Sélectionne l’esquisse ou une face fermée.', 'Raccourci E (Extruder).', 'Tape la hauteur. Opération : Nouveau corps, Joindre ou Couper.', 'OK.'], onshape: ['Extrusion, sélectionne la région de l’esquisse.', 'Profondeur, puis Nouveau, Ajouter ou Retirer.', 'Valide.'], freecad: ['Sélectionne l’esquisse, puis Protrusion.', 'Longueur, puis OK.'], tinkercad: ['Pose une forme, tire la poignée blanche du haut pour la hauteur, ou tape la valeur.'], shapr3d: ['Touche l’intérieur de l’esquisse, puis tire la flèche.'], openscad: ['linear_extrude(height = 5) square([20, 10]);'], blender: ['Mode édition, sélectionne la face, touche E, puis tape la valeur en mètres ou en millimètres selon tes unités.'] }],
  ['trou', 'Percer un trou', 'trou', { fusion: ['Créer, Perçage (H).', 'Clique la face, puis place le centre avec des cotes.', 'Diamètre et profondeur (ou « Tout »). OK.'], onshape: ['Perçage (Hole), choisis un point d’esquisse.', 'Simple, lamé ou fraisé, diamètre, profondeur.'], freecad: ['Esquisse un cercle sur la face, puis Cavité (Pocket), « À travers tout ».'], tinkercad: ['Prends un cylindre, mets-le en « Perçage » (hachuré).', 'Place-le, sélectionne les deux formes, Grouper.'], shapr3d: ['Dessine un cercle sur la face, pousse-le vers l’intérieur.'], openscad: ['difference() { cube([20, 20, 5]); translate([10, 10, -1]) cylinder(d = 3.2, h = 10, $fn = 48); }'], blender: ['Ajoute un cylindre, place-le, puis modificateur Booléen « Différence » sur la pièce.'] }],
  ['conge', 'Arrondir une arête (congé)', 'conge', { fusion: ['Modifier, Congé (F).', 'Clique les arêtes.', 'Rayon, OK.'], onshape: ['Congé, sélectionne les arêtes, rayon.'], freecad: ['Sélectionne l’arête, Congé, rayon.'], tinkercad: ['Choisis la « Boîte arrondie » dans les formes de base, règle le rayon.'], shapr3d: ['Touche l’arête, tire la flèche ronde.'], openscad: ['minkowski() { cube([18, 18, 4]); cylinder(r = 1, h = 1); }'], blender: ['Modificateur Biseau (Bevel), segments 3 à 6.'] }],
  ['chanfrein', 'Chanfreiner une arête', 'chanfrein', { fusion: ['Modifier, Chanfrein.', 'Arêtes, distance, OK.'], onshape: ['Chanfrein, arêtes, distance.'], freecad: ['Chanfrein, arête, taille.'], tinkercad: ['Pas d’outil direct : soustrais une forme en coin (« Toit ») tournée à 45°.'], shapr3d: ['Touche l’arête, choisis Chanfrein.'], openscad: ['hull() de deux cubes décalés pour simuler un chanfrein.'], blender: ['Biseau avec 1 segment.'] }],
  ['revolution', 'Faire une forme de révolution (vase, bouton)', 'revolution', { fusion: ['Esquisse le demi-profil et un axe.', 'Créer, Révolution, choisis profil et axe, 360°.'], onshape: ['Révolution, profil, axe, angle.'], freecad: ['Esquisse le profil, Révolution autour de l’axe vertical.'], tinkercad: ['Formes de base, « Révolution » (Revolver) : dessine le profil.'], shapr3d: ['Touche le profil, choisis Révolution et l’axe.'], openscad: ['rotate_extrude($fn = 96) polygon([[0,0],[20,0],[15,40],[0,40]]);'], blender: ['Modificateur Vis (Screw) sur un profil, angle 360°.'] }],
  ['reseau', 'Répéter une forme (réseau)', 'reseau', { fusion: ['Créer, Réseau, Réseau circulaire ou rectangulaire.', 'Objets, axe ou directions, nombre.'], onshape: ['Motif linéaire ou circulaire, pièces ou fonctions, nombre.'], freecad: ['Réseau polaire ou linéaire sur la fonction.'], tinkercad: ['Copie (Ctrl+D) puis déplace : Tinkercad répète le même déplacement à chaque Ctrl+D.'], shapr3d: ['Sélectionne, Réseau, nombre et pas.'], openscad: ['for (i = [0:5]) rotate(i * 60) translate([20, 0]) circle(3);'], blender: ['Modificateur Réseau (Array).'] }],
  ['symetrie', 'Symétrie (miroir)', 'symetrie', { fusion: ['Créer, Symétrie, objets et plan.'], onshape: ['Symétrie (Mirror), plan.'], freecad: ['Symétrie, plan.'], tinkercad: ['Outil Miroir (M), clique la flèche de l’axe.'], shapr3d: ['Miroir, plan.'], openscad: ['mirror([1, 0, 0]) piece();'], blender: ['Modificateur Miroir.'] }],
  ['coque', 'Évider une pièce (coque)', 'coque', { fusion: ['Modifier, Coque, clique la face à ouvrir, épaisseur.'], onshape: ['Coque, face, épaisseur.'], freecad: ['Épaisseur (Thickness), face, valeur.'], tinkercad: ['Copie la forme, réduis-la de 2 × l’épaisseur, mets-la en perçage, groupe.'], shapr3d: ['Coque, face, épaisseur.'], openscad: ['difference() { cube([40,40,20]); translate([2,2,2]) cube([36,36,20]); }'], blender: ['Modificateur Solidifier.'] }],
  ['texte', 'Écrire un texte en relief', 'texte', { fusion: ['Esquisse, Texte, choisis la police et la taille.', 'Extrude le texte de 0,6 à 1 mm.'], onshape: ['Esquisse, outil Texte, puis Extrusion.'], freecad: ['Atelier Draft, Forme de texte, puis Extrusion.'], tinkercad: ['Formes de base, Texte, tape ton texte.'], shapr3d: ['Esquisse, Texte, puis pousse.'], openscad: ['linear_extrude(1) text("Strate", size = 8);'], blender: ['Ajouter, Texte, puis Convertir en maillage et Solidifier.'] }],
  ['assemblage', 'Assembler deux pièces (jeu)', 'jeu', { fusion: ['Laisse 0,2 mm de jeu par côté entre pièces qui s’emboîtent.', 'Teste avec l’outil Calibration, puis ajuste.'], onshape: ['Même règle : 0,2 mm par côté, 0,3 mm pour du PETG.'], freecad: ['Même règle de jeu.'], tinkercad: ['Agrandis le trou de 0,4 mm au total par rapport à la pièce qui entre.'], shapr3d: ['Même règle de jeu.'], openscad: ['Ajoute une variable jeu = 0.2; et utilise-la partout.'], blender: ['Même règle de jeu.'] }],
  ['export', 'Exporter en STL ou 3MF', 'export', { fusion: ['Clic droit sur le corps, Enregistrer en tant que maillage.', 'Format 3MF (conseillé) ou STL, unité millimètre.'], onshape: ['Clic droit sur la pièce, Exporter, format STL ou 3MF, unité millimètre.'], freecad: ['Sélectionne le corps, Fichier, Exporter, STL ou 3MF.'], tinkercad: ['Exporter, .STL ou .OBJ.'], shapr3d: ['Exporter, STL ou 3MF.'], openscad: ['F6 pour calculer, puis Fichier, Exporter, STL ou 3MF.'], blender: ['Fichier, Exporter, STL. Vérifie l’échelle (unités en millimètres).'] }],
  ['import', 'Ouvrir un modèle dans le trancheur', 'plateau', { bambu: ['Glisse le fichier sur la fenêtre, ou Fichier, Importer.', 'Choisis l’imprimante, la buse et le filament en haut à gauche.'], orca: ['Glisse le fichier, choisis imprimante, filament et profil.'], prusa: ['Glisse le fichier, choisis imprimante, filament et qualité à droite.'], cura: ['Ouvrir, choisis l’imprimante et le profil.'], creality: ['Ajouter, ou glisse le fichier.'], chitubox: ['Ouvrir, puis place la pièce sur le plateau.'], lychee: ['Glisse le fichier, choisis ton imprimante résine.'] }],
  ['orienter', 'Bien orienter la pièce', 'orienter', { bambu: ['Outil Poser sur la face (F), clique la plus grande face plate.', 'Les couches doivent travailler en compression, pas en arrachement.'], orca: ['Poser sur la face, ou Orientation automatique.'], prusa: ['Poser sur la face (F).'], cura: ['Rotation, « Poser à plat ».'], creality: ['Poser sur la face.'], chitubox: ['Incline de 30 à 45° pour la résine.'], lychee: ['Orientation automatique, puis ajuste.'] }],
  ['supports', 'Ajouter des supports', 'supports', { bambu: ['Onglet Support, active, type Arbre (auto).', 'Seuil d’angle : 30 à 45°.', 'Peindre les supports pour n’en mettre que là où il faut.'], orca: ['Support, Activer, type Arbre.', 'Peinture des supports si besoin.'], prusa: ['Supports : « Partout » ou « Seulement sur le plateau », style Organique.'], cura: ['Générer les supports, Structure : Arborescente.'], creality: ['Support, Arbre.'], chitubox: ['Supports, Auto, puis ajoute à la main sur les points bas.'], lychee: ['Supports, Auto, densité moyenne.'] }],
  ['remplissage', 'Régler le remplissage et les parois', 'remplissage', { bambu: ['Onglet Solidité : parois 3 à 4, remplissage 15 % pour la déco, 40 % pour les pièces mécaniques.', 'Motif Gyroïde pour le TPU et les pièces souples.'], orca: ['Solidité : boucles de paroi, densité, motif.'], prusa: ['Remplissage : densité et motif. Périmètres : 3 ou 4.'], cura: ['Remplissage : densité, motif. Parois : nombre de lignes.'], creality: ['Remplissage et parois dans Solidité.'] }],
  ['couches', 'Choisir la hauteur de couche', 'couches', { bambu: ['0,20 mm : standard. 0,12 : fin. 0,28 : rapide.', 'Hauteur variable pour les formes arrondies.'], orca: ['Hauteur de couche dans Qualité, ou hauteur adaptative.'], prusa: ['Profil de qualité à droite, ou hauteur de couche variable (clic droit).'], cura: ['Profil : 0,1 à 0,28 mm.'], chitubox: ['Résine : 0,05 mm par défaut, 0,03 pour les détails.'] }],
  ['adherence', 'Faire tenir la pièce au plateau', 'brim', { bambu: ['Plateau propre (eau et savon, pas de doigts gras).', 'Bordure (brim) automatique pour les pièces hautes ou en ABS.'], orca: ['Autres, type de bordure : Auto ou Bord extérieur.'], prusa: ['Bordure, 3 à 5 mm.'], cura: ['Adhérence au plateau : Bordure.'], creality: ['Bordure dans Autres.'] }],
  ['couleur', 'Imprimer en plusieurs couleurs', 'couleur', { bambu: ['Ajoute les filaments de l’AMS en haut à gauche.', 'Outil Peinture couleur (N), peins les faces.', 'Ou coupe en hauteur : couleur différente à une couche donnée.'], orca: ['Peinture couleur, ou changement de filament à une hauteur.'], prusa: ['Peinture multi-matériaux (avec MMU), ou pause à une couche.'], cura: ['Plug-in « Pause at height » pour changer de filament à la main.'], creality: ['Peinture couleur avec le CFS.'] }],
  ['calibrer', 'Calibrer un nouveau filament', 'calibrer', { bambu: ['Calibration, Débit dynamique, puis Calibration du débit.', 'Lance l’impression de test, choisis la meilleure zone, entre la valeur.'], orca: ['Menu Calibration : Température, Débit, Pressure Advance, Rétraction, Vitesse max.', 'Une pièce de test par réglage, tu choisis la meilleure.'], prusa: ['Assistant de configuration, et tours de température (dans la bibliothèque Strate).'], cura: ['Imprime un cube de calibration et mesure au pied à coulisse.'] }],
  ['envoyer', 'Lancer l’impression ou copier sur la clé USB', 'export', { bambu: ['Trancher la plaque, puis Imprimer (Wi-Fi) ou Exporter le fichier G-code sur la carte microSD.'], orca: ['Trancher, puis Imprimer, ou Exporter le G-code.'], prusa: ['Découper maintenant, puis Exporter le G-code sur la clé USB.'], cura: ['Découper, puis Enregistrer sur le disque amovible.'], creality: ['Trancher, puis Imprimer ou Exporter.'], chitubox: ['Découper, puis Enregistrer le fichier sur la clé USB.'], lychee: ['Exporter le fichier pour ta machine.'] }],
];
