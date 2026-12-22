// Strate, par lopamplemousse. Tous droits réservés.
// Catalogue des pièces de drones FPV. Caractéristiques et prix indicatifs (en euros, constatés fin 2026) :
// vérifie toujours la fiche du fabricant avant d'acheter. Une ligne = une pièce, champs séparés par |.
const CLASSES = {
  tinywhoop: ['Tiny whoop', '65 à 75 mm, 1S, hélices carénées : pour voler dans la maison sans rien casser.'],
  whoop: ['Whoop brushless 2S', '75 à 85 mm, 1S à 2S, plus nerveux, intérieur et petit extérieur.'],
  toothpick: ['Toothpick', '2 à 3 pouces, très léger, sans carénage : freestyle discret dehors.'],
  cinewhoop: ['Cinewhoop', '2,5 à 3,5 pouces carénés : images fluides près des gens et des bâtiments.'],
  micro: ['Micro freestyle', '3 à 3,5 pouces sans carénage, moins de 250 g : le 5 pouces en plus petit.'],
  freestyle: ['Freestyle 5 pouces', 'La référence : figures, spots, robuste, toutes les pièces existent.'],
  race: ['Course 5 pouces', 'Très léger et rigide, pour passer des portes le plus vite possible.'],
  longrange: ['Long range', '6 à 7 pouces, batterie Li-ion, GPS : voler loin et longtemps.'],
  cinelifter: ['Cinélifter', '8 à 10 pouces, porte une caméra lourde pour le cinéma.'],
  xclass: ['X-Class', '13 pouces et plus : géant, spectaculaire, pour pilotes confirmés.'],
};
const T_ = (cles, txt) => txt.trim().split('\n').map(l => { const v = l.split('|').map(x => x.trim()), o = {}; cles.forEach((k, i) => { const x = v[i]; o[k] = x === undefined || x === '' ? null : /^-?(0|[1-9]\d*)(\.\d+)?$/.test(x) ? +x : x; }); return o; });
const L_ = s => s == null ? [] : String(s).split(',').map(x => isNaN(+x) ? x : +x);

/* ---------- châssis ---------- id|marque|nom|classe|hélice max (pouces)|empattement mm|poids g|montage FC|montage moteur|caméra (mm)|place vidéo S, M ou L|style|prix */
const CHASSIS = T_('id marque nom classe hel emp poids fc mot cam vtx style prix'.split(' '), `
meteor65f|BetaFPV|Meteor65 Pro (châssis)|tinywhoop|1.2|65|4.5|25.5|w|14|S|whoop|12
meteor75f|BetaFPV|Meteor75 Pro (châssis)|tinywhoop|1.6|75|5.6|25.5|w|14,19|S|whoop|13
mob7f|Happymodel|Mobula7 1S (châssis)|tinywhoop|1.6|75|5.2|25.5|w|14|S|whoop|11
air65f|BetaFPV|Air65 (châssis)|tinywhoop|1.2|65|3.8|25.5|w|14|S|whoop|12
mob8f|Happymodel|Mobula8 (châssis)|whoop|2|85|9|25.5|9|14|S|whoop|16
pavo20f|BetaFPV|Pavo20 Pro (châssis)|cinewhoop|2|90|20|25.5|9|14,19|S,M|duct|24
pavo25f|BetaFPV|Pavo25 V2 (châssis)|cinewhoop|2.5|110|28|25.5|9|19|S,M|duct|29
pavo35f|BetaFPV|Pavo35 (châssis)|cinewhoop|3.5|152|62|25.5,30.5|12|19|S,M,L|duct|45
cinebotf|GEPRC|CineLog30 V3 (châssis)|cinewhoop|3|127|54|25.5,20|12|19|S,M,L|duct|42
cinelog35f|GEPRC|CineLog35 V2 (châssis)|cinewhoop|3.5|142|72|25.5,30.5,20|12|19|S,M,L|duct|49
protek35f|iFlight|Protek35 V1.4 (châssis)|cinewhoop|3.5|151|78|30.5,20|12|19|S,M,L|duct|52
squirt25f|Axisflying|CineON C25 (châssis)|cinewhoop|2.5|109|38|25.5,20|9,12|19|S,M|duct|35
crux3f|Happymodel|Crux3 (châssis)|toothpick|3|115|14|25.5|9|14,19|S,M|tooth|19
nazgul_tooth|iFlight|Nazgul T3 (châssis)|toothpick|3|135|24|25.5,20|9,12|19|S,M|tooth|26
tooth25f|GEPRC|Phantom Toothpick 2.5 (châssis)|toothpick|2.5|105|12|25.5|9|14,19|S|tooth|18
smart35f|GEPRC|SMART35 (châssis)|micro|3.5|150|46|20,25.5|12|14,19|S,M,L|x|36
pavo_freestyle3|Flywoo|Firefly 3.5 (châssis)|micro|3.5|152|42|20,25.5|12|19|S,M|x|34
nazgul35f|iFlight|Nazgul Evoque F35 (châssis)|micro|3.5|158|58|20,30.5|12|19|S,M,L|deadcat|39
babytooth|BetaFPV|X-Knight 35 (châssis)|micro|3.5|150|44|20,25.5|12|19|S,M,L|x|33
apex5|ImpulseRC|Apex 5 HD (châssis)|freestyle|5|224|110|20,30.5|16|19|S,M,L|truex|95
apexevo|ImpulseRC|Apex EVO 5 (châssis)|freestyle|5|226|112|20,30.5|16|19|S,M,L|truex|110
source1v5|TBS/Communauté|Source One V5 (châssis open source)|freestyle|5|226|118|20,30.5|16|19|S,M,L|truex|38
sourcev6|TBS/Communauté|Source One V6 (châssis open source)|freestyle|5|227|120|20,30.5|16|19|S,M,L|truex|42
nazgulevo5|iFlight|Nazgul Evoque F5 (châssis)|freestyle|5|226|128|20,30.5|16|19|S,M,L|deadcat|62
chimera5|iFlight|Chimera5 Pro (châssis)|freestyle|5|226|130|20,30.5|16|19|S,M,L|x|65
mark5|GEPRC|Mark5 (châssis)|freestyle|5|225|125|20,30.5|16|19|S,M,L|squashx|59
volador5|Flywoo|Explorer / Volador VX5 (châssis)|freestyle|5|226|108|20,30.5|16|19|S,M,L|x|58
sbmario5|SpeedyBee|Mario 5 (châssis)|freestyle|5|226|125|20,30.5|16|19|S,M,L|deadcat|49
master5|SpeedyBee|Master 5 V2 (châssis)|freestyle|5|226|118|20,30.5|16|19|S,M,L|x|45
mr_steele|Five33|Switchback (châssis)|freestyle|5|224|122|20,30.5|16|19|S,M,L|truex|95
armattan|Armattan|Marmotte 5 (châssis)|freestyle|5|220|132|20,30.5|16|19|S,M,L|squashx|105
hyperlite|Hyperlite|Floss 3.0 (châssis)|race|5|225|78|20,30.5|16|19|S,M|truex|75
tbsoxy|Ethix|Rugged / course (châssis)|race|5|220|82|20,30.5|16|19|S,M|truex|79
xl5fr|iFlight|XL5 V5 (châssis)|freestyle|5|232|132|20,30.5|16|19|S,M,L|truex|55
chimera7|iFlight|Chimera7 Pro V2 (châssis)|longrange|7|327|210|20,30.5|16,19|19|S,M,L|x|89
mark4_7|GEPRC|Mark4 7 pouces (châssis)|longrange|7|295|176|20,30.5|16,19|19|S,M,L|truex|52
sbmario8|SpeedyBee|Mario 8 (châssis)|longrange|8|360|220|20,30.5|16,19|19|S,M,L|deadcat|79
lr6|Flywoo|Explorer LR 6 (châssis)|longrange|6|275|135|20,30.5|16|19|S,M,L|x|59
xl6|iFlight|XL6 (châssis)|longrange|6|280|150|20,30.5|16|19|S,M,L|truex|59
taurus10|iFlight|Taurus X8 Pro (châssis)|cinelifter|8|365|520|30.5|19|19|M,L|x8|149
helion10|iFlight|Helion 10 (châssis)|cinelifter|10|420|330|30.5|19|19|M,L|x|129
mk5_10|GEPRC|MOZ7 / Crocodile 10 (châssis)|cinelifter|10|430|350|30.5|19|19|M,L|x|119
xclass_a|Communauté|X-Class 13 pouces (châssis open source)|xclass|13|800|900|30.5|25|19,22|M,L|x|220
`);

/* ---------- moteurs ---------- id|marque|nom|stator|kv|poids g|montage|axe|cellules|courant max A|prix l'unité */
const MOTEURS = T_('id marque nom stator kv poids mont axe cel imax prix'.split(' '), `
bf0702|BetaFPV|0702SE II 27000KV|0702|27000|1.9|w|1mm|1|4|11
bf0702b|BetaFPV|0702SE II 23000KV|0702|23000|1.9|w|1mm|1|4|11
bf0802|BetaFPV|0802SE 19500KV|0802|19500|2.2|w|1mm|1|5|11
hm0802|Happymodel|EX0802 19000KV|0802|19000|2.1|w|1mm|1|5|9
bf1102|BetaFPV|1102 22000KV|1102|22000|2.6|w|1.5mm|1|6|12
hm1102|Happymodel|EX1102 13500KV|1102|13500|2.7|9|1.5mm|1,2|7|10
hm1103|Happymodel|EX1103 11000KV|1103|11000|3.6|9|1.5mm|2|6|11
bf1103|BetaFPV|1103 11000KV|1103|11000|3.5|9|1.5mm|2|8|12
hm1202|Happymodel|EX1202.5 11500KV|1202.5|11500|4.2|9|1.5mm|2,3|9|12
hm1202b|Happymodel|EX1202.5 6400KV|1202.5|6400|4.2|9|1.5mm|3,4|8|12
bf1303|BetaFPV|1303.5 5500KV|1303.5|5500|6.2|9|1.5mm|3,4|10|14
tm1303|T-Motor|F1303 5500KV|1303|5500|6.1|9|1.5mm|3,4|10|16
bf1404|BetaFPV|1404 3800KV|1404|3800|8.9|9,12|1.5mm|4,6|14|15
bf1404b|BetaFPV|1404 4600KV|1404|4600|8.9|9,12|1.5mm|4|15|15
tm1404|T-Motor|F1404 3800KV|1404|3800|9.4|9|1.5mm|4,6|15|19
x1404|iFlight|XING2 1404 3800KV|1404|3800|9.2|9|1.5mm|4,6|15|17
x1404b|iFlight|XING2 1404 4600KV|1404|4600|9.2|9|1.5mm|4|16|17
gep1504|GEPRC|SPEEDX2 1504 3600KV|1504|3600|11|12|1.5mm|4,6|16|17
fw1504|Flywoo|ROBO 1504 3100KV|1504|3100|10.8|9,12|1.5mm|4,6|16|17
x1804|iFlight|XING2 1804 2450KV|1804|2450|17|12|m5|4,6|22|19
tm2004|T-Motor|F2004 3000KV|2004|3000|20|12|m5|4|28|21
tm2004b|T-Motor|F2004 1700KV|2004|1700|20|12|m5|6|24|21
x2005|iFlight|XING2 2005 2850KV|2005|2850|23|12|m5|4|30|19
x2005b|iFlight|XING2 2005 2300KV|2005|2300|23|12|m5|6|28|19
bh2004|BrotherHobby|VY 2004 3000KV|2004|3000|19.5|12|m5|4|28|18
tmf60|T-Motor|F60 Pro V 1950KV|2207.5|1950|34.5|16|m5|6|50|28
tmf60b|T-Motor|F60 Pro V 2550KV|2207.5|2550|34.5|16|m5|4,5|55|28
tmv2306|T-Motor|Velox V2306 V3 1950KV|2306|1950|31|16|m5|6|45|19
tmv2306b|T-Motor|Velox V2306 V3 2550KV|2306|2550|31|16|m5|4|48|19
tmv2207|T-Motor|Velox V2207 V3 1950KV|2207|1950|32|16|m5|6|48|20
x2207|iFlight|XING2 2207 1855KV|2207|1855|33|16|m5|6|50|22
x2207b|iFlight|XING2 2207 2755KV|2207|2755|33|16|m5|4|55|22
x2306|iFlight|XING2 2306 1700KV|2306|1700|31|16|m5|6|45|21
x2306b|iFlight|XING2 2306 2555KV|2306|2555|31|16|m5|4|48|21
ecoii2207|Emax|ECO II 2207 1900KV|2207|1900|32.6|16|m5|6|45|15
ecoii2207b|Emax|ECO II 2207 2400KV|2207|2400|32.6|16|m5|4,5|48|15
ecoii2306|Emax|ECO II 2306 1700KV|2306|1700|31|16|m5|6|42|14
ecoii2306b|Emax|ECO II 2306 2400KV|2306|2400|31|16|m5|4|45|14
av2207|BrotherHobby|Avenger 2207.5 1850KV|2207.5|1850|34|16|m5|6|52|26
av2306|BrotherHobby|Avenger 2306.5 1750KV|2306.5|1750|33|16|m5|6|50|25
ae2207|Axisflying|AE2207 V2 1960KV|2207|1960|33|16|m5|6|50|23
ae2306|Axisflying|C206 2306.5 1860KV|2306.5|1860|32|16|m5|6|48|22
gtsv4|RCinPower|GTS V4 2207.5 1960KV|2207.5|1960|34|16|m5|6|52|29
spd2207|GEPRC|SPEEDX2 2207E 1960KV|2207|1960|32|16|m5|6|48|19
spd2306|GEPRC|SPEEDX2 2306.5 1850KV|2306.5|1850|32|16|m5|6|46|19
sb2207|SpeedyBee|2207 1900KV|2207|1900|32|16|m5|6|45|15
tmf90|T-Motor|F90 2806.5 1300KV|2806.5|1300|47|16|m5|6|50|33
tmf90b|T-Motor|F90 2806.5 1500KV|2806.5|1500|47|16|m5|6|52|33
tmv2808|T-Motor|Velox V2808 1300KV|2808|1300|50|16,19|m5|6|46|26
eco2807|Emax|ECO II 2807 1300KV|2807|1300|47|16|m5|6|42|19
eco2807b|Emax|ECO II 2807 1500KV|2807|1500|47|16|m5|6|45|19
x2809|iFlight|XING2 2809 1250KV|2809|1250|53|16|m5|6|50|26
x2809b|iFlight|XING2 2809 800KV|2809|800|53|16|m5|6,8|42|26
spd2806|GEPRC|SPEEDX2 2806.5 1350KV|2806.5|1350|46|16|m5|6|48|22
bh2806|BrotherHobby|Avenger 2806.5 1300KV|2806.5|1300|46|16|m5|6|48|28
x3110|iFlight|XING2 3110 900KV|3110|900|73|19|m5|6|55|36
tm3115|BrotherHobby|Tornado T5 3115 900KV|3115|900|85|19|m5|6|60|42
tm3115b|BrotherHobby|Tornado T5 3115 640KV|3115|640|85|19|m5|8,12|55|42
tmf100|T-Motor|F100 2810 1100KV|2810|1100|61|19|m5|6|50|34
x4214|iFlight|XING 4214 660KV|4214|660|160|25|m5|6,8|70|62
bh4114|BrotherHobby|Returner 4114 620KV|4114|620|142|25|m5|6,8|65|55
`);

/* ---------- hélices ---------- id|marque|nom|diamètre (pouces)|pas|pales|fixation|poids g pièce|prix les 2 paires */
const HELICES = T_('id marque nom d pas pales fix poids prix'.split(' '), `
gf31|Gemfan|31 mm 3 pales (1 mm)|1.22|0.9|3|1mm|0.18|4
gf31_4|Gemfan|31 mm 4 pales (1 mm)|1.22|0.9|4|1mm|0.2|4
gf35|Gemfan|1210 35 mm 4 pales|1.38|1|4|1mm|0.22|4
gf40|Gemfan|1610 40 mm 3 pales (1,5 mm)|1.6|1|3|1.5mm|0.3|4
gf40_4|Gemfan|1610 40 mm 4 pales (1,5 mm)|1.6|1|4|1.5mm|0.33|4
hq40|HQProp|40 mm 3 pales (1,5 mm)|1.57|1.1|3|1.5mm|0.32|4
gf45|Gemfan|45 mm 2 pales (1,5 mm)|1.8|1.3|2|1.5mm|0.32|4
gf1636|Gemfan|D63 (2,5 pouces carénée) 5 pales|2.5|2|5|t|1.5|5
gf2015|Gemfan|2015 2 pales|2|1.5|2|1.5mm,t|0.5|4
gf2020|Gemfan|2020 4 pales|2|2|4|1.5mm,t|0.8|4
hq2x2|HQProp|T2x2x3 (T-mount)|2|2|3|t|0.7|4
hq25|HQProp|T2.5x2.5x3|2.5|2.5|3|t|0.95|4
gf2512|Gemfan|D76 (3 pouces carénée) 5 pales|3|2.5|5|t|2.2|5
gf3016|Gemfan|3016 3 pales|3|1.6|3|t,1.5mm|1.4|4
gf3018|Gemfan|Hurricane 3018 2 pales|3|1.8|2|t,1.5mm|1.2|4
hq3x3|HQProp|T3x3x3 (T-mount)|3|3|3|t|1.6|4
dalprop3|DALProp|D90 (3,5 pouces carénée) 5 pales|3.5|2.4|5|t,m5|3.2|5
hq35|HQProp|T3.5x2.5x3|3.5|2.5|3|t|2|4
gf3520|Gemfan|D90 3,5 pouces 5 pales|3.5|2|5|t,m5|3.1|5
gf3525|Gemfan|Hurricane 3525 3 pales|3.5|2.5|3|t,m5|2.2|4
gf51466|Gemfan|51466 Hurricane 3 pales|5.1|4.66|3|m5|4.1|4
gf51433|Gemfan|51433 3 pales|5.1|4.33|3|m5|3.8|4
gf5131|Gemfan|5131 Vanover 3 pales|5.1|3.1|3|m5|3.7|5
hq5x43|HQProp|5x4.3x3 V1S|5|4.3|3|m5|4.2|4
hqethix|HQProp|Ethix S5 (5x4x3)|5|4|3|m5|4|5
hqj37|HQProp|Juicy J37 (5,1x3,7x3)|5.1|3.7|3|m5|3.9|5
dalcyc|DALProp|Cyclone T5249C (5,2x4,9x3)|5.2|4.9|3|m5|4.5|4
azure5|Azure|5140 3 pales|5.1|4|3|m5|3.9|4
hq5x5|HQProp|5x5x3 (course)|5|5|3|m5|4.3|4
gf6030|Gemfan|6030 3 pales|6|3|3|m5|5.5|5
hq6x4|HQProp|6x4x3|6|4|3|m5|6|5
gf7035|Gemfan|7035 3 pales|7|3.5|3|m5|7.2|6
hq7x4|HQProp|7x4x3|7|4|3|m5|7.8|6
hq7x35|HQProp|7x3.5x3 MR|7|3.5|3|m5|7|6
gf7040|Gemfan|7040 2 pales|7|4|2|m5|6|5
hq8x45|HQProp|8x4.5x3|8|4.5|3|m5|10|8
gf9045|Gemfan|9045 3 pales|9|4.5|3|m5|14|9
hq10x5|HQProp|10x5x3|10|5|3|m5|17|10
gf1050|Gemfan|1050 2 pales|10|5|2|m5|13|9
xc13|HQProp|13x6.5x3 (X-Class)|13|6.5|3|m5|35|22
`);

/* ---------- contrôleurs de vol, ESC, stacks et tout-en-un ----------
   id|marque|nom|type (fc, esc, stack, aio)|mcu|montage|uarts|bec|cellules|esc A (stack, aio, esc)|esc firmware|gyro|baro|blackbox|osd analogique|récepteur intégré|poids g|prix */
const ELEC = T_('id marque nom type mcu mont uarts bec cel escA escfw gyro baro bb osd rx poids prix'.split(' '), `
bfaio1s|BetaFPV|F4 1S 5A AIO (ELRS 2.4 intégré)|aio|F405|25.5|2|5v|1|5|BlueJay|ICM42688|0|8Mo|1|elrs24|2.8|45
hmx12|Happymodel|X12 AIO 5en1 (ELRS 2.4)|aio|F411|25.5|2|5v|1,2|5|BlueJay|BMI270|0|0|1|elrs24|3.2|42
bfaio2s|BetaFPV|F4 2-3S 12A AIO (ELRS 2.4)|aio|F405|25.5|3|5v|2,3|12|BlueJay|ICM42688|0|8Mo|1|elrs24|4.8|59
sbf4mini|SpeedyBee|F405 AIO 40A (3-6S)|aio|F405|25.5|5|5v,9v|3,6|40|BlueJay|ICM42688|1|8Mo|1||10.5|59
gepaio|GEPRC|TAKER F411 AIO 12A|aio|F411|25.5|3|5v|2,4|12|BlueJay|ICM42688|0|0|1|elrs24|5.5|45
gepf722aio|GEPRC|TAKER F722 E45A AIO|aio|F722|25.5|5|5v,9v|3,6|45|BlueJay|ICM42688|1|16Mo|1||11|79
jhaio|JHEMCU|GHF420 AIO 20A|aio|F405|25.5|4|5v,10v|2,4|20|BlueJay|ICM42688|1|8Mo|1||6|42
sbf405v4|SpeedyBee|F405 V4 BLS 55A (stack)|stack|F405|30.5|6|5v,9v|3,6|55|BLHeli_S|ICM42688|1|8Mo|1||22|69
sbf405v5|SpeedyBee|F405 V5 55A (stack)|stack|F405|30.5|6|5v,10v|3,6|55|BlueJay|ICM42688|1|8Mo|1||22|75
sbf405mini|SpeedyBee|F405 Mini BLS 35A (stack 20x20)|stack|F405|20|4|5v,9v|3,6|35|BLHeli_S|ICM42688|1|8Mo|1||13|59
sbf7|SpeedyBee|F7 V3 BL32 50A (stack)|stack|F722|30.5|5|5v,9v|3,6|50|BLHeli_32|BMI270|1|8Mo|1||21|89
blitzf7|iFlight|BLITZ F7 E55 (stack)|stack|F722|30.5|5|5v,10v|3,6|55|AM32|ICM42688|1|16Mo|1||24|119
blitzf4mini|iFlight|BLITZ Mini F4 E45 (stack 20x20)|stack|F405|20|4|5v,10v|2,6|45|BlueJay|ICM42688|1|8Mo|1||14|85
taker722|GEPRC|TAKER F722 BLS 60A (stack)|stack|F722|30.5|5|5v,9v|3,6|60|BLHeli_S|ICM42688|1|16Mo|1||24|99
tmf7|T-Motor|F7 HD + F55A Pro III (stack)|stack|F722|30.5|5|5v,9v|3,6|55|BLHeli_32|ICM42688|1|16Mo|1||22|139
hgf722|Holybro|Kakute F7 + Tekko32 F4 50A (stack)|stack|F722|30.5|6|5v,9v|3,6|50|AM32|ICM42688|1|8Mo|1||21|149
mamba|Diatone|Mamba F405 MK4 + F50 (stack)|stack|F405|30.5|6|5v,9v|3,6|50|BLHeli_S|ICM42688|1|16Mo|1||23|79
axstk|Axisflying|Argus F7 + 65A (stack)|stack|F722|30.5|5|5v,10v|3,8|65|AM32|ICM42688|1|16Mo|1||26|129
mtkh7|Matek|H743-SLIM V3 (contrôleur seul)|fc|H743|30.5|7|5v,9v|3,8||||ICM42688|1|SD|1||8|79
mtkf405|Matek|F405-WTE (contrôleur seul)|fc|F405|30.5|6|5v,9v|2,6||||ICM42688|1|SD|1||8|59
sbf4fc|SpeedyBee|F405 V5 (contrôleur seul)|fc|F405|30.5|6|5v,10v|3,6||||ICM42688|1|8Mo|1||8|42
hbh7|Holybro|Kakute H7 V2 (contrôleur seul)|fc|H743|30.5|6|5v,9v|2,8||||BMI270|1|SD|1||8|79
aat435|Flywoo|GOKU F435 Mini (contrôleur seul)|fc|AT32F435|20|4|5v,10v|2,6||||ICM42688|1|8Mo|1||5|45
tbsluc|TBS|Lucid H7 (contrôleur seul)|fc|H743|30.5|6|5v,10v|3,6||||ICM42688|1|SD|1||9|79
sbesc55|SpeedyBee|BLS 55A 4en1 (ESC seul)|esc||30.5|||3,6|55|BLHeli_S||||||12|42
tekko65|Holybro|Tekko32 F4 Metal 65A (ESC seul)|esc||30.5|||3,6|65|AM32||||||16|89
tmf55|T-Motor|F55A Pro III (ESC seul)|esc||30.5|||3,6|55|BLHeli_32||||||14|79
blitz80|iFlight|BLITZ E80 G2 (ESC seul, 8S)|esc||30.5|||4,8|80|AM32||||||20|99
mini35|SpeedyBee|BLS 35A Mini (ESC seul 20x20)|esc||20|||3,6|35|BLHeli_S||||||7|35
`);

/* ---------- vidéo : émetteurs analogiques et kits numériques ----------
   id|marque|nom|système|taille|tension min-max V|puissance max mW|poids g (avec caméra si incluse)|caméra incluse|taille caméra|pilotage|prix */
const VIDEO = T_('id marque nom sys taille vmin vmax pmax poids camI camT cmd prix'.split(' '), `
djio4|DJI|O4 Air Unit (Lite)|dji-o4|S|7.4|26.4|700|8.2|1|14|msp|109
djio4pro|DJI|O4 Air Unit Pro|dji-o4pro|M|7.4|26.4|700|24.6|1|19|msp|219
djio3|DJI|O3 Air Unit|dji-o3|L|7.4|26.4|1000|36.4|1|19|msp|219
avpro|Walksnail|Avatar HD Pro Kit|avatar|M|7.4|26.4|1000|28|1|19|msp|159
avv2|Walksnail|Avatar HD V2 Kit|avatar|M|7.4|26.4|500|19|1|19|msp|129
avmini|Walksnail|Avatar HD Mini 1S Lite|avatar|S|3.1|13|350|5.5|1|14|msp|99
avmoon|Walksnail|Avatar HD Moonlight Kit (4K)|avatar|L|7.4|26.4|1000|37|1|19|msp|239
hdzfree|HDZero|Freestyle V2 VTX|hdzero|M|7|26|1000|12|0|19|msp|129
hdzrace|HDZero|Race V3 VTX|hdzero|S|7|26|200|4.5|0|19|msp|79
hdzwhoop|HDZero|Whoop Lite VTX|hdzero|S|3.1|13|200|4.2|0|14|msp|69
rushult|Rush|Tank Ultimate Plus (analogique)|analog|M|7|26|800|7.3|0||smartaudio|35
rushsolo|Rush|Tank Solo 1,6 W (analogique)|analog|M|7|36|1600|9|0||smartaudio|42
rushmini|Rush|Tank Mini (analogique)|analog|S|5|26|800|4.5|0||smartaudio|29
unify32|TBS|Unify Pro32 HV (analogique)|analog|M|6|36|1000|6|0||smartaudio|49
unifynano|TBS|Unify Pro32 Nano 5G8 (analogique)|analog|S|5|13|400|1.5|0||smartaudio|39
reaper|Foxeer|Reaper Extreme 2,5 W (analogique)|analog|M|7|26|2500|8.3|0||tramp|39
akkrr|AKK|Race Ranger 1,6 W (analogique)|analog|M|7|26|1600|6.5|0||smartaudio|29
ovx306|Happymodel|OVX306 400 mW (analogique whoop)|analog|S|3.3|5.5|400|1.3|0||smartaudio|15
bfa03|BetaFPV|A03 400 mW (analogique whoop)|analog|S|3|5.5|400|1|0||smartaudio|15
sbtx800|SpeedyBee|TX800 (analogique)|analog|M|7|26|800|5.5|0||smartaudio|22
`);
/* caméras pour les systèmes qui les vendent à part : id|marque|nom|système|taille mm|poids g|prix */
const CAMERAS = T_('id marque nom sys taille poids prix'.split(' '), `
ratel2|Caddx|Ratel 2 (analogique)|analog|19|5.9|29
ant|Caddx|Ant (analogique nano)|analog|14|2|19
razermicro|Foxeer|Razer Micro (analogique)|analog|19|4.5|25
razernano|Foxeer|Razer Nano (analogique)|analog|14|2.8|25
trexmini|Foxeer|T-Rex Mini 1500 TVL (analogique)|analog|19|5.5|39
phoenix2|RunCam|Phoenix 2 (analogique)|analog|19|7|32
nano4|RunCam|Nano 4 (analogique)|analog|14|2|19
predator|Foxeer|Predator 5 (analogique)|analog|19|4.6|35
hdznano90|HDZero|Nano 90 (HDZero)|hdzero|14|2.9|59
hdzmicro|HDZero|Micro V3 (HDZero)|hdzero|19|6|69
hdzlux|HDZero|Lux (HDZero, nano)|hdzero|14|2.6|65
rcnano90|RunCam|Nano 90 (HDZero)|hdzero|14|3|59
`);

/* ---------- récepteurs radio ---------- id|marque|nom|protocole|sortie|poids g|antennes|prix */
const RX = T_('id marque nom proto sortie poids ant prix'.split(' '), `
rp1|RadioMaster|RP1 V2 ExpressLRS 2.4|elrs24|crsf|0.6|T céramique|15
rp2|RadioMaster|RP2 V2 ExpressLRS 2.4 (nano)|elrs24|crsf|0.5|céramique|14
rp3|RadioMaster|RP3 V2 ExpressLRS 2.4 (diversité)|elrs24|crsf|1|2 × T|23
rp4td|RadioMaster|RP4TD ExpressLRS 2.4 (double antenne)|elrs24|crsf|1.6|2 × T|29
ep1|Happymodel|EP1 TCXO ExpressLRS 2.4|elrs24|crsf|0.4|T|12
ep2|Happymodel|EP2 TCXO ExpressLRS 2.4 (céramique)|elrs24|crsf|0.4|céramique|12
ep1d|Happymodel|EP1 Dual TCXO ExpressLRS 2.4|elrs24|crsf|0.9|2 × T|21
bfnano|BetaFPV|ELRS Nano 2.4|elrs24|crsf|0.7|T|15
bflite|BetaFPV|ELRS Lite 2.4 (plat)|elrs24|crsf|0.4|céramique|13
rp4900|RadioMaster|BR3 ExpressLRS 900 MHz|elrs900|crsf|1.2|dipôle 900|26
bf900|BetaFPV|ELRS Nano 900 MHz|elrs900|crsf|1|dipôle 900|19
xr4|RadioMaster|XR4 Gemini 2.4 (double bande)|elrsdual|crsf|2.4|2 × T|35
crsfnano|TBS|Crossfire Nano RX|crsf|crsf|0.6|Immortal T 900|29
crsfpro|TBS|Crossfire Nano RX Pro|crsf|crsf|1.3|Immortal T 900|39
tracer|TBS|Tracer Nano RX|tracer|crsf|0.6|T 2.4|29
ghostatto|ImmersionRC|Ghost Atto|ghost|ghst|0.5|T 2.4|29
rxsr|FrSky|R-XSR (ACCST/ACCESS)|frsky|sbus|1.5|2 × dipôle|25
archer|FrSky|Archer RS (ACCESS)|frsky|sbus|2.1|2 × dipôle|29
`);
/* ---------- radiocommandes ---------- id|marque|nom|protocoles intégrés|baie externe|forme|prix */
const RADIOS = T_('id marque nom proto baie forme prix'.split(' '), `
tx16s|RadioMaster|TX16S MK II (EdgeTX)|elrs24,multi|jr|grande|219
boxer|RadioMaster|Boxer (EdgeTX)|elrs24,multi|nano|boitier|139
pocket|RadioMaster|Pocket (EdgeTX)|elrs24,cc2500|nano|compacte|69
zorro|RadioMaster|Zorro (EdgeTX)|elrs24,multi|nano|compacte|119
gx12|RadioMaster|GX12 (EdgeTX)|elrs24|nano|grande|189
tango2|TBS|Tango 2 (Crossfire intégré)|crsf|aucune|compacte|179
tpro|Jumper|T-Pro V2 (EdgeTX)|elrs24|nano|compacte|99
t20|Jumper|T20 V2 (EdgeTX)|elrs24|nano|compacte|119
t15|Jumper|T15 (EdgeTX)|elrs24|nano|boitier|149
lr3|BetaFPV|LiteRadio 3 Pro|elrs24|aucune|manette|59
x9d|FrSky|Taranis X9D Plus 2019|frsky|jr|grande|199
djirc2|DJI|FPV Remote Controller 2|djirc2|aucune|manette|149
djirc3|DJI|FPV Remote Controller 3|djirc3|aucune|manette|99
ranger|RadioMaster|Module Ranger ELRS 2.4 (JR)|elrs24|module-jr|module|59
rangernano|RadioMaster|Module Ranger Nano ELRS 2.4|elrs24|module-nano|module|39
r900|RadioMaster|Module Bandit ELRS 900 MHz (JR)|elrs900|module-jr|module|79
crsfmicro|TBS|Module Crossfire Micro TX V2|crsf|module-nano|module|69
`);
/* ---------- lunettes ---------- id|marque|nom|systèmes compatibles|écran|prix */
const LUNETTES = T_('id marque nom sys ecran prix'.split(' '), `
g3|DJI|Goggles 3|dji-o4,dji-o4pro,dji-o3|2 × micro-OLED 1080p|549
gn3|DJI|Goggles N3|dji-o4,dji-o4pro|LCD unique 1080p|229
g2|DJI|Goggles 2|dji-o4,dji-o4pro,dji-o3|2 × micro-OLED 1080p|479
gint|DJI|Goggles Integra|dji-o4,dji-o4pro,dji-o3|2 × micro-OLED 1080p|379
gv2|DJI|FPV Goggles V2|dji-o3|2 × LCD 810p|329
wsx|Walksnail|Avatar HD Goggles X|avatar,analog-module|2 × OLED 1080p|449
wsl|Walksnail|Avatar HD Goggles L|avatar|LCD unique 1080p|229
hdzg2|HDZero|Goggle 2|hdzero,analog|2 × micro-OLED 1080p|649
hdzg|HDZero|Goggle (première version)|hdzero,analog|2 × OLED 1080p|399
sky04o|Skyzone|SKY04O Pro (analogique)|analog|2 × OLED|449
sky04x|Skyzone|SKY04X V2 (analogique)|analog|2 × LCD|349
ev800d|Eachine|EV800D (boîtier analogique)|analog|LCD 5 pouces|79
fsscout|Fat Shark|Scout (boîtier analogique)|analog|LCD|119
`);
/* ---------- antennes ---------- id|marque|nom|bande|connecteur|polarisation|gain dBi|poids g|prix */
const ANTENNES = T_('id marque nom bande conn pol gain poids prix'.split(' '), `
lollipop4|Foxeer|Lollipop 4 Plus (u.FL)|5.8|ufl|rhcp|2.6|3.2|15
lollipop4s|Foxeer|Lollipop 4 Plus (SMA)|5.8|sma|rhcp|2.6|5|15
lumaxpro|Lumenier|AXII 2 Stubby (SMA)|5.8|sma|rhcp|1.6|4|19
pagoda|Foxeer|Pagoda Pro (MMCX)|5.8|mmcx|rhcp|1.8|2.5|12
dipole58|Générique|Dipôle 5,8 GHz (u.FL)|5.8|ufl|lin|2|0.8|5
djio4ant|DJI|Antennes O4 / O3 (u.FL)|5.8|ufl|lin|2|1|19
tmant|TrueRC|X-AIR 5,8 (SMA)|5.8|sma|rhcp|2|5|25
patch|TrueRC|X-AIR MK II patch (lunettes, SMA)|5.8|sma|rhcp|8|28|45
immortal|TBS|Immortal T 900 MHz|900|ufl|lin|2|1.2|9
t24|Générique|Antenne T 2,4 GHz (u.FL)|2.4|ufl|lin|2|0.4|4
moxon|Générique|Moxon ELRS 2,4 (radio, SMA)|2.4|sma|lin|5|20|22
`);
/* ---------- batteries ---------- id|marque|nom|chimie|cellules|mAh|C|poids g|connecteur|prix */
const BATTERIES = T_('id marque nom chimie s mah c poids conn prix'.split(' '), `
bf300|BetaFPV|1S 300 mAh 30C|lihv|1|300|30|8.4|bt2|5
bf450|BetaFPV|1S 450 mAh 30C|lihv|1|450|30|12|bt2|6
bf550|BetaFPV|1S 550 mAh 30C|lihv|1|550|30|14|bt2|7
gnb300|GNB|1S 300 mAh 80C (A30)|lihv|1|300|80|8.5|a30|6
tat300|Tattu|1S 300 mAh 75C (PH2.0)|lihv|1|300|75|8.5|ph2|6
gnb2s|GNB|2S 450 mAh 80C|lihv|2|450|80|25|xt30|11
gnb2s550|GNB|2S 550 mAh 100C|lihv|2|550|100|30|xt30|13
tat3s450|Tattu|R-Line 3S 450 mAh 95C|lipo|3|450|95|42|xt30|16
cnhl3s|CNHL|Black 3S 650 mAh 100C|lipo|3|650|100|58|xt30|15
tat4s450|Tattu|R-Line 4S 450 mAh 95C|lipo|4|450|95|56|xt30|18
gnb4s660|GNB|4S 660 mAh 120C|lipo|4|660|120|78|xt30|19
cnhl4s850|CNHL|Black 4S 850 mAh 100C|lipo|4|850|100|102|xt30|22
tat4s850|Tattu|R-Line V5 4S 850 mAh 150C|lipo|4|850|150|108|xt30|26
cnhl4s1100|CNHL|Black 4S 1100 mAh 100C|lipo|4|1100|100|128|xt60|24
tat4s1300|Tattu|R-Line V5 4S 1300 mAh 150C|lipo|4|1300|150|165|xt60|32
cnhl4s1500|CNHL|Black 4S 1500 mAh 100C|lipo|4|1500|100|178|xt60|25
tat6s1050|Tattu|R-Line V5 6S 1050 mAh 150C|lipo|6|1050|150|186|xt60|39
tat6s1200|Tattu|R-Line V5 6S 1200 mAh 150C|lipo|6|1200|150|207|xt60|42
cnhl6s1100|CNHL|Black 6S 1100 mAh 120C|lipo|6|1100|120|180|xt60|34
cnhl6s1300|CNHL|Black 6S 1300 mAh 120C|lipo|6|1300|120|212|xt60|36
gnb6s1300|GNB|6S 1300 mAh 130C|lipo|6|1300|130|215|xt60|37
tat6s1400|Tattu|R-Line V5 6S 1400 mAh 150C|lipo|6|1400|150|232|xt60|46
cnhl6s1500|CNHL|Black 6S 1500 mAh 100C|lipo|6|1500|100|245|xt60|39
auline6s|Auline|6S 1200 mAh 150C|lipo|6|1200|150|205|xt60|44
tat6s1800|Tattu|6S 1800 mAh 75C|lipo|6|1800|75|285|xt60|45
cnhl6s2200|CNHL|Black 6S 2200 mAh 100C|lipo|6|2200|100|335|xt60|48
tat6s3000|Tattu|6S 3000 mAh 35C (cinélifter)|lipo|6|3000|35|420|xt60|59
cnhl6s4000|CNHL|6S 4000 mAh 70C|lipo|6|4000|70|595|xt90|72
liion4s|Molicel|Pack 4S1P P45B 4500 mAh (Li-ion)|liion|4|4500|10|290|xt60|49
liion6s|Molicel|Pack 6S1P P45B 4500 mAh (Li-ion)|liion|6|4500|10|430|xt60|69
liion6s2p|Molicel|Pack 6S2P P45B 9000 mAh (Li-ion)|liion|6|9000|10|860|xt60|129
liion6s21|Samsung|Pack 6S1P 40T 4000 mAh (Li-ion)|liion|6|4000|8|420|xt60|62
liion4s18|Sony/Murata|Pack 4S1P VTC6 3000 mAh (Li-ion 18650)|liion|4|3000|10|195|xt60|39
liion3s|Molicel|Pack 3S1P P45B 4500 mAh (Li-ion)|liion|3|4500|10|215|xt60|39
`);
/* ---------- GPS ---------- id|marque|nom|puce|compas|poids g|prix */
const GPS = T_('id marque nom puce compas poids prix'.split(' '), `
bn220|Beitian|BN-220 (M8)|M8|0|5.3|15
hgm10|HGLRC|M100 Mini (M10)|M10|0|2.8|19
sbm10|SpeedyBee|M10 Mini|M10|0|4.5|21
matekm10|Matek|M10Q-5883 (avec compas)|M10|1|7|39
bnm10|Beitian|BE-180 (M10)|M10|0|4.5|19
gepm1025|GEPRC|M1025Q (M10, compas)|M10|1|9|32
`);
/* ---------- accessoires ---------- id|catégorie|marque|nom|poids g|prix|note */
const ACCESSOIRES = T_('id cat marque nom poids prix note'.split(' '), `
buzzer|bip|Vifly|Finder 2 (bip autonome)|4|15|Sonne même batterie débranchée : retrouve le drone dans l’herbe.
buzz5v|bip|Générique|Buzzer 5 V actif|1.5|3|Se branche sur les pastilles BZ+ et BZ- du contrôleur.
led|led|Générique|Bande LED WS2812 (4 × 5)|3|8|Couleurs pilotées depuis l’onglet LED de Betaflight.
cap470|cap|Panasonic|Condensateur 1000 µF 35 V (low ESR)|5|3|Indispensable en 6S : calme les pics de tension et protège l’électronique.
cap220|cap|Panasonic|Condensateur 470 µF 35 V|3|2|Pour 4S et petits drones.
xt60|conn|Amass|Câble XT60 avec queue de cochon|9|4|Prise batterie des 4 à 6S.
xt30|conn|Amass|Câble XT30|4|3|Prise batterie des petits drones.
strap|sangle|Générique|Sangle batterie kevlar 20 × 250 mm|6|5|Une seule sangle bien serrée, et un tapis antidérapant.
strap2|sangle|Générique|Sangle batterie 15 × 200 mm (micro)|3|4|Pour 3 et 3,5 pouces.
pad|sangle|Générique|Tapis antidérapant batterie|2|3|Empêche la batterie de glisser à l’impact.
tpugopro|support|Impression 3D|Support caméra action en TPU (à imprimer)|9|0|Dans Imprimer, bibliothèque, à la taille de ton châssis.
tpuant|support|Impression 3D|Support d’antennes en TPU (à imprimer)|2|0|Garde les antennes du récepteur loin des hélices.
gopro|cam|Caméra action|Caméra action 4K (type GoPro, 150 g)|153|349|Image stabilisée, mais alourdit beaucoup un 5 pouces.
nakedcam|cam|Caméra action|Caméra action dénudée (« naked », 30 g)|30|299|Même image, bien plus légère : idéale en micro freestyle.
insta|cam|Caméra action|Caméra 360° légère (type Insta360 Go, 30 g)|30|299|Petite et légère pour les cinewhoops.
vis|visserie|Générique|Kit visserie titane M3 et M2|20|15|Garde-en d’avance : on en perd toujours.
crash|visserie|Générique|Kit de rechange (bras, entretoises)|30|25|Un bras de rechange et quelques entretoises sauvent une sortie.
`);
/* ---------- chargeurs ---------- id|marque|nom|puissance W|cellules|prix */
const CHARGEURS = T_('id marque nom w cel prix'.split(' '), `
isdt608|ISDT|608AC (secteur intégré)|200|1-6|79
toolk|ToolkitRC|M6AC|100|1-6|49
hota|HOTA|D6 Pro (2 voies)|650|1-6|129
isdtk4|ISDT|K4 (2 voies)|600|1-6|199
bf1s|BetaFPV|Chargeur 1S USB (6 voies)|10|1|19
skyrc|SkyRC|B6neo|200|1-6|45
`);

/* toutes les pièces, avec leur catégorie */
const CATS = { chassis: CHASSIS, moteur: MOTEURS, helice: HELICES, elec: ELEC, video: VIDEO, camera: CAMERAS, rx: RX, antenne: ANTENNES, batterie: BATTERIES, gps: GPS, acc: ACCESSOIRES, radio: RADIOS, lunettes: LUNETTES, chargeur: CHARGEURS };
const PIECE = {}; for (const [c, l] of Object.entries(CATS)) for (const p of l) { p.cat = c; PIECE[p.id] = p; }
const NB_PIECES = Object.values(CATS).reduce((a, l) => a + l.length, 0);

/* noms lisibles */
const SYS = { analog: 'Analogique 5,8 GHz', 'dji-o4': 'DJI O4', 'dji-o4pro': 'DJI O4 Pro', 'dji-o3': 'DJI O3', avatar: 'Walksnail Avatar', hdzero: 'HDZero', 'analog-module': 'Analogique (module)' };
const PROTO = { elrs24: 'ExpressLRS 2,4 GHz', elrs900: 'ExpressLRS 900 MHz', elrsdual: 'ExpressLRS Gemini double bande', crsf: 'TBS Crossfire', tracer: 'TBS Tracer', ghost: 'ImmersionRC Ghost', frsky: 'FrSky ACCST/ACCESS', multi: 'Multiprotocole 4en1', cc2500: 'CC2500 (FrSky D8/D16)', djirc2: 'DJI (via Goggles 2/Integra)', djirc3: 'DJI (via Goggles 3/N3)' };
const CONN = { bt2: 'BT2.0', ph2: 'PH2.0', a30: 'A30', xt30: 'XT30', xt60: 'XT60', xt90: 'XT90' };
const CHIMIE = { lipo: 'LiPo', lihv: 'LiPo HV', liion: 'Li-ion' };

/* liens pour acheter : recherche dans les boutiques connues (avec internet) */
const BOUTIQUES = [['Studiosport', 'studiosport.fr'], ['La Caméra Embarquée', 'lacameraembarquee.fr'], ['Drone-FPV-Racer', 'drone-fpv-racer.com'], ['RaceDayQuads (États-Unis)', 'racedayquads.com'], ['GetFPV (États-Unis)', 'getfpv.com']];
const SITES_MARQUE = { iFlight: 'https://www.iflight.com', Axisflying: 'https://www.axisflying.com', Flywoo: 'https://flywoo.net', 'T-Motor': 'https://www.tmotor.com', Diatone: 'https://www.diatone.us', ImpulseRC: 'https://impulserc.com', Armattan: 'https://www.armattanproductions.com', Rush: 'https://www.rushfpv.net', ImmersionRC: 'https://www.immersionrc.com', FrSky: 'https://www.frsky-rc.com', Jumper: 'https://www.jumper-rc.com', Skyzone: 'https://www.skyzonefpv.com', 'Fat Shark': 'https://www.fatshark.com', HGLRC: 'https://www.hglrc.com', ISDT: 'https://www.isdt.co', ToolkitRC: 'https://www.toolkitrc.com', SkyRC: 'https://www.skyrc.com', Gemfan: 'https://www.gemfanhobby.com', DALProp: 'https://www.dalprop.com', Tattu: 'https://www.genstattu.com', CNHL: 'https://chinahobbyline.com', Molicel: 'https://www.molicel.com', BrotherHobby: 'https://www.brotherhobbystore.com', RCinPower: 'https://www.rcinpower.com', Lumenier: 'https://www.lumenier.com', TrueRC: 'https://www.truerc.ca', JHEMCU: 'https://www.jhemcu.com', BetaFPV: 'https://betafpv.com', Happymodel: 'https://www.happymodel.cn', RadioMaster: 'https://www.radiomasterrc.com', TBS: 'https://www.team-blacksheep.com', DJI: 'https://www.dji.com/fr', HDZero: 'https://www.hd-zero.com', SpeedyBee: 'https://www.speedybee.com', Foxeer: 'https://www.foxeer.com', RunCam: 'https://www.runcam.com', Caddx: 'https://caddxfpv.com', Walksnail: 'https://caddxfpv.com', GEPRC: 'https://geprc.com', Matek: 'https://www.mateksys.com', Holybro: 'https://holybro.com', HQProp: 'https://www.hqprop.com', Emax: 'https://emaxmodel.com', ExpressLRS: 'https://www.expresslrs.org' };
const qAchat = p => `${p.marque} ${p.nom.replace(/\(.*?\)/g, '')}`.replace(/\s+/g, ' ').trim();
const liensAchat = p => p.marque === 'Impression 3D' ? [] : BOUTIQUES.map(([n, d]) => [n, `https://www.google.com/search?q=${encodeURIComponent('site:' + d + ' ' + qAchat(p))}`]);
const lienDoc = p => `https://www.google.com/search?q=${encodeURIComponent(qAchat(p) + ' manual pdf')}`;
// la notice officielle : le PDF ou la page du fabricant quand on la connaît, sinon une recherche limitée au site officiel de la marque
const domaine = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const nomCourt = p => String(p.nom).replace(/\s*\([^)]*\)/g, '').trim();
const notice = p => { if (typeof MANUELS !== 'undefined' && MANUELS[p.id]) return [MANUELS[p.id], 'Notice officielle du fabricant'];
  if (p.marque === 'RadioMaster') return ['https://radiomasterrc.com/pages/user-manuals', 'Page des notices RadioMaster'];
  const d = SITES_MARQUE[p.marque] && domaine(SITES_MARQUE[p.marque]); return d ? [`https://www.google.com/search?q=${encodeURIComponent(`site:${d} ${nomCourt(p)} manual pdf`)}`, `Notice PDF sur ${d}`] : [lienDoc(p), 'Recherche de la notice PDF']; };

/* drones types : pour démarrer en un geste, une configuration cohérente par catégorie */
const MODELES_DRONES = [
  ['Tiny whoop 65 mm', 'tinywhoop', { chassis: 'meteor65f', moteur: 'bf0702', helice: 'gf31', elec: 'bfaio1s', video: 'bfa03', camera: 'ant', batterie: 'bf300', radio: 'pocket', lunettes: 'ev800d', chargeur: 'bf1s' }],
  ['Tiny whoop 75 mm HD', 'tinywhoop', { chassis: 'meteor75f', moteur: 'bf1102', helice: 'gf40', elec: 'bfaio1s', video: 'avmini', batterie: 'bf550', radio: 'pocket', lunettes: 'wsl', chargeur: 'bf1s' }],
  ['Whoop 2S 85 mm', 'whoop', { chassis: 'mob8f', moteur: 'hm1103', helice: 'gf2015', elec: 'hmx12', video: 'ovx306', camera: 'nano4', batterie: 'gnb2s', radio: 'pocket', lunettes: 'sky04x', chargeur: 'toolk' }],
  ['Toothpick 3 pouces', 'toothpick', { chassis: 'crux3f', moteur: 'hm1202b', helice: 'gf3016', elec: 'gepaio', video: 'hdzwhoop', camera: 'hdznano90', batterie: 'tat3s450', radio: 'boxer', lunettes: 'hdzg2', chargeur: 'toolk' }],
  ['Cinewhoop 3,5 pouces O4 Pro', 'cinewhoop', { chassis: 'cinelog35f', moteur: 'x2005b', helice: 'gf3520', elec: 'sbf4mini', video: 'djio4pro', rx: 'rp2', batterie: 'cnhl6s1100', radio: 'boxer', lunettes: 'g3', chargeur: 'isdt608', acc: ['cap470', 'strap2', 'pad'] }],
  ['Micro freestyle 3,5 pouces O4', 'micro', { chassis: 'smart35f', moteur: 'gep1504', helice: 'gf3525', elec: 'sbf4mini', video: 'djio4', rx: 'ep2', batterie: 'tat4s850', radio: 'pocket', lunettes: 'gn3', chargeur: 'toolk', acc: ['strap2', 'buzz5v'] }],
  ['Freestyle 5 pouces analogique', 'freestyle', { chassis: 'source1v5', moteur: 'ecoii2207', helice: 'gf51466', elec: 'sbf405v4', video: 'rushult', camera: 'ratel2', rx: 'ep1d', antenne: 'lollipop4', batterie: 'cnhl6s1300', radio: 'boxer', lunettes: 'sky04x', chargeur: 'isdt608', acc: ['cap470', 'strap', 'pad', 'buzzer', 'tpuant'] }],
  ['Freestyle 5 pouces DJI O4 Pro', 'freestyle', { chassis: 'apexevo', moteur: 'tmv2306', helice: 'hqj37', elec: 'blitzf7', video: 'djio4pro', rx: 'rp3', batterie: 'tat6s1200', gps: 'sbm10', radio: 'tx16s', lunettes: 'g3', chargeur: 'hota', acc: ['cap470', 'strap', 'pad', 'buzzer', 'tpuant', 'nakedcam'] }],
  ['Course 5 pouces HDZero', 'race', { chassis: 'hyperlite', moteur: 'tmf60b', helice: 'hqethix', elec: 'sbf405v5', video: 'hdzrace', camera: 'hdzmicro', rx: 'ep1', batterie: 'tat4s1300', radio: 'zorro', lunettes: 'hdzg2', chargeur: 'isdtk4', acc: ['cap220', 'strap'] }],
  ['Long range 7 pouces Li-ion', 'longrange', { chassis: 'chimera7', moteur: 'tmv2808', helice: 'hq7x35', elec: 'blitzf7', video: 'djio3', rx: 'rp4td', batterie: 'liion6s', gps: 'matekm10', radio: 'tx16s', lunettes: 'g3', chargeur: 'hota', acc: ['cap470', 'strap', 'buzzer'] }],
  ['Cinélifter 10 pouces', 'cinelifter', { chassis: 'helion10', moteur: 'x3110', helice: 'hq10x5', elec: 'axstk', video: 'djio4pro', rx: 'rp3', batterie: 'cnhl6s4000', gps: 'matekm10', radio: 'tx16s', lunettes: 'g3', chargeur: 'isdtk4', acc: ['cap470', 'strap', 'gopro', 'buzzer'] }],
  ['X-Class 13 pouces', 'xclass', { chassis: 'xclass_a', moteur: 'x4214', helice: 'xc13', elec: 'axstk', video: 'djio3', rx: 'rp3', batterie: 'cnhl6s4000', radio: 'tx16s', lunettes: 'g3', chargeur: 'isdtk4', acc: ['cap470', 'strap', 'buzzer'] }],
];
