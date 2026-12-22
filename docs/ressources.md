# Ressources — les images et les polices

Ce que le build embarque, à quelle définition, et comment on le produit. **Quand** ça se
charge est dans [chargement.md](chargement.md) ; ce que chaque image *dit* est dans
[design-system.md](design-system.md#les-images).

## Les aquarelles

Neuf images, **peintes par du code** — `node scripts/peintures.mjs`, une dizaine de secondes, à
graine fixe : la même commande redonne la même peinture. Aucune banque d'images, aucune licence.
Elles remplacent, le 22/12/2026, cinq peintures à l'huile qui pesaient 4,1 Mo.

| Fichier | Emploi | Poids |
|---|---|---|
| `pre` · `fleurs-gauche` · `fleurs-droite` | l'invitation ; le bouquet d'A1 est `fleurs-droite` | 47 · 91 · 85 ko |
| `ciel` · `nuage-loin` · `nuage-pres` | la pensée ; `ciel` sert aussi au journal vide | 43 · 65 · 66 ko |
| `mer` · `reflets` | le souvenir | 42 · 27 ko |
| `branche` | le poème | 74 ko |

**Regénérer, jamais retoucher.** Ce qui bouge est une couche à part, transparente, et tient à un
point fixe — le pied des tiges, l'attache de la branche — autour duquel le CSS la fait tourner. Le
pied des bouquets se fond dans la peinture elle-même : coupé net, il laissait un liseré.

### Ce qu'une grande image coûte

Un décodage prend du fil principal, et une image décodée occupe largeur × hauteur × 4 octets
quel que soit son poids. La plus grande, `ciel`, fait 900 × 1950 : 7 Mo. Trois règles :

1. **Aucun décodage pendant le geste.** Toutes les couches du type sont `decode()`-ées pendant A1.
2. **Un seul tableau à la fois.** Le journal n'affiche que des vignettes, faites de dégradés.
3. **Jamais avant le texte.** L'aplat de la feuille est peint, l'image se fond par-dessus.

## Où les fichiers vivent

| Fichier | Chemin | Nom |
|---|---|---|
| les aquarelles | importées depuis `src/` | **empreinté par Vite** |
| les polices sous-ensemblées | importées par le CSS | **empreinté par Vite** |
| l'aperçu du lien, les icônes, le manifeste | `public/icones/` | **stables, jamais empreintés** |

L'empreinte n'est pas un détail de confort : c'est ce qui rend impossible de servir une
ancienne peinture avec un nouveau code ([mises-a-jour.md](mises-a-jour.md)). Seul `icones/`
y échappe : un aperçu déjà envoyé et une icône déjà posée sur un écran d'accueil pointent
vers des adresses qui doivent rester valables.

## L'aperçu du lien et les icônes

`node scripts/icones.mjs` écrit `public/icones/` en entier : l'enveloppe et son sceau, en SVG,
tirés à chaque taille ; et l'aperçu du lien, qui y ajoute le ciel, le bouquet et la phrase.

| Fichier | Poids |
|---|---|
| `og.jpg` 1200 × 630 — en JPEG : le même en PNG pesait 521 ko | 60 ko |
| `icon-512.png` · `icon-512-masque.png` | 108 · 153 ko |
| `apple-touch-icon.png` · `icon-192.png` | 19 · 21 ko |
| `favicon.ico` · `favicon.svg` | 4 · 1 ko |

## Les polices

Trois familles, une seule coupe chacune, sous-ensemblées par `python3 scripts/polices.py` depuis
`polices-source/`. Aucun axe variable n'est servi.

| Famille | Ce qu'on garde | Poids |
|---|---|---|
| Caveat | 600 | 25,5 ko |
| Newsreader | italique 300, `opsz` 18 | 20,4 ko |
| Fraunces | 600, `opsz` 100, `SOFT` 100 | 16,4 ko |

## Les deux flèches

`↑` et `→` sont **deux tracés SVG inline**, définis une fois dans `index.html` et appelés par
`<use>` : zéro requête. Un trait fin aux bouts ronds, un peu irrégulier, **de la même main que les
étiquettes qu'il suit**. Les flèches didones, mesurées sur Bodoni jusqu'au 22/12/2026, pesaient trop
à côté de Caveat ; leur script et leurs deux polices sources sont partis avec elles.

- `stroke: currentColor`, épaisseur 1,8 sur une grille de 24, la taille vient du texte.
- La gauche est la droite en miroir (`.fleche--gauche`, dans l'atelier). Jamais un caractère fléché.
- `aria-hidden="true"` : elle décore une étiquette qui dit déjà ce qu'elle fait.
- `public/404.html` en porte une copie, à tenir à la main.
- **Deux tracés, pas un de plus** ([design-system.md](design-system.md#ton-et-vocabulaire)).
