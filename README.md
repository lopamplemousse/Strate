# Strate

Composer, calculer, régler et imprimer ses drones FPV. Gratuit, en français, hors ligne une fois installée.

Par lopamplemousse, l’auteur de Magma.

Adresse : https://lopamplemousse.github.io/Strate/

Sur iPhone : ouvrir l’adresse dans Safari, Partager, « Sur l’écran d’accueil », laisser « Ouvrir comme app web » activé.
Sur Android, Windows, Linux et Mac : ouvrir l’adresse dans Chrome ou Edge, puis « Installer » (sur Mac avec Safari : Fichier, Ajouter au Dock).

Les données restent sur l’appareil de chaque personne. La copie entre appareils est facultative : une copie chiffrée va sur le compte GitHub de la personne, nulle part ailleurs.

## Mettre à jour

Après une modification, augmenter `VERSION` dans `js/maj.js` (et la liste `NOUVEAU`), puis lancer `python3 outils/version.py` pour refaire la liste des fichiers gardés hors ligne (`sw.js`).

## Sources et licences

- three.js (MIT), Manifold (Apache 2.0), police Archivo (SIL OFL) : licences dans `lib/` et `fonts/`.
- Météo : Open-Meteo (CC BY 4.0). Indice Kp : NOAA SWPC.
- Caractéristiques des pièces : fiches des fabricants, valeurs indicatives.
- Cartes Uncrashed de lieux réels : empreintes et hauteurs des bâtiments, rues, parcs et rives issues des données ouvertes de la ville de New York ; Central Park : © contributeurs OpenStreetMap (ODbL). Le script de fabrication est dans `outils/cartes_reelles.py`.
