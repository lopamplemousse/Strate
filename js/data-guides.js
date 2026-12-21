// Strate, par lopamplemousse. Tous droits réservés.
// Données des fiches : pièces des cours, gamme de filaments, consignes de sécurité.
const GUIDES = [];
const GUIDES_TXT = {};
/* les fichiers des cours : les pièces des guides, prêtes à ouvrir, imprimer ou reprendre dans FreeCAD */
const FICHIERS = [
  ['plaque', 'Plaque percée', 'Le tutoriel 1 de FreeCAD : rectangle, protrusion, quatre trous, congés et chanfreins.', 'stl 3mf fc', 'freecad', 14],
  ['boite', 'Boîte', 'Tutoriel 2 : une boîte évidée avec ses congés. Le fichier FreeCAD contient aussi le couvercle.', 'stl fc', 'freecad', 21],
  ['couvercle', 'Couvercle à lèvre', 'Le couvercle de la boîte, avec la lèvre qui s’emboîte.', 'stl', 'freecad', 22],
  ['bouton', 'Bouton cannelé', 'Tutoriel 3 : un profil tourné en révolution, puis des cannelures en répétition polaire.', 'stl fc', 'freecad', 25],
  ['bride', 'Bride percée', 'Tutoriel 4 : un disque et ses perçages normalisés, répétés autour du centre.', 'stl fc', 'freecad', 27],
  ['bride_plan', 'Bride avec plan coté', 'La même bride, prête pour la mise en plan TechDraw.', 'stl fc', 'freecad', 37],
  ['vase', 'Vase par lissage', 'Tutoriel 5 : trois esquisses reliées par un lissage, puis évidées.', 'stl fc', 'freecad', 29],
  ['vase_plein', 'Vase plein', 'Le vase sans intérieur, pour le mode vase de Cura : une seule paroi en spirale.', 'stl', 'cura', 30],
  ['tube', 'Tube coudé', 'Un profil rond qui suit un chemin : le balayage.', 'stl fc', 'freecad', 30],
  ['ressort', 'Ressort', 'Une section qui tourne le long d’une hélice : ressorts et filetages.', 'stl fc', 'freecad', 30],
  ['parametrique', 'Pièce pilotée par tableur', 'Les cotes viennent d’un tableur : change une valeur, la pièce suit.', 'stl fc', 'freecad', 34],
  ['support_telephone', 'Support de téléphone', 'Le projet complet : profil, épaisseur, fente de câble, congés de renfort.', 'stl 3mf fc', 'freecad', 41],
  ['tasse', 'Tasse', 'Modélisée dans Blender : cylindre, épaisseur, anse, lissage.', 'stl', 'blender', 15],
  ['cube_calibration_20', 'Cube de calibration 20 mm', 'Pour vérifier les dimensions : mesure-le au pied à coulisse, il doit faire 20 × 20 × 20.', 'stl', 'manuelcura', 20],
  ['forme_T', 'Forme en T', 'L’exercice de supports de la Factor 4 : PETG et Breakaway, support au contact seulement.', 'stl', 'factor4', 13],
].map(([f, nom, d, ext, g, p]) => ({ id: 'f:' + f, f, nom, d, ext: ext.split(' '), guide: g, page: p, fich: 1 }));
/* gamme UltiMaker pour la Factor 4, tirée des fiches filaments de l'atelier (page = page de la fiche) */
const F4 = T_('id nom tete shore hdt resil diff buse plateau sech supports page fds'.split(' '), `
pla|PLA|AA, AA+|84|59|4|Très facile|200–215|60|40 °C, 4 à 8 h|PVA, Breakaway|2|fds-pla
toughpla|Tough PLA|AA, AA+|80|58|9|Facile|210–230|60|40 °C, 4 à 8 h|PVA, Breakaway|3|fds-toughpla
petg|PETG|AA, AA+|76|76|8|Facile|230–245|85|65 °C, 4 à 8 h|PVA, Breakaway|4|fds-petg
abs|ABS|AA, AA+|76|87|14|Moyenne|225–250|85–100|80 °C, 4 à 8 h|Breakaway (PVA expérimental)|5|
asa|ASA|AA, AA+|–|≈ 80 °C|–|Moyenne|240–260|90–100|80 °C, 4 à 8 h|ASA lui-même (Breakaway à confirmer)|6|
nylon|Nylon|AA, AA+|81|89|14|Moyenne|230–260|40–70|50 °C, 24 h minimum|PVA, Breakaway|8|
pc|PC|AA 0,4 (AA+ conseillée)|81|111|12|Difficile|260–280|110|80 °C, 10 à 20 h|PC lui-même uniquement|9|fds-pc
tpu|TPU 95A|AA 0,4 ou 0,8|48|116|36|Difficile|220–235|40|70 °C, 10 à 20 h|TPU lui-même (autres expérimental)|10|fds-tpu
petcf|PET CF|CC 0,4 / 0,6 (HT 0,6)|76|76 °C (≈ 180 recuit)|8,6|Moyenne|265–270|80|70 °C, 10 à 20 h|PVA, Breakaway|11|fds-petcf
nylcf|Nylon CF Slide|CC ou HT 0,6|70|135 °C (≈ 180 recuit)|24|Moyenne|280–300|70|80 °C, 16 h|PVA, Breakaway|12|fds-nylcf
ppscf|PPS CF|HT 0,6 uniquement|80|> 230 °C|12|Avancée|320|80 °C, chambre 50 °C|80 °C, 16 h|PETG (jamais Breakaway)|13|
pva|PVA (support soluble)|BB 0,4 ou 0,8|–|–|–|Support|215–225|–|50 °C, 10 à 20 h|–|14|fds-pva
breakaway|Breakaway (support détachable)|AA 0,4 (ou BB 0,4)|–|–|–|Support|220–225|–|40 °C, 4 à 8 h|–|15|
`);
const F4_CHOIX = [['Maquette, prototype de forme', 'PLA', 'Tough PLA'], ['Outillage d’atelier en intérieur', 'Tough PLA', 'PETG'], ['Eau ou produits d’entretien', 'PETG', 'ASA'], ['Extérieur, soleil, embruns', 'ASA', 'PETG'], ['Chaleur modérée (jusqu’à 100 °C environ)', 'PC', 'ABS'], ['Souplesse, amortissement, joint', 'TPU 95A', 'Nylon'], ['Frottement, usure, glissement', 'Nylon CF Slide', 'Nylon'], ['Grande rigidité, gabarit précis', 'PET CF', 'Nylon CF Slide'], ['Haute température, carburants, fluides', 'PPS CF', 'Nylon CF Slide recuit']];
const F4_TETES = [['AA / AA+', '0,25 · 0,4 · 0,8 mm', '280 °C', 'Matériaux non abrasifs : PLA, Tough PLA, PETG, ABS, Nylon, PC, TPU, Breakaway'], ['BB', '0,4 · 0,8 mm', '280 °C', 'Support soluble PVA'], ['CC / CC+', '0,4 · 0,6 mm', '300 °C', 'Composites carbone : PET CF, Nylon CF Slide'], ['HT', '0,6 mm', '340 °C', 'Haute température : PPS CF']];
/* ce que disent les fiches de données de sécurité, en clair */
const FDS_CLAIR = {
  commun: ['Aucun de ces filaments n’est classé dangereux par sa fiche de sécurité.', 'Le vrai risque au quotidien : la brûlure au contact du plastique fondu (buse, pièce qui sort, purge).', 'Ne respire pas les vapeurs du plastique fondu. Pour une imprimante dans une pièce de 30 m³, il faut au moins 2 renouvellements d’air par heure.', 'En cas d’incendie, les fumées contiennent du monoxyde de carbone : sors, et laisse les pompiers gérer.'],
  'fds-pla': 'En cas de feu, les fumées contiennent aussi des aldéhydes.', 'fds-toughpla': 'En cas de feu, les fumées contiennent aussi des aldéhydes.',
  'fds-tpu': 'en cas de feu, les fumées contiennent des oxydes d’azote, du cyanure d’hydrogène et des isocyanates : très toxiques.',
  'fds-pc': 'En cas de feu, les fumées contiennent des oxydes d’azote et des traces de cyanure d’hydrogène.',
  'fds-nylcf': 'il émet beaucoup de particules ultrafines : aspiration au plus près de la machine, en plus de la ventilation de la pièce.',
  'fds-petcf': 'Composite chargé carbone : imprime dans un local ventilé, et ne ponce pas les pièces sans aspiration.', 'fds-petg': '', 'fds-pva': 'Il se dissout dans l’eau : évacue l’eau usagée selon les consignes locales.'
};
