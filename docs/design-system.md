# Système de design

**Refait le 22/12/2026.** Le premier système — carmin, noir, satin, capitales didones — était
beau et sérieux, et il ne disait pas l'amour. Celui-ci est tendre, clair et vivant : du papier,
des aquarelles, une écriture à la main, des choses qui poussent. `design/` reste l'archive du
précédent ; les valeurs vivent dans `src/styles/tokens.css`, et ce document dit pourquoi.

## Les cinq règles

Elles servent de critères de revue. Un écran qui en casse une est à refaire, pas à discuter.

1. **Un pli = un écran.** Jamais de défilement dans un pli, jamais un flux de six pages.
   **Une exception, et elle est nommée : le poème.** C'est le seul contenu long du produit,
   et il se lit d'un bout à l'autre — son corps défile, les autres jamais. Ce n'est pas une
   permission générale : tout écran qui défile sans être un poème casse la règle.
2. **Le framboise est l'action** — le jeton s'appelle toujours `--carmin`. Les titres le
   portent aussi ; rien d'autre.
3. **La pliure est physique.** Elle suit le doigt, résiste dans le mauvais sens, retombe si on hésite.
4. **Le papier découle du type.** Il change le fond et l'encre, jamais la composition —
   et ce n'est jamais un choix offert au dépôt.
5. **Rien à signer.** Pas de compte, pas de notification, pas de brouillon nommé.

## Encres

| Jeton | Valeur | Emploi |
|---|---|---|
| `--creme` | `#FFFAF5` | le papier du pli |
| `--sable` | `#FDEAE1` | la table, hors du pli ; aussi `theme-color` |
| `--encre` | `#4A2634` | une prune — **jamais de noir, nulle part** |
| `--carmin` | `#B52B50` | framboise : l'action et les titres |
| `--rose` | `#F7B7B8` | le papier de l'enveloppe |
| `--peche` · `--lilas` | `#FFDCCB` · `#E2D3EE` | les deux bouts de `--aube` |
| `--aube` | dégradé pêche → rose → lilas | le second papier |
| `--cire` | `#C43F60` | le sceau |

**Contrastes calculés** — prune : 12,5:1 sur crème, 9,1 sur lilas, 6,6 sur le bas de
l'enveloppe. Framboise : 5,9 sur crème, 5,3 sur sable, 4,8 sur pêche, 4,3 sur le lilas pur (le
coin bas du dégradé, où il ne porte que des flèches et des étiquettes de 22px grasses).

Les couleurs des aquarelles vivent dans `scripts/peintures.mjs`, celles des vignettes dans
`vignette.css` : ce sont des peintures, pas des encres.

## Papiers

| Papier | Classe | Où |
|---|---|---|
| crème | `.pli` | l'enveloppe fermée, l'invitation |
| aube | `.pli--aube`, `.pli--tendre` | pensée, poème, souvenir, journal, A3, A4, A5 |

Le texte est prune partout : aucun écran ne s'inverse.

## Les images

**Des aquarelles peintes par du code** (`scripts/peintures.mjs`), rendues **en couches** pour
que ce qui est vivant puisse bouger ([ressources.md](ressources.md#les-aquarelles)).

| Type | La scène | Ce qui y vit |
|---|---|---|
| invitation | un pré au soleil couchant, en haut | deux bouquets poussent, puis se balancent |
| pensée | un ciel de fin de jour, toute la page | deux nuages passent |
| souvenir | une photo scotchée, deux personnes devant la mer | elle se développe, l'eau scintille |
| poème | une branche fleurie, dans le coin | elle se balance ; le poème défile devant |
| A1 | aucune au premier rendu | un bouquet sort de l'enveloppe quand tout est prêt |

Aucun voile sombre : les encres se lisent sur l'aquarelle parce qu'elle est claire là où l'on
écrit. Une image absente laisse l'aplat de sa feuille, jamais un cadre cassé.

## Les mains

| Rôle | Police | Tailles | Emploi |
|---|---|---|---|
| titre | Fraunces 600, `SOFT` 100 | 84 / 58 / 54 / 48 / 46 | un seul par pli, casse normale, initiale montée par CSS |
| voix | Newsreader ital. 300 | 36 / 31 / 29 / 23 | ce que la personne écrit |
| main | Caveat 600 | 46 / 34 / 29 / 27 / 22 / 20 | la marque, la griffe, les étiquettes, le billet, les boutons |

Plus aucune capitale forcée, plus aucun interlettrage. Les étiquettes restent en minuscules
dans le code. A1 n'appelle que **deux familles** ; Fraunces arrive avec la vague 3.

`font-display: block`, jamais `swap` : voir la première phrase sauter d'une police à l'autre
ruine l'instant que tout le produit prépare.

## L'enveloppe, le sceau, le timbre

Le volet d'A1 est une **enveloppe rose dont la lettre dépasse** : un rabat en V (un tracé dans
`index.html`) et, à sa pointe, un **sceau plat à l'initiale de qui écrit**. Une teinte, un contour
pas tout à fait rond, un filet. Ni reflet, ni relief, ni cœur : c'est ce qui faisait kitsch.

Refermé, le pli se voit **côté adresse** : son prénom, le mien, et la vignette du type en guise de
timbre. A4, A5 et C3 partagent ce dessin (`lettre.css`, `lettre()` dans `plis.ts`) ; C4 et le hors
ligne montrent la même enveloppe de dos, sans rien d'écrit.

**Les deux prénoms.** `.adresse` commence la lettre, `.signature` la termine, `.legende` les écrit
ensemble sous la photo. Passé 11 signes, ils rapetissent (`data-long`) ; ils ne se coupent jamais.

## Le gabarit

```
360 × 780        PROPORTION de référence — la composition s'y mesure, le cadre
                 rendu remplit l'écran (.claude/decisions.md, 19/08/2026)
--marge:  26px   seul retrait horizontal existant dans un pli
--pliure: 34%    hauteur du volet fermé, en bas
--cachet: 68px   le sceau, à la pointe du rabat, centré
--rayon:  36px   coin du pli   — ne s'applique plus : un cadre plein n'a pas de coin
--ombre:  0 18px 40px rgba(20,16,14,.18)   — ni d'ombre, il n'y a plus de plateau
```

Les deux derniers restent déclarés pour E1, le bureau, où un pli redeviendra peut-être un
objet posé. Aujourd'hui rien ne les lit.

Quatre zones, de haut en bas :

1. **Tête** — `padding: 34px 26px 0`. Marque à gauche, type à droite.
2. **Corps** — `flex:1`, `padding: 0 26px 30px`, contenu **aligné en bas** ou réparti — ou
   aligné en haut et défilant, pour le poème et lui seul. On ne centre jamais verticalement,
   sauf **C5**, l'attente, qui n'a pas de contenu à aligner
   ([integration.md](integration.md#la-revue-dun-écran)).
3. **Pliure** — le trait d'action : `border-top: 2px dashed`, étiquette à gauche, flèche `↑` à droite.
4. **Volet** — 34 % de la hauteur, l'enveloppe rose et son rabat.

Ce que le gabarit impose : **une seule marge**, 26px, aucun autre retrait horizontal — à
quoi s'ajoute le retrait de sécurité de l'appareil quand il y en a un, et lui seul. Le fond
va jusqu'au bord, seul le texte se retire ([appareils.md](appareils.md#les-réglages-de-page)).
Le contenu pousse vers la pliure. **Un titre, une voix, jusqu'à trois faits, une action** —
au-delà, c'est un autre type de pli.

## Le mouvement

**Deux courbes.** `--courbe`, `cubic-bezier(.32,.72,0,1)`, pour les feuilles et l'interface ;
`--eclot` pour ce qui pousse ou se pose *après* le geste. **Rien ne rebondit** : un dépassement
fait jouet, pas tendresse.

| Réglage | Valeur | Rôle |
|---|---|---|
| ouverture | `700 ms` au doigt, `980 ms` au bouton | la lettre monte, l'enveloppe descend. Au bouton, personne ne l'a lancée : elle s'arrache d'abord |
| couche qui monte | `460 ms` | A3, A4, A5, la traversée |
| retour | `340 ms` | plus court : l'échec doit être rapide |
| seuil | `32 %` de la hauteur | course franchie = validé |
| élan | `0,55 px/ms` | le coup sec valide même à 10 % de course |
| caoutchouc | `0,1` | le mauvais sens ne rend qu'un dixième |
| entrée | `9 %` | la page dessous monte pour rejoindre sa place |

```
pointerdown   → mémoriser y0, p0 (0 fermé / 1 ouvert), couper toute transition
pointermove   → p = p0 + (y0 - y) / hauteur
                p < 0 → p *= 0.1        (caoutchouc bas)
                p > 1 → 1 + (p-1)*0.1   (caoutchouc haut)
                dessus.transform  = translate3d(0, -p*h, 0)
                dessous.transform = translate3d(0, (1-p)*0.09*h, 0)
                volet.transform   = translate3d(0, p*h + p·|p|*sa hauteur, 0)
                mesurer v = dy/dt entre deux frames
pointerup     → valide = v > 0.55 ? false : (v < -0.55 || p > 0.32)
                appliquer la transition (700 / 340 ms) et poser p à 1 ou 0
```

**Pendant le geste, aucune transition n'est active** : la feuille est exactement sous le
doigt. La courbe ne s'applique qu'au relâchement. C'est ce qui autorise l'hésitation —
s'arrêter, revenir, repartir.

**Le doigt tient la lettre, pas l'enveloppe.** L'enveloppe descend au carré de la course :
immobile au départ, elle ne contredit jamais le doigt. Le sceau tient en deux moitiés, une par
papier : il se rompt parce qu'ils s'écartent, sans une ligne de code pour le dire.

Trois couches, un `translate3d` chacune. Pas de flou, pas d'ombre animée, rien à repeindre.
`touch-action: none` sur le cadre, `will-change: transform` sur les trois couches.

### Le sens dit ce que le doigt fait — 19/08/2026

Le dépliage était le seul geste du produit ; tout le reste se tapait. Il y en a deux
maintenant, et un seul principe, celui de tous les téléphones — que le produit dessinait
déjà, puisque **chaque action porte une flèche vers le haut** :

| | vers le haut | vers le bas |
|---|---|---|
| **A1** | le pli se déplie | *(résiste — le caoutchouc)* |
| **A2** | l'action de l'écran : A3 ou A5 monte | le pli se referme en A1 |
| **A3 · A5** | *(rien : elles sont l'écran)* | elles redescendent, A2 revient |
| **A4** | — | **rien.** Le mot est dit, il ne se reprend pas |
| **le poème** | — | — · exception nommée, voir plus bas |

**Un seul propriétaire du pointeur.** Deux écouteurs sur le même cadre se voleraient le
doigt : le cadre garde les siens, et il choisit la piste au **premier mouvement franc**, six
pixels — pas au `pointerdown`, où le sens n'est pas encore connu. Tant que la piste n'est
pas choisie, rien n'est capturé, rien n'est promu, et un tap qui tremble ne coûte donc pas
plus qu'avant. Chaque piste ne déplace ensuite que ce qui lui appartient — la pliure ses
deux couches, une couche qui monte la sienne seule. On ne dépasse jamais deux couches
composées ([fluidite.md](fluidite.md#les-couches-et-ce-quelles-coûtent)).

**Le seuil est absolu pour la pliure, relatif pour une couche qu'on rabat.** `--seuil` est
une **position** — 32 % de la hauteur — et c'est juste pour le dépliage : une feuille tirée
à plus d'un tiers est ouverte. Mais rabattre une couche posée, c'est franchir ce même point
par en dessous : il aurait fallu la traîner sur **68 %** de l'écran. Mesuré, un rabat de
500px sur 844 ne suffisait pas. Une couche qui monte est une feuille qu'on pousse, pas une
pliure qu'on tire : son seuil se compte **depuis là où elle est**, 32 % de course, et elle
descend. L'élan de 0,55 px/ms vaut pour les deux, sans changement.

**Le poème reste hors gestes**, et c'est la même exception que « un pli = un écran » : son
corps défile, le doigt lui appartient entièrement, et son « c'est lu ↑ » est **au bout du
texte**, là où la maquette B3 le met. On ne referme pas un poème en tirant, et on ne le
referme pas non plus en poussant.

**Le tap reste le chemin, jamais le seul chemin** — c'est la règle du bouton « déplier », et
elle vaut pour les deux gestes : « répondre » et « c'est lu » se touchent aussi.

### La traversée — 19/08/2026

Le troisième mouvement du produit, et le dernier : passer d'un côté à l'autre — les plis
reçus, l'atelier. Il n'existait pas, parce qu'il n'était pas possible : c'étaient deux
documents, et traverser rechargeait la page.

**Elle glisse, elle ne fond pas.** Un fondu dit « autre chose », un glissement dit « par
là » : ce qu'on quitte part d'un côté, ce qui arrive vient de l'autre, et **le retour défait
l'aller** — c'est ce qui fait qu'on sait d'où l'on vient. L'atelier entre par la droite,
comme la flèche du chemin qui y mène.

`--ouvre` et `--courbe`, les mêmes qu'au dépliage : le produit n'a qu'une durée de
déplacement et une courbe. Deux couches, et pas une de plus — le navigateur fabrique
l'image d'avant et celle d'après, et les compose lui-même. Sous
`prefers-reduced-motion`, les deux côtés se remplacent sans mouvement.

Elle n'a **pas** de repli : là où le navigateur ne sait pas faire, le changement se fait
quand même, sans glissement. Le produit ne dépend jamais d'un mouvement pour fonctionner.

Le premier des deux mouvements décoratifs est l'invite du volet : `translateY(-9px)` à 76 %
d'un cycle de 2,6 s. Le second est la respiration de C5, `2,4 s` en opacité, pendant que le
fichier d'un poème arrive. Elle **s'arrête** dès que le doigt touche — `animation: none`, et non
`animation-play-state: paused`, qui garderait la couche promue et en ferait quatre au lieu
de deux pendant le geste. La mesure et ce qu'elle coûte sont dans
[fluidite.md](fluidite.md#le-mouvement-décoratif).

**« ligne » porte deux sens, et les deux sont dans le lexique** : *la ligne* de saisie de
l'atelier, le mot qui remplace « champ » ; et *hors ligne*, l'écran du réseau coupé
([parcours.md](parcours.md#les-états)). Le second est un idiome entier, pas un emploi du
premier — on ne dit donc jamais « une ligne coupée » pour parler du réseau.

### Ce qui vit — 22/12/2026

La règle était « on n'anime pas pour animer », et elle a fait un produit juste et immobile. Elle
devient : **rien ne bouge avant le premier texte ni sous le doigt ; après, le pli est vivant.**

**Et le mouvement raconte.** Une seule histoire, dans l'ordre : une lettre arrive, elle rompt le
sceau, la page s'éveille, je lui parle et je signe, elle répond, la lettre rentre dans son
enveloppe, l'enveloppe se range.

| Temps | Ce qui se passe | Où |
|---|---|---|
| le poème voyage | l'enveloppe flotte, la route défile dessous | C5, `pli.css` |
| elle attend | le bouquet sort de l'enveloppe et prend le vent, quelques pétales passent | `bouquet.ts` |
| elle tire | les deux papiers s'écartent, le sceau se rompt ; **rien d'autre** | `geste.ts` |
| la page s'éveille | le soleil se lève derrière les collines, les fleurs poussent, la photo se développe | `vivant.css` |
| je parle | le prénom s'écrit, les mots arrivent au rythme du type, **la signature en dernier** | `vivant.ts` |
| elle lit | rafales de vent, lumière qui respire, vague, étoiles, nuages ; jamais synchronisés | `[data-vit]` |
| elle répond | son billet se détache, les deux autres se retirent | `scelle.css` |
| elle referme | la feuille rentre, le rabat descend, le sceau se pose, l'enveloppe se retourne, le timbre se colle | `monte.ts`, `scelle.css` |
| elle range | le timbre rejoint sa ligne au journal | `[data-traverse='ranger']` |
| je plie | l'inverse exact de son geste, puis le sceau | `atelier.css` |

**Chaque type a sa voix** : l'invitation arrive d'un pas vif, la pensée se pose mot à mot, le poème
vers à vers, le souvenir attend que la photo vienne. Au dix-huitième morceau, le reste arrive
d'un bloc : on lit, on n'attend pas.

**La fermeture se joue quand elle regarde.** Taper « oui » l'emmène dans WhatsApp : si la page
passe derrière avant la fin, la scène se rouvre et se rejoue à son retour.

`data-attend` tient tout replié jusqu'à l'ouverture ; une relecture ne rejoue rien. `transform`
et `opacity` seuls. Sous `prefers-reduced-motion`, tout est déjà posé et aucun pétale n'est semé.

Ce qui ne s'anime toujours pas : l'arrivée du premier texte.

## Accessibilité

Absente des prototypes, obligatoire dans le produit.

- **Une alternative au geste**, toujours : un `<button>` « déplier » atteignable au clavier
  qui pose `p = 1` directement.
- **`prefers-reduced-motion: reduce`** supprime l'invite du volet et ramène l'ouverture à 120 ms.
- **Le focus doit rester visible.** `all: unset` le supprime partout où il passe — les
  lignes de saisie, `.type`, `.depose`, `.passage`, `.conduite__retour`. Chacune reprend un
  filet framboise sur `:focus-visible`, et un conteneur qu'on ne peut pas atteindre au Tab n'en porte pas.
- Le texte reste sélectionnable et présent même si une animation échoue.

## Ton et vocabulaire

Le lexique est **normatif et fermé**. Un seul ajout depuis le design : **atelier**, le lieu
où je dépose — le mot « studio » est retiré partout.

**On dit** — déplier · déposer · répondre · refermer · un pli · le volet · la pliure ·
l'atelier · nº 014 · « pour toi seule » · « Un pli t'attend. », **dans
l'aperçu du lien et là seulement**.

**Le lexique fixe QUEL mot, pas À QUELLE FRÉQUENCE.** La nuance a coûté cher : le produit a
lu « on dit un pli » comme une obligation de le dire, et l'a dit **26 fois sur 187 mots** —
un mot sur sept, sous une marque qui l'écrit déjà sur chaque écran (compté le 19/08/2026).
La règle qui en sort : **la marque le dit, le texte dit « il »**. Le mot « pli » ne
s'écrit que là où la marque n'est pas — l'aperçu du lien, et la prose de `docs/`.

**On ne dit pas** — ouvrir · envoyer un message · créer · valider · champ · formulaire ·
compte · notification · erreur.

Français, minuscules, tutoiement, phrases courtes adressées à une personne. Pas
d'exclamation, pas d'emoji, pas de majuscule d'insistance.

**Une seule exception, nommée** : le message WhatsApp pré-rempli d'A3 porte un cœur
(« Oui, j'y serai ❤️ »). Il quitte le produit et s'affiche dans une conversation, où il
parle en son nom à elle et non dans la voix de l'interface. C'est le seul endroit — partout
ailleurs la règle tient.

**Pas d'icônes** — trois tracés inline, nommés et fermés : les deux flèches
([ressources.md](ressources.md#les-deux-flèches)), et le sceau.
