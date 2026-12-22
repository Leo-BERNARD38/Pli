# Parcours

Les codes d'écran (A1, C3, D2…) sont ceux de l'inventaire du design —
[design/handoff/index.html](../design/handoff/index.html). Ce document dit ce qu'ils
enchaînent, ce qui les déclenche, et ce qui se range où.

---

# 1. Elle — `leo-bernard38.github.io/Pli/`

```
             lien reçu par WhatsApp
                      │
                      ▼
              décoder le payload ──── échec ──▶ C4  lien abîmé
                      │
              (poème) fetch ──────── échec ──▶ C4
                 │ C5 le pli arrive
                      ▼
              déjà déplié ? ──── oui ──▶ C3  refermé ──▶ le journal
                      │ non
                      ▼
                 A1  l'attente
                      │  ⟵ le geste : tirer la pliure vers le haut
                      ▼
              ✎ écrire au journal
                      │
                      ▼
                 A2  la découverte        (selon le type)
                      │
          invitation  │  pensée · poème · souvenir
                      │  « répondre ↑ »   │  « c'est lu ↑ »
                      ▼                   ▼
                 A3  la réponse      A5  la fermeture ──▶ « tes plis ↑ »
                      │  un mot choisi
                      ▼
              ✎ noter la réponse   ──▶ ouvrir WhatsApp pré-rempli
                      │
                      ▼
                 A4  le mot          ──▶ « tes plis ↑ »
```

## L'arrivée

À l'ouverture du lien, dans cet ordre :

1. **Décoder.** `#c=` se décode sur place. `#p=` demande un `fetch` — c'est le seul cas
   où **C5** s'affiche, et le seul qui exige le réseau. Un décodage qui échoue, ou un
   fichier introuvable, donnent **C4** ; un réseau coupé donne l'écran **hors ligne**, qui
   propose « réessayer ».
2. **Chercher dans le journal**, sur l'empreinte du payload — jamais sur le numéro
   (voir [donnees.md](donnees.md#4-son-journal)). Trouvé et déjà déplié → **C3**.
3. Sinon → **A1**.

**Rien n'est consommé à l'arrivée.** L'entrée du journal ne s'écrit qu'au dépliage validé.
Si elle ferme l'onglet sur A1, le pli l'attend toujours. C'est elle qui ouvre, pas le lien
qui s'ouvre.

## A1 · l'attente

Commune aux quatre types ; seule la promesse change. **C'est une lettre** : son prénom, la voix, la
promesse, le mien, et l'enveloppe rose scellée à mon initiale. Le type et le numéro sont dans la tête.

**Le fond est le papier crème, et A1 ne porte aucune image** — c'est ce que la maquette
montre, et c'est la raison d'être de cet écran : il doit se peindre avant tout le reste. Le
rideau y a vécu du jalon 2 au 19/08/2026 ; il coûtait 614 ko préchargés en même temps que
les trois polices que le texte, lui, attend vraiment
([.claude/decisions.md](../.claude/decisions.md),
[chargement.md](chargement.md#vague-2--ce-qui-est-préchargé-et-rien-dautre)). Les peintures
commencent à A2, quand le pli est ouvert.

Le titre est commun — **« Il n'attendait que toi. »** — et la promesse suit le type.

Il a dit « Un pli t'attend. » du jalon 2 au 19/08/2026, et cette phrase-là n'a pas disparu :
elle est passée **dans l'aperçu du lien** ([partage.md](partage.md)), le seul endroit où la
marque n'est pas à l'écran et où le mot « pli » gagne donc sa place. Sur A1 elle disait au
lecteur le nom du produit, écrit trois centimètres au-dessus, et le titre ne s'adressait pas
à elle. La phrase de la maquette, « Il ne se lira qu'une fois », est fausse depuis que le
journal existe :

| Type | La promesse |
|---|---|
| invitation | Il ne s'ouvre qu'une fois. Ensuite il est à toi. |
| pensée | Rien à répondre. Lis-la où tu veux. |
| poème | Prends ton temps. Celui-là se lit lentement. |
| souvenir | Une image, une ligne. Tu sauras tout de suite. |

Elles viennent des écrans d'attente du design — A1 et B0a-c — débarrassées de ce qu'elles
comptaient : une maquette sait qu'il y a quatre strophes, un gabarit ne le sait pas. **Aucune
ne chiffre**, et la pensée pas davantage que les autres : son plafond est en signes, pas en
lignes ([donnees.md](donnees.md#ce-que-le-papier-peut-porter--mesuré-pas-estimé)), et « deux lignes au plus »
en laisse parfois une seule. Une
promesse dit ce qui attend et ce qu'on attend d'elle, **jamais ce que le pli contient** — le
rideau ne dit rien du contenu, elle non plus.

Celle de l'invitation est **écrite en dur dans le document** : c'est elle qui se peint avant
le décodage, et les trois autres la remplacent quand le lien a livré son type, dans la même
frame que le numéro et la signature. Ce que le document pèse est mesuré à chaque build, et
le build échoue au-dessus du plafond ([chargement.md](chargement.md#le-budget-écran-par-écran)).

## Le dépliage

Le geste, ses réglages et son algorithme sont dans
[design-system.md](design-system.md#le-mouvement). Ce qui relève du parcours :

- **Franchir le seuil écrit l'entrée au journal.** Un seul point d'écriture, un seul moment.
- L'échec du dépliage ne fait rien : la feuille retombe, le pli reste intact.
- **Une alternative existe toujours.** Un `<button>` « déplier » atteignable au clavier pose
  `p = 1` directement. Le geste est le chemin, jamais le seul chemin.

**Le dépliage n'est plus le seul geste** (19/08/2026). Le sens dit ce que le doigt fait :
vers le haut, l'action que l'écran dessine avec sa flèche — A2 fait monter A3 ou A5 ; vers
le bas, on revient d'un cran — A3 et A5 redescendent, A2 se referme. A4 ne se rabat pas : le
mot est dit. Le poème reste hors gestes. Le détail et les seuils sont dans
[design-system.md](design-system.md#le-sens-dit-ce-que-le-doigt-fait--19082026).

## A2 · la découverte

La composition suit le type — le papier, l'image et la présence d'une action en découlent.

| Type | Composition | Action en bas |
|---|---|---|
| invitation | le pré en haut, titre, voix, et le billet : quand, où | « répondre ↑ » |
| pensée | une phrase sur le ciel | « c'est lu ↑ » |
| poème | le texte entier, sous une branche fleurie — il défile | « c'est lu ↑ » |
| souvenir | une photo scotchée, son titre, une ligne | « c'est lu ↑ » |

**Les quatre types ont une action, depuis le 19/08/2026.** Les trois qui n'appellent pas de
réponse n'avaient rien : le parcours s'arrêtait là, et la marque en haut à gauche était la
seule sortie. C'était trop discret pour être trouvé. La maquette, elle, dessinait bien un
pied de page sur **B1**, **B3** et **B4** — un filet, un état à gauche, « tes plis ↑ » à
droite — et cet écart n'avait jamais été relevé
([integration.md](integration.md#les-maquettes-que-le-handoff-navait-pas-transportées)).

Le produit lui donne un écran plutôt qu'un pied : « c'est lu ↑ » fait monter **A5**.

**Le poème défile, et il est le seul.** C'est l'exception nommée à la première des cinq
règles (design-system.md#les-cinq-règles) : un poème est le seul contenu long du produit, il
se lit d'un bout à l'autre, dans l'ordre du fichier. Les strophes se suivent, séparées par un
blanc — la ligne vide de la source. Il n'y a ni pagination, ni « la suite ↑ », ni second
geste : le dépliage ouvre le pli, et ensuite c'est le pouce qui lit.

Le geste rend donc le doigt au corps une fois le poème ouvert, et on ne referme pas un poème
en tirant. Son « c'est lu ↑ » est **au bout du texte**, sous la dernière strophe : c'est là
qu'on arrive quand on a fini de lire, et c'est ce que la maquette B3 montre
(« fin · nº 011 · tes plis ↑ »).

**La marque « Pli » en haut à gauche mène au journal**, sur A2 comme partout ailleurs. Elle
reste le raccourci discret que le brief demandait ; elle n'est plus le dernier recours.

## A5 · la fermeture — les trois types sans réponse

Elle monte quand « c'est lu » est touché, du bas, comme A3 et A4 : c'est la même couche.

Sur l'aube, la composition d'A4 : le pli qui se referme et se retourne sur son nom. La tête porte l'étiquette du type, comme C3,
puis le titre, une voix, et l'action :

> **refermé**
> *Il est à toi, b.*
> « tes plis ↑ »

**Elle ne note rien et ne ferme rien pour de bon.** Le dépliage est déjà au journal depuis le
seuil, et le pli reste relisible : c'est un écran de sortie, pas un état de plus. Il n'entre
donc pas dans le tableau des états plus bas.

## La relecture d'un pli — sa sortie

Un pli relu depuis le journal n'a ni geste ni couche qui monte : ni A3, ni A5. L'action d'A2
s'en va donc — « répondre » parce qu'on ne répond pas deux fois, « c'est lu » parce qu'elle
ne mène nulle part ici — et elle est **remplacée par « tes plis ↑ »**, jamais seulement
retirée. Retirée seule, elle laissait un écran relu sans aucune sortie visible, sur les
quatre types.

## A3 · la réponse — invitation seulement

Trois mots, un seul tap : *oui, j'y serai* · *peut-être* · *je ne peux pas*.

**La ligne libre se tape dans WhatsApp**, pas ici — l'écran le dit (« un mot suffit · le
reste, tu l'écriras toi-même ») et le message part avec son curseur au bout. Le
produit n'a pas de ligne de saisie sur A3, et n'en aura pas : ce serait un second choix sur
un écran qui n'en veut qu'un, et une chose de plus à écrire avant de répondre. Le champ
`ligne` du journal existe donc, et **vaut toujours `null`** — voir
[donnees.md](donnees.md#4-son-journal).

Au tap, dans cet ordre :

1. La réponse est notée dans son journal.
2. **A4 s'affiche.**
3. WhatsApp s'ouvre, message déjà écrit — `wa.me/<w>?text=…`, le numéro venant du payload.

L'ordre compte : WhatsApp quitte la page, et A4 doit être là au retour.

## A4 · le mot

Le mot choisi, en très grand, sous le pli qui se referme : la feuille rentre, le sceau se pose,
l'enveloppe se retourne sur son nom et le timbre se colle. Deux corrections à la maquette :

- **La phrase « C'est parti chez a. » est fausse** et doit disparaître : rien ne garantit
  qu'elle a appuyé sur envoyer dans WhatsApp. On affiche son mot, on n'affirme rien.
- **« écrire à ton tour ↑ » devient « tes plis ↑ ».** Elle n'a pas d'atelier ; le relais
  n'existe pas dans un produit à deux. La composition ne change pas, la destination si.

## Le journal — `leo-bernard38.github.io/Pli/#/`

La racine mène au journal. Vide au départ : tant qu'elle n'a rien reçu, il n'y a rien —
et cet écran vide montre le ciel de la pensée.

Aucun mot secret, aucun seuil. Il se lit comme un sommaire de revue, pas comme un fil.
Depuis une entrée, elle relit le pli entier — et c'est le seul chemin vers **C2**, le rappel
d'une invitation à laquelle elle a déjà répondu.

**En bas, une ligne discrète mène à l'atelier — « l'atelier → ».** C'est le relais, et il est
rouvert depuis le 19/08/2026 : le design le demandait (« écrire à ton tour ↑ », canevas
« A4 · le relais »), `docs/` l'avait fermé. Elle a un atelier — le même, sur son téléphone,
derrière le même seuil. Ce qui ne change pas : rien ne se synchronise, son journal est à
elle, le mien est à moi, et l'atelier ne se charge que si elle touche la ligne.

Elle est là **aussi quand le journal est vide** : c'est le seul écran qu'elle verra tant
qu'elle n'a rien reçu, et déposer ne demande pas d'avoir reçu.

Le libellé dit « l'atelier » et non « déposer un pli » : le mot « pli » ne s'écrit pas là où
la marque est, et elle est juste au-dessus, avec « tes plis » en face d'elle
([design-system.md](design-system.md#ton-et-vocabulaire)). Il nomme sa destination, comme
« les plis reçus » nomme la sienne de l'autre côté.

## Les états

| Code | Quand | Papier |
|---|---|---|
| **C1** | le journal, y compris vide — et il mène à l'atelier | crème |
| **C2** | relecture d'une invitation déjà répondue — depuis le journal, ou au retour de WhatsApp | crème |
| **C3** | lien déjà déplié — mène au journal | aube |
| **C4** | payload illisible, ou fichier de poème **introuvable** | crème |
| **hors ligne** | le réseau a lâché — **poème uniquement** | crème |
| **C5** | attente du fichier — **poème uniquement** | aube, une enveloppe qui voyage |

**Hors ligne n'est pas introuvable.** C4 confondait les deux, et ce sont deux choses
opposées : un fichier absent est définitif, un réseau coupé passe. Le second porte donc son
propre écran et une action, « réessayer » — dire « lien abîmé » à quelqu'un dont le pli
l'attend serait un mensonge. La distinction se fait sur ce que le `fetch` a fait : seul
celui qui **lève** est un réseau coupé ; une réponse qui arrive et dit non — 404 — est un
fichier qu'on n'a pas, et le réseau a marché.

**C2 est un rappel, pas le pli.** Sa maquette (`design/canevas/`) en fait un écran de
synthèse, et c'est ce qu'on suit : ce qu'elle a répondu, quand, la griffe, et les faits —
le jour, l'heure, le lieu. Le pli entier est à un tap, sous « le relire », et c'est là
seulement que le mot remplace « répondre » : on ne répond pas deux fois. Trois écarts à cette
maquette :

- elle écrit « réponse envoyée le … ». **On n'affirme pas** : rien ne garantit qu'elle a
  appuyé sur envoyer, c'est la correction d'A4. Le journal sait quand elle a répondu, pas ce
  que WhatsApp en a fait ;
- elle porte deux actions. Une seule par écran — la marque mène déjà au journal ;
- sa phrase « Le pli reste lisible. Onze jours. » promet une durée que **la mesure 2** n'a pas
  rendue. Elle n'est pas reprise.

**C4 n'est plus « lien mort ».** Il n'y a plus d'expiration ; le cas réel est le lien
tronqué par l'application de messagerie. Le message le dit et propose de me le redemander.

---

# 2. Moi — `leo-bernard38.github.io/Pli/#/atelier`

```
  D0  le seuil ──▶ D4  les réglages ──▶  L'ÉTABLI  ◀──▶  D5  les déposés
  (une seule fois)  (au premier passage,   │
                     puis à la demande)    écrire ─▶ déposer ─▶ envoyer
```

**Refait le 22/12/2026.** Les trois questions (D1 le type, D2 les textes, D3 le lien, et D2p pour
le poème) obligeaient à imaginer le pli pendant qu'on le remplissait. Il n'y a plus qu'un écran,
et on écrit **directement sur le papier** qu'elle recevra.

L'atelier est une route de la page unique ; son code n'arrive qu'à la première visite
([architecture.md](architecture.md#une-seule-page)). Ce qui est écrit est gardé à mesure : fermer
l'onglet au milieu d'une phrase ne la perd pas ([donnees.md](donnees.md#5-mon-historique)).

## D0 · le seuil

Une seule fois, puis mémorisé. Une question, une ligne :

> **Depuis quand ?**
> `jj/mm/aaaa`

Faux → la ligne se vide, « Pas celle-là. Essaie encore. » Le contrôle compare une empreinte,
jamais la date en clair ([architecture.md](architecture.md#le-seuil-de-latelier)).

## L'établi

Trois temps, dans la même page. Le papier ne quitte jamais l'écran.

| Temps | Le papier | Le bas de l'écran |
|---|---|---|
| **écrire** | le vrai pli, à l'échelle | les quatre types, « déposer ↑ » |
| **la plume** | il s'approche, la ligne en cours reste au-dessus du clavier | la ligne, ce qui reste de place, « suivant → » ; pour le jour, trois propositions |
| **plié** | il se replie en enveloppe et le sceau se pose | « envoyer → », « copier le lien » |

- **Le pli montré est le sien**, construit par le même code qu'A2 : même titre à la même taille.
- **Toucher n'importe où prend la plume** sur la ligne la plus proche.
- **Changer de type garde les mots** qui existent dans les deux.
- **« déposer » ne se grise jamais.** S'il manque quelque chose, il le dit et y amène la plume.
- Le compte de signes n'apparaît qu'à l'approche du plafond — ce que le papier peut tenir
  ([donnees.md](donnees.md#ce-que-le-papier-peut-porter--mesuré-pas-estimé)).
- **Plié, il se touche pour se relire**, et « ← modifier » rend la plume. Le numéro n'est noté
  qu'à l'envoi ou à la copie : un pli replié et corrigé n'en consomme pas.
- **« Il est parti » n'est dit que si le partage a abouti.** Sans partage natif, une seule
  action : copier.
- L'invitation demande le numéro de réponse ; s'il manque, l'établi mène aux réglages.

**Le poème** ne s'écrit pas ici : son papier montre la liste de ceux qui sont déposés, lue dans
l'index. Trois états — la liste ; « aucun poème encore », qui est un fait ; « pas de réseau »,
qui passe. Le choisir ne note aucun dépôt et n'avance pas le compteur ; c'est l'index qui le cale
([donnees.md](donnees.md#lindex)).

## D4 · les réglages

Quatre lignes : son prénom (`d`), le mien (`s`), le numéro de réponse (`w`), le prochain numéro (`n`).
Toucher un prénom sur le papier y mène. Rien ne se dépose sans les deux prénoms. Elles se
gardent à mesure. Rien n'entre dans le dépôt : elles vivent dans `pli.v1.reglages`, sur mon
téléphone.

## D5 · les déposés

La grammaire du sommaire de C1 : la vignette, ce qui est écrit, « déposé hier ». En toucher un le
remet sur l'établi, plié, prêt à repartir **à l'identique** — sans réencoder, sans noter un dépôt,
sans avancer le compteur. Une ligne devenue illisible s'en va seule.

## E1 · l'atelier au bureau

Le même établi : la table prend la largeur, les commandes gardent une colonne de 480. Le pli lu
au bureau garde, lui, une largeur de téléphone.

## Le poème, hors atelier

```
  plis-source/015.md   ──▶  plier.bat / plier.sh  ──▶  public/plis/015-vhtq.txt
   écrit à la main                                     public/plis/index
                                                       ↓
                                        stdout : nº 015 → leo-bernard38.github.io/Pli/#p=015-vhtq
```

J'écris le poème à mon bureau, dans un `.md` à front-matter. **Une ligne vide sépare deux
strophes**, et c'est toute la syntaxe. Elles se suivent à la lecture : le poème défile, il
ne pagine pas ([design-system.md](design-system.md#les-cinq-règles)). La moulinette encode,
met l'index à jour et m'imprime le lien fini. Je pousse. Le contrat complet est dans
[donnees.md](donnees.md#3-le-poème).

---

# 3. Ce qui n'est pas encore maquetté

À produire avant le développement des écrans concernés.

| Écran | Pourquoi il manque |
|---|---|
| **`#/installer`** | Nouveau, et il porte la survie du journal — voir [architecture.md](architecture.md#le-journal-peut-être-effacé) |

**Corrigé le 19/08/2026 : quatre lignes sont sorties de ce tableau.** **C2, C3, C4, C5**,
**B0a-c** et **B2 · B3** y figuraient comme « inventoriés, jamais dessinés » ; ils **sont
dessinés**, dans les canevas du projet design que `design/handoff/` n'avait pas transportés.
Les écrans concernés ont donc été codés d'après cette liste, c'est-à-dire sans leur maquette.
Ce qu'elles montrent, et ce que le produit en retient, est relevé dans
[integration.md](integration.md#les-maquettes-que-le-handoff-navait-pas-transportées).
