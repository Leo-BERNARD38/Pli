# Chargement

Une seule règle d'arbitrage, et tout en découle :

> **Rien ne se charge avant le texte du premier écran. Tout le reste se charge pendant
> qu'elle regarde le volet fermé.**

Le volet offre une seconde d'attente naturelle — c'est le seul budget de temps que le
produit s'accorde, et il est déjà écrit dans le geste.

L'objectif chiffré ne bouge pas : **le texte d'A1 lisible en moins d'une seconde en 4G**.

## Les trois vagues

| Vague | Quand | Quoi | Budget |
|---|---|---|---|
| **1 · critique** | dans le document | HTML d'A1 + CSS inline + le module d'ouverture + **tout l'atelier** | **≤ 24 ko gzip, 1 requête** |
| **2 · immédiate** | `preload` dans le `<head>` | 3 polices sous-ensemblées, **et rien d'autre** | 3 requêtes |
| **3 · arrière-plan** | après le premier rendu, en idle | la texture du type, Fraunces, le CSS du type, le module d'A3 | invisible |

Cible d'ensemble : **A1 en quatre requêtes** — le document et trois polices. Aucune image :
A1 est sur papier crème, et la première peinture du parcours est celle du type, en vague 3
(19/08/2026). Et rien de tiers, jamais : pas de CDN de polices, pas de mesure d'audience,
pas une seule connexion en dehors de `leo-bernard38.github.io/Pli`.

`journal.ts` n'est pas dans cette table, et c'est voulu : il est **statique**, donc inliné
dans le document avec le reste du module d'ouverture. L'écriture au seuil ne charge rien
parce qu'il n'y a rien à charger.

## Le plafond de la vague 1

**17 408 octets gzip**, et le build échoue au-delà. Mesuré le 22/12/2026 : **17 150**. Il valait
14 336 pour le lecteur seul, puis 24 576 quand la page unique y a fait entrer l'atelier ; celui-ci
est redevenu un morceau demandé à la volée, et le document a maigri d'autant
([architecture.md](architecture.md#une-seule-page)). Un plafond qui ne serre jamais ne tient rien :
il reste posé juste au-dessus de la mesure.

Deux gardes dans `vite.config.ts` : l'entrée ne doit rien importer, et **aucun morceau ne doit
importer l'entrée** — elle est inlinée puis supprimée. La seconde date du jour où une feuille CSS
partagée a suffi à faire disparaître tout l'atelier.

## Vague 1 — le document se suffit à lui-même

`index.html` contient A1 en entier : son balisage, son style et le code qui décide quel
écran montrer. **Aucune requête ne s'interpose entre le HTML et le premier texte.**

- **Le CSS est inline, en totalité pour ce qui est partagé.** `pli.css` fait 13,7 ko brut,
  **4,1 ko gzip** — et on en retire la section 7 et l'`@import` Google Fonts
  ([integration.md](integration.md#reprendre-plicss)). Un fichier séparé coûterait un
  aller-retour bloquant pour économiser trois kilo-octets : le calcul est vite fait. Seul le
  CSS **par type** est découpé, et il part en vague 3.
- **Le module d'ouverture est inline lui aussi** : lire le hash, décoder, chercher dans le
  journal, écrire A1. Quelques kilo-octets, zéro dépendance — `DecompressionStream` est
  natif ([donnees.md](donnees.md#2-lencodage)).
- **14 ko** n'est pas un chiffre rond : c'est ce qu'une connexion neuve envoie avant
  d'attendre le premier accusé de réception. Au-delà, le premier écran coûte un
  aller-retour de plus.

Ordre exact du module, et il compte : **si le hash est un `#p=`, lancer le `fetch` du poème
en toute première instruction**, avant même de décoder quoi que ce soit. C'est la seule
requête que le réseau nous impose, elle doit partir la première.

## Vague 2 — ce qui est préchargé, et rien d'autre

Précharger trop revient à ne rien précharger : les requêtes se disputent la bande passante.
La liste est fermée.

| Ressource | Pourquoi elle est là |
|---|---|
| Caveat 600 | la marque et les étiquettes |
| Newsreader ital. 300 | la voix — « Il n'attendait que toi. » |

**Aucune image n'est préchargée.** Le bouquet d'A1 arrive en vague 3, une fois A2 prête.
Fraunces non plus : A1 n'a pas de titre.

```html
<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/newsreader-…woff2">
```

`crossorigin` est obligatoire même en même origine, sinon la police est téléchargée deux fois.

### Les polices

Sous-ensemblées en woff2 : **latin + ponctuation française** (`« » — ’ … é è à ç ù`), et
rien de plus. Une famille, une graisse, un style — pas de fichier variable.

**`font-display: block`, et surtout pas `swap`.** Voir « Un pli t'attend » s'afficher en
Times puis sauter en Newsreader ruine l'instant que tout le produit prépare
([design-system.md](design-system.md#les-mains)). `block` laisse le
texte invisible le temps que la police arrive — quelques centaines de millisecondes,
préchargée et en même origine — puis l'écrit une fois, à sa place.

Le risque assumé : si une police n'arrive jamais, le texte apparaît en police de secours au
bout de trois secondes. C'est le bon échec.

### Les images, quand elles arrivent

Une image passe **après le texte, sans exception**. L'aplat ou le dégradé de sa feuille est peint
dès la première image ; elle se fond par-dessus une fois décodée, et un échec laisse l'aplat.

## Vague 3 — pendant qu'elle regarde le volet

Elle a le texte, elle a le volet qui invite, elle n'a encore rien touché. Cette seconde-là
paie tout le reste du parcours.

| Chargé en fond | Pour que… |
|---|---|
| les images du **type** du pli, puis `img.decode()` | A2 n'ait plus rien à décoder au moment du geste — 30 à 60 ms qu'on ne peut pas payer pendant l'animation |
| Fraunces, pour les titres | le titre d'A2 ne saute pas au moment où il s'affiche |
| `styles/<type>.css` | la composition d'A2 soit prête |
| `journal.ts` | l'écriture au seuil ne charge rien |
| le module d'A3 et d'A5 | la réponse soit instantanée |
| le bouquet d'A1, puis les pétales | l'enveloppe s'anime **quand** tout est prêt derrière elle, jamais avant |

Le déclenchement : après le premier rendu — `requestIdleCallback` s'il existe, sinon un
`setTimeout(…, 0)` posé sur l'événement `load`. **Jamais avant que A1 soit peint**, jamais
d'un bloc : une ressource à la fois, la texture en premier.

**Un pli n'a qu'un type** : elle ne télécharge que ses images à lui, de 74 à 223 ko ([ressources.md](ressources.md#ce-quune-grande-image-coûte)).

Une requête ne vient pas de nous : **le navigateur va chercher l'icône de l'onglet** tout
seul. Elle est déclarée en SVG (1 ko) et l'`.ico` ne sert que de repli — c'est la seule
raison pour laquelle ces fichiers restent minuscules. En app installée, la question ne se
pose pas : il n'y a pas d'onglet.

Ce qui n'est **pas** en vague 3 : l'atelier, les images des autres types, l'aperçu `og.jpg` — il
n'est lu que par le fabricant d'aperçu, jamais par le produit.

## Le poème, le seul cas qui dépend du réseau

`#p=` demande un fichier ; c'est le seul écran d'attente du produit (**C5**). Le fichier est
petit — un poème encodé tient en quelques kilo-octets — en même origine, sur une connexion
déjà ouverte : un aller-retour. Le `fetch` part en première instruction, C5 ne s'affiche que
s'il dure ([parcours.md](parcours.md#larrivée)).

**Le seuil au-delà duquel « ça dure » n'est pas mesuré.** Le code attend `300 ms` avant de
montrer C5 (`AVANT_C5`, src/lecteur/main.ts) : trop court, l'écran d'attente clignote sur un
aller-retour ordinaire ; trop long, elle regarde un écran vide. Aucun document ne donne ce
chiffre et il ne s'estime pas — **à vérifier sur les deux téléphones, en 4G**, comme les
autres lignes de ce budget.

Un réseau coupé ne mène pas à C4 : il a son propre écran, avec « réessayer »
([parcours.md](parcours.md#les-états)).

## Le budget, écran par écran

| Poste | Cible | Mesuré | Le |
|---|---|---|---|
| document d'A1 (HTML + CSS + JS, gzip) | **≤ 17 408 o** | **17 150 o** | 22/12/2026, en local |
| les deux polices d'A1 | **≤ 90 ko** | **45,9 ko** | 22/12/2026, en local |
| les images d'un type | **≤ 250 ko** | inv 223 · pen 174 · sou 69 · poe 74 ko ; plus 85 ko de bouquet, commun avec l'invitation | 22/12/2026, en local |
| requêtes bloquantes avant le premier rendu | **1** | **1** — le document | 22/12/2026, en local |
| requêtes avant le texte d'A1 lisible | **3** | **3** — le document et deux polices | 22/12/2026, en local |
| texte d'A1 peint, 4G, cache vide | **< 1 s** | — | à mesurer sur les deux téléphones |
| A2 après le geste | **0 requête** | **0** | 22/12/2026, en local |

Avec `font-display: block`, le texte n'existe qu'à l'arrivée des polices : une requête bloquante
n'est pas un texte à l'écran, d'où les deux lignes.

La colonne de droite ne se remplit que de ce qui a vraiment été mesuré. Un budget sans date
de mesure est une intention, pas un budget — et **les deux dernières lignes ne se mesurent
que sur les deux téléphones**, avec le `performance.mark('a1')` posé dans le lecteur.

## Comment on mesure

**Le poids**, en local, après build :

```sh
find dist -name '*.js' -o -name '*.css' -o -name '*.html' \
  | xargs -I{} sh -c 'printf "%7s  %s\n" $(gzip -9c {} | wc -c) {}'
```

**Le temps**, sur les vrais appareils, jamais sur un émulateur :

- **Son iPhone** — câble, Réglages → Safari → Avancé → Inspecteur web, puis Safari du Mac,
  onglet Réseau, cache désactivé.
- **Mon Android** — `chrome://inspect`, Performance, throttling « Slow 4G ».

Le repère qui compte est un `performance.mark('a1')` posé juste après l'écriture du texte
d'A1 : Safari ne donne pas de LCP, et le premier rendu peint le papier avant le texte.

## Ce qui fait échouer la revue d'un écran

1. Une requête vers un domaine autre que `leo-bernard38.github.io/Pli`.
2. Une feuille de style ou un script bloquant entre le HTML et le premier texte.
3. Une image, une police ou un module chargé **pendant** le geste
   ([fluidite.md](fluidite.md#la-file-dattente-principale)).
4. Un `@import` CSS — il sérialise ce qu'il charge.
5. Les images d'un autre type que celui du pli.
6. Un fichier empreinté sur le chemin du premier texte — il rendrait une page périmée
   illisible ([mises-a-jour.md](mises-a-jour.md#1-une-page-périmée-doit-rester-lisible)).
