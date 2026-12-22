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

`node scripts/icones.mjs` écrit `public/icones/` en entier : l'enveloppe et son cœur, en SVG,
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

Elles ne sont plus des caractères. `↑` et `→` sont **deux tracés SVG inline**, définis une
fois par document et appelés par `<use>` — zéro requête, zéro dépendance à une police.
Mesuré au jalon 1 : le fragment fait **912 octets bruts**, et **219 octets gzip** dans le
document construit. Les deux tracés voyagent ensemble partout, même là où un seul sert :
une seule chose à recopier, une seule à comparer.

Bodoni et Space Mono ne sont plus servies, mais leurs sources restent dans `polices-source/` :
c'est sur elles que les flèches se mesurent.

**Bodoni Moda n'a ni `↑` ni `→`** — vérifié au jalon 1, dans la source d'origine comme dans
les sous-ensembles `math` et `symbols` que Google sert. Le `↑` des maquettes était donc
tracé par la police de secours du système : il n'y avait aucun dessin d'origine à reprendre.
Les deux flèches sont dessinées par [`scripts/fleches.py`](../scripts/fleches.py), **à la
manière didone, sans qu'aucun chiffre soit estimé** — les épaisseurs sont mesurées sur
Bodoni Moda à la coupe où la flèche vit (graisse 700, `opsz` 22), les proportions sur le
`↑` de Space Mono Bold, la seule vraie flèche des polices du produit.

Contraintes de tracé, pour que ça reste le produit et pas une icône :

- **Les épaisseurs sont celles de Bodoni** — hampe, délié, empattement plat non ramifié.
  Le contraste mesuré est de 15,6 : 1. On remplace le moyen, pas l'esprit.
- **Le `→` est le `↑` tourné d'un quart de tour** : même dessin, littéralement.
- `fill: currentColor`, aucune dimension en dur : la flèche prend la couleur et la taille du
  texte qui l'entoure.
- `aria-hidden="true"` : elle décore une étiquette qui dit déjà ce qu'elle fait.
- **Deux tracés, pas un de plus.** L'exception au « pas de SVG » est nommée et fermée
  ([design-system.md](design-system.md#ton-et-vocabulaire)).
