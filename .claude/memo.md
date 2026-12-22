# La fiche — tout ce qui se cite, sur une page

`docs/` fait foi. Cette fiche ne le remplace pas : elle **recopie les valeurs déjà tranchées**
pour qu'on n'ouvre pas quatre documents afin d'en citer une. Chaque bloc dit d'où il vient.
Quand la fiche ne répond pas, on ouvre le document nommé — et **seulement celui-là**.

Si une valeur d'ici contredit `docs/`, c'est `docs/` qui gagne et la fiche qui se corrige,
dans le même commit.

## Les cinq règles (design-system.md)

1. **Un pli = un écran.** Jamais de défilement dans un pli — **sauf le poème**, seul
   contenu long du produit, qui se lit d'un bout à l'autre (exception nommée, 19/08/2026).
2. **Le framboise est l'action** (le jeton reste `--carmin`), et les titres.
3. **La pliure est physique.** Elle suit le doigt, résiste dans le mauvais sens, retombe.
4. **Le papier découle du type**, jamais un choix offert au dépôt.
5. **Rien à signer.** Pas de compte, pas de notification, pas de brouillon nommé.

## Le lexique — fermé et normatif (design-system.md#ton-et-vocabulaire)

**On dit** — déplier · déposer · répondre · refermer · un pli · le volet · la pliure ·
l'atelier · nº 014 · « pour toi seule » · « Un pli t'attend. », **dans
l'aperçu du lien et là seulement**.

**Le lexique fixe quel mot, pas à quelle fréquence.** La marque écrit « Pli » sur chaque
écran : le texte, lui, dit **« il »**. Le mot ne s'écrit que là où la marque n'est pas
(19/08/2026 — il était à 26 occurrences sur 187 mots visibles, il en reste 2).

**On ne dit pas** — ouvrir · envoyer un message · créer · valider · champ · formulaire ·
compte · notification · erreur · studio · créateur · carte · expiré.

**« ligne » a deux sens, et les deux sont bons** : *la ligne* de saisie de l'atelier, qui
remplace « champ » ; et *hors ligne*, l'écran du réseau coupé. Le second est un idiome, pas
un emploi du premier.

La règle vaut **aussi pour les noms du code**. Français, minuscules, tutoiement, phrases
courtes. Pas d'exclamation, pas d'emoji — seule exception nommée, le cœur du message WhatsApp
d'A3. Étiquettes en minuscules, dans le code comme à l'écran.

`scripts/verifie.mjs` contrôle tout ce paragraphe. Ne pas le refaire à la main.

**Une règle de cascade, apprise trois fois** : le calcul de spécificité d'une feuille ne vaut
qu'à l'intérieur d'elle. `atelier.css` charge après `pli.css`, donc à spécificité égale c'est
l'ordre qui tranche — et il a déjà mangé le filet de focus de l'atelier, le D3 en crème sur
crème, et les vignettes de la pensée et du poème. **Deux classes, et l'ordre ne décide plus.**

## Le gabarit (design-system.md#le-gabarit)

```
le cadre         remplit le viewport — 100 % × 100dvh, ni coin ni ombre
360 × 780        PROPORTION de référence : la composition s'y mesure, et .mini la montre
--marge  26px    seul retrait horizontal, PLUS l'encoche de l'appareil
--pliure 34%     hauteur du volet fermé, en bas
tête    padding 34px + encoche, 26px + encoche, 0
corps   flex:1, padding 0 26px 30px + encoche, contenu ALIGNÉ EN BAS
        deux exceptions : en haut et défilant (poème) · centré (C5)
volet   34 % de la hauteur, l'enveloppe rose et son rabat en V
```

Le fond va jusqu'au bord, seul le texte se retire. Quatre jetons — `--encoche-haut`,
`--encoche-bas`, `--encoche-gauche`, `--encoche-droite` — et deux marges dérivées,
`--marge-gauche` et `--marge-droite`. Remis à zéro dans `.mini` : un aperçu montre le
gabarit, pas un appareil.

Un titre, une voix, jusqu'à trois faits, une action. Au-delà, c'est un autre type de pli.

## Les encres (design-system.md) — refaites le 22/12/2026

| Jeton | Valeur |
|---|---|
| `--creme` · `--sable` | `#FFFAF5` · `#FDEAE1` (aussi `theme-color`) |
| `--encre` | `#4A2634`, une prune — **aucun noir nulle part** |
| `--carmin` | `#B52B50`, framboise |
| `--rose` · `--peche` · `--lilas` | `#F7B7B8` · `#FFDCCB` · `#E2D3EE` |
| `--cire` | `#C43F60` |

## La typographie (design-system.md)

Titre **Fraunces 600** (84 / 58 / 54 / 48 / 46), voix **Newsreader ital. 300** (36 / 31 / 29 / 23),
main **Caveat 600** (la marque 46, les étiquettes 20 à 29). Aucune capitale forcée. A1 n'appelle que
Caveat et Newsreader. `font-display: block`, jamais `swap`.

## Les images et ce qui vit

Des aquarelles en couches, écrites par `scripts/peintures.mjs`. inv : le pré et deux bouquets · pen :
le ciel et deux nuages · sou : la photo scotchée · poe : la branche. `data-attend` tient replié,
`data-vit` anime, `data-tire` arrête. Pétales : 4 au repos, 20 à l'ouverture et à
l'envoi, 30 au « oui », jamais de cœur. **Deux prénoms** : `d` commence la lettre, `s` la signe, le
sceau porte l'initiale de `s`. Refermé, un pli est une enveloppe à son nom, timbrée. `--eclot` pour ce qui pousse, sans jamais de rebond, `--courbe` pour les feuilles.

**Les quatre types ont une action en bas d'A2** : « répondre ↑ » pour l'invitation, « c'est lu ↑ »
pour les autres, qui fait monter A5. Sur A1 le titre est commun, la promesse suit le type, et
**aucune image n'est demandée avant le texte**.

## Le geste (design-system.md, fluidite.md)

| Réglage | Valeur |
|---|---|
| ouverture | `700 ms` au doigt, `980 ms` au bouton ; une couche qui monte, `460 ms` |
| retour | `340 ms` |
| seuil | `32 %` de la hauteur |
| élan | `0,55 px/ms` — mesuré entre deux **images**, pas deux événements |
| caoutchouc | `0,1` |
| entrée | `9 %` |
| courbe | `cubic-bezier(.32,.72,0,1)` — le jeton s'appelle `--courbe` |
| invite du volet | `translateY(-9px)`, `2,6 s` — **arrêtée** au toucher, pas mise en pause |
| `prefers-reduced-motion` | pas d'invite, ouverture à `120 ms`, pas de respiration sur C5, aucun écran ne se pose |

**Une seule page**, `#/atelier` est une route ; son code est demandé à la première visite
(22/12/2026). Pas d'`import()` dans `src/atelier/`. La traversée **glisse**.

**Deux gestes depuis le 19/08/2026, et un seul principe** — le sens dit ce que le doigt
fait. Vers le haut, l'action que l'écran dessine avec sa flèche : A1 se déplie, A2 fait
monter A3 ou A5. Vers le bas, on revient d'un cran : A3 et A5 redescendent, A2 se referme.
**A4 ne se rabat pas** — le mot est dit. **Le poème reste hors gestes**, exception nommée.
La piste se choisit au premier mouvement franc (**6px**), jamais au `pointerdown` : le sens
n'y est pas connu, et un tap ne doit rien promouvoir. **Le seuil est absolu pour la pliure,
relatif pour une couche qu'on rabat** — sinon il aurait fallu la traîner sur 68 % de l'écran
(mesuré). Une seule couche promue pendant un rabat, deux pendant un dépliage.

**Rien ne bouge avant le premier texte ni sous le doigt ; après, le pli est vivant**
(22/12/2026). `transform` et `opacity` seuls.

**Une durée CSS relue en JS se convertit, elle ne se `parseFloat` pas.** Le minifieur du
build réécrit `460ms` en `.46s` : `parseFloat` en tire 0,46, et le dépliage a claqué en une
image pendant tout le jalon 2 (19/08/2026, `geste.ts`). Les réglages sans unité — `--seuil`,
`--elan`, `--caoutchouc`, `--entree` — sont hors d'atteinte.

Le seul chemin autorisé :

```
pointerdown → mémoriser y0 et p0, capturer le pointeur, couper les transitions,
              UNE seule lecture de géométrie
pointermove → p = p0 + (y0 - y) / hauteur ; caoutchouc ×0.1 hors [0,1] ; rien d'autre
rAF         → dessus.transform  = translate3d(0, -p*h, 0)
              dessous.transform = translate3d(0, (1-p)*0.09*h, 0)
pointerup   → valide = v > 0.55 ? false : (v < -0.55 || p > 0.32)
transitionend → retirer will-change, PUIS écrire le journal
```

Budget : **≤ 4 ms de fil principal par image** (120 Hz = 8,3 ms). Du `pointerdown` à la fin
de la transition, le fil principal ne fait **rien d'autre** que déplacer **trois couches** : la lettre, l'enveloppe, la page.

## Le chargement (chargement.md, hebergement.md)

- **A1 en 3 requêtes** : le document et deux polices préchargées (45,9 ko). **Aucune image.**
- Vague 1 **≤ 17 408 octets gzip**, le build échoue au-delà. Mesuré le 22/12/2026 : **16 164**.

- Un `#p=` lance son `fetch` **en toute première instruction**.
- Budgets comptés **en gzip** (Pages ne sert pas de brotli) et **cache vide**
  (`max-age=600` : chaque visite est presque froide).
- Un pli ne charge que les images de son type : 73 à 250 ko.

## Le journal et la réponse (donnees.md, parcours.md)

| Clé | Où | Quoi |
|---|---|---|
| `pli.v1.journal` | son téléphone | `{ h, c, deplieLe, reponse? }`, du plus récent au plus ancien |
| `pli.v1.reglages` · `pli.v1.compteur` · `pli.v1.deposes` · `pli.v1.brouillon` · `pli.v1.seuil` | mon téléphone | le tiroir, et rien de commun avec son journal |

**Le relais est rouvert** (19/08/2026) : chacun a les deux entrées sur son téléphone. C1
finit par « l'atelier → », l'établi commence par « ← reçus ». **Rien ne se synchronise pour
autant** — deux `localStorage`, deux bundles, aucun compte, et le seuil tient toujours la
porte de l'atelier. 
Le compteur se cale sur l'index des poèmes quand on choisit le papier du poème, et **ne recule jamais** : un
poème écrit hors atelier consomme un numéro que le tiroir ignore.

`h` est un **sha-256 tronqué à 8 octets** du payload — 16 signes hexadécimaux. Le
dédoublonnage se fait sur `h`, **jamais sur `n`**. Son journal passe par `journal.ts`, mon
tiroir par `tiroir.ts`, et rien d'autre ne touche le stockage.

Le seuil de l'atelier : les chiffres seuls dans l'ordre tapé, préfixés de `pli.seuil.`,
sha-256 **complet** en hexadécimal, comparé à la constante du bundle. La normalisation est
la seule tolérance offerte.

Les trois mots d'A3, et ce qui part dans la conversation :

| Elle lit | Noté | Le message |
|---|---|---|
| oui, j'y serai | `Oui` | `Oui, j'y serai ❤️` |
| peut-être | `Peut-être` | `Peut-être…` |
| je ne peux pas | `Non` | `Je ne peux pas` |

`https://wa.me/<w>?text=…`, et `whatsapp://send?text=…` sans `w`. L'ordre ne change pas :
**noter, afficher A4, puis ouvrir WhatsApp.** Le cœur est la seule exception à « pas
d'emoji », et A4 n'affirme rien : rien ne garantit qu'elle a appuyé sur envoyer.

## Ce qui ne se devine pas

Quatre mesures restent ouvertes (`docs/README.md#les-mesures-à-faire-avant-de-sengager`) :
plafond de longueur d'URL, survie de `localStorage`, bac de stockage du navigateur WhatsApp,
journal partagé ou non avec l'app installée. **Aucune ne se simule.** Si une tâche en dépend,
on fait tout le reste et on le dit.

## Où aller quand la fiche ne suffit pas

| Question | Le seul document à ouvrir |
|---|---|
| ce qui a changé depuis les maquettes | `docs/integration.md` |
| l'enchaînement d'un écran | `docs/parcours.md` |
| le geste, la cadence | `docs/fluidite.md` |
| ce qui se charge, et quand | `docs/chargement.md` |
| le format d'un lien, le journal | `docs/donnees.md` |
| ce qui a été tranché en construisant | `.claude/decisions.md` |
