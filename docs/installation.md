# Installation — l'app sur l'écran d'accueil

Ce n'était qu'un remède au plafond de sept jours de WebKit. Ça devient le mode d'usage
normal : c'est là que le journal est en sûreté, et là qu'on peut régler la cadence
d'affichage.

## Ce que l'installation change

| | Dans Safari | Installée |
|---|---|---|
| stockage | effaçable après 7 jours d'inactivité | **exempté** |
| barre d'URL | présente, elle se rétracte au mouvement | absente, hauteur stable |
| cadence | ~60 Hz par défaut ([fluidite.md](fluidite.md#lobjectif-dit-correctement)) | ~60 Hz aussi — **jusqu'au réglage, voir plus bas** |
| démarrage | onglet | icône, écran de lancement |
| liens reçus | s'ouvrent ici | **ne s'ouvrent pas ici** |

La dernière ligne est la difficulté du produit, et elle ne se contourne pas : **sur iOS, un
lien tapé dans WhatsApp n'ouvre jamais une app installée.** Le pli s'ouvre dans Safari ou
dans le navigateur intégré ; le journal, lui, serait dans l'app. Deux bacs, deux journaux.

C'est la mesure à faire avant de construire cet écran —
[appareils.md](appareils.md#le-bac-de-stockage--la-mesure-qui-manque). Selon la réponse,
`#/installer` est soit le chemin principal, soit remplacé par « ouvrir dans Safari » et un
export sérieux du journal.

## Le manifeste et les icônes

Le dessin est **l'enveloppe rose et son cœur de cire** — le premier écran, en petit. Les fichiers
sont dans `public/icones/`, regénérés par [`scripts/icones.mjs`](../scripts/icones.mjs).

| Fichier | Emploi | Poids |
|---|---|---|
| `favicon.ico` (16 · 32 · 48) | l'onglet — trois tirages gradés, pas un redimensionnement | 4 ko |
| `favicon.svg` | l'onglet, en vectoriel | 1 ko |
| `apple-touch-icon.png` 180 | l'écran d'accueil iOS | 19 ko |
| `icon-192.png` · `icon-512.png` | le manifeste | 21 · 108 ko |
| **`icon-512-masque.png`** | le seul déclaré `maskable` | 153 ko |
| `og.jpg` 1200 × 630 | l'aperçu du lien ([partage.md](partage.md)) | 60 ko |
| `site.webmanifest` | le manifeste | 0,6 ko |

Noms **stables**, jamais empreintés
([mises-a-jour.md](mises-a-jour.md#les-fichiers-stables-un-par-un)) : une icône posée sur son
écran d'accueil et un aperçu déjà envoyé pointent vers des adresses qui doivent rester
valables.

| Champ du manifeste | Pourquoi cette valeur |
|---|---|
| `start_url: "/"` | l'app s'ouvre sur son journal, jamais sur un pli |
| `display: "standalone"` | pas de barre d'URL — c'est aussi ce qui stabilise la hauteur |
| `orientation: "portrait"` | le pli est un objet tenu à la main, il n'a pas de paysage |
| `background_color: #FFFAF5` | le **crème** du papier : l'écran de lancement est une feuille, pas un rectangle blanc |
| `theme_color: #FDEAE1` | le **sable**, comme la page : la barre système se fond dedans |

`orientation: "portrait"` ne vaut que pour l'app installée : dans Safari, un téléphone couché
n'est verrouillé par rien, et la composition — dessinée pour une proportion de 360 × 780 —
se fait couper depuis que le pli remplit le viewport. **C'est accepté** : on ne sert que du
portrait mobile, et aucune règle d'orientation n'entre dans les feuilles
(19/08/2026, [decisions.md](../.claude/decisions.md)).

Les balises qui vont avec, à coller telles quelles dans les deux entrées :

```html
<link rel="icon" href="/icones/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/icones/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icones/apple-touch-icon.png">
<link rel="manifest" href="/icones/site.webmanifest">
<meta name="theme-color" content="#FDEAE1">
<meta name="robots" content="noindex, nofollow">
```

La balise `theme-color` porte **le sable**, celui du plateau
([appareils.md](appareils.md#les-réglages-de-page)) : dans le navigateur, la barre se confond
avec la page et le pli reste le seul objet à l'écran. Le manifeste dit la même chose.

Les balises `og:` s'ajoutent à celles-là, sur l'entrée d'elle seulement
([partage.md](partage.md#les-balises-écrites-une-fois-pour-toutes)).

Le tirage `maskable` rentre tout le dessin dans le disque qu'Android découpe. Une icône déjà posée
sur un écran d'accueil ne change pas toute seule partout : il faut parfois la reposer.

## L'écran `#/installer`

Proposé **une fois**, après son deuxième ou troisième pli, jamais au premier
([architecture.md](architecture.md#le-journal-peut-être-effacé)).

- Le geste est manuel sur iOS : **Partager → Sur l'écran d'accueil**. Safari n'expose pas
  `beforeinstallprompt`, aucun bouton ne peut déclencher l'installation.
- Détecter `display-mode: standalone` pour ne jamais le proposer si c'est déjà fait.
- Le fond est le ciel, comme le journal vide : les deux écrans où le produit se
  montre lui-même.
- Une seule proposition. Refusée, elle ne revient pas — le lexique interdit d'insister.

## Le réglage de cadence

Safari plafonne par défaut les mises à jour de page autour de 60 Hz. Le réglage existe, il
est enfoui, et il se fait **une fois, à la main, au moment de l'installation** :

> Réglages → Safari → Avancé → Feature Flags → décocher
> **« Prefer Page Rendering Updates near 60fps »**

À vérifier dans la foulée, parce que ça ne se déduit pas : **est-ce que ce réglage vaut
aussi pour l'app installée**, qui tourne dans le même moteur mais pas dans Safari ? Un
dépliage côte à côte, l'un dans Safari, l'autre dans l'app, tranche la question en trente
secondes.

Ce que ça ne change pas : le budget de [fluidite.md](fluidite.md) reste calé sur 8,3 ms et
le geste doit rester impeccable **sans** le réglage. On ne construit pas un produit qui
dépend d'une case cochée dans un menu caché.

## Vérifier une installation

- [ ] l'icône est nette sur l'écran d'accueil, et **rien n'est rogné** par le masque Android
- [ ] l'onglet de Safari et de Chrome montre le P, pas une cursive de secours
- [ ] le lancement montre le crème du papier, pas un écran blanc
- [ ] l'app s'ouvre sur le journal
- [ ] pas de barre d'URL, hauteur stable pendant le geste
- [ ] **le journal contient bien les plis ouverts avant l'installation** — la vraie question
- [ ] après le réglage de cadence : le dépliage est-il visiblement plus fluide dans l'app ?
- [ ] une réponse d'invitation part vers WhatsApp et revient sur A4
      ([partage.md](partage.md#le-retour))
