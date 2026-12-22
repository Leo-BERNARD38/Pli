# Appareils

## Deux appareils connus, et un troisième navigateur

| Qui | Appareil | Navigateur |
|---|---|---|
| elle | iPhone, iOS 26 | Safari 26 |
| moi | Android 16 | Chrome |
| — | les deux | **le navigateur intégré de WhatsApp** |

Les deux premières lignes étaient connues. **La troisième est celle qui décide de tout** :
un pli arrive par WhatsApp, et un lien tapé dans WhatsApp ne s'ouvre pas forcément dans
Safari. Les navigateurs intégrés aux applications sont cloisonnés — leur stockage n'est pas
celui du navigateur du système.

Ne pas cibler « le web » reste la bonne décision : toutes les API modernes sont disponibles
sans préfixe, sans polyfill, sans repli ([architecture.md](architecture.md#compatibilité)).
Ce qui change ici, c'est qu'il faut savoir **où** le produit s'exécute réellement.

## Le bac de stockage — la mesure qui manque

Son journal vit en `localStorage`. Trois bacs possibles, qui ne se parlent pas :

| Où le pli s'ouvre | Le journal s'écrit | Effacement à 7 jours | Écran d'accueil |
|---|---|---|---|
| Safari | bac de Safari | oui | possible |
| navigateur intégré de WhatsApp | bac de ce navigateur | oui, et sans exemption | impossible |
| l'app ajoutée à l'écran d'accueil | son propre bac | **non** — c'est l'exemption | déjà fait |

[architecture.md](architecture.md#le-journal-peut-être-effacé) pose l'ajout à l'écran
d'accueil comme le remède au plafond de sept jours de WebKit. Ce remède ne tient que si les
plis s'ouvrent **dans le même bac** que l'app installée — or, sur iOS, un lien tapé dans une
conversation n'ouvre jamais une app installée depuis l'écran d'accueil.

**Deux questions, une seule séance de mesure**, à faire avant de bâtir l'écran `#/installer` :

1. **Où un lien de WhatsApp s'ouvre-t-il sur son iPhone ?** Safari, ou le navigateur intégré ?
   Y a-t-il un réglage, et lequel est actif chez elle ?
2. **Le journal écrit depuis Safari est-il visible depuis l'app ajoutée à l'écran d'accueil ?**
   Ouvrir un pli dans Safari, ajouter à l'écran d'accueil, ouvrir l'app, regarder le journal.

Selon la réponse, l'écran `#/installer` change de sens — ou disparaît au profit d'un « ouvrir
dans Safari » et d'un export plus sérieux. Ce que l'installation apporte par ailleurs
(cadence, plein écran, écran de lancement) est dans [installation.md](installation.md).

Une atténuation existe déjà, et elle n'est pas rien : **le compteur des sept jours se remet à
zéro à chaque visite.** Le risque réel n'est pas le silence, c'est une dizaine de jours sans
un seul pli.

### Reconnaître un navigateur intégré

Sans prétendre à l'exactitude — c'est un indice, jamais une garantie :

- **iOS** : l'agent utilisateur d'un navigateur intégré ne porte pas `Version/… Safari/…`.
- **Android** : l'agent utilisateur porte `wv`.

Ce que ça autorise : une ligne discrète, une seule fois, « à ouvrir dans Safari pour garder
tes plis ». Ce que ça n'autorise pas : refuser d'afficher le pli. Le pli s'ouvre toujours,
partout.

## Les réglages de page

Un seul document depuis le 19/08/2026 ([architecture.md](architecture.md#une-seule-page)),
donc un seul jeu de réglages, pour les deux côtés :

```html
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1,
      user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" content="#FDEAE1">
```

`interactive-widget` ne sert que l'atelier — c'est le seul écran avec un clavier — et chez
elle il ne se voit jamais : aucun clavier n'y monte. Il vivait sur l'entrée de l'atelier, et
la fusion des deux documents l'a emporté avec elle ; `scripts/verifie.mjs` le redemande
maintenant à chaque relecture, parce qu'il n'y a plus qu'un endroit où il peut tomber.

| Réglage | Rôle |
|---|---|
| `viewport-fit=cover` + `env(safe-area-inset-*)` | encoche et barre d'accueil — portés par **la tête, le corps et l'invite du volet**, les seuls à toucher un bord. Quatre jetons dans `tokens.css`, remis à zéro dans `.mini` |
| `maximum-scale=1, user-scalable=no` | le produit n'a pas d'usage du zoom. Honoré par Chrome ; **iOS l'ignore depuis iOS 10** — chez elle c'est le `touch-action: none` du cadre, qui couvre maintenant tout l'écran, qui fait le travail |
| `interactive-widget=resizes-content` (pour l'atelier, écrit une fois) | le clavier **réduit la vue** au lieu de pousser la page. Chrome ≥ 108. `--vue-h` donne sa hauteur à l'écran, mais **ne rattrape pas** le déplacement de la vue : les deux vont ensemble, aucun ne remplace l'autre |
| `100dvh` et jamais `100vh` | `dvh` est la hauteur visible. Le pli ne défile jamais, donc la barre d'URL ne se rétracte pas et la valeur ne bouge pas — **à confirmer sur les deux téléphones**, navigateur intégré de WhatsApp compris : c'est une déduction, pas une mesure |
| `-webkit-text-size-adjust: 100%` | iOS regrossit le texte à la rotation sans ça |
| `-webkit-tap-highlight-color: transparent` | le rectangle gris au tap n'existe pas dans ce produit |
| `touch-action: manipulation` sur les actions | supprime l'attente du double-tap |
| `color-scheme: light` | Pli a ses encres ; il n'a pas de thème sombre |
| `overscroll-behavior: none` | le « tirer pour rafraîchir » de Chrome ([fluidite.md](fluidite.md#les-entrées)) |

Le pli **est** l'écran : il touche les quatre bords, et il n'y a plus de plateau autour de
lui. L'encoche le concerne donc, et la règle est simple — **le fond va jusqu'au bord, seul le
texte se retire**. 360 × 780 reste la proportion de référence : celle où les plafonds du
papier se mesurent, et celle que `.mini` continue de montrer.

## L'atelier, sur mon téléphone

C'est le seul endroit avec un clavier, donc le seul avec des pièges de saisie.

- `inputmode` et `enterkeyhint` sur chaque champ — la touche de validation doit dire ce
  qu'elle fait.
- `autocapitalize="sentences"`, `autocorrect` laissé actif : j'écris du français.
- **Le clavier réduit la vue**, il ne remonte pas la page. `interactive-widget=resizes-content`
  l'empêche de remonter ; `src/atelier/vue.ts` suit `visualViewport` et écrit `--vue-h` sur
  les écrans, ce qui leur donne la hauteur qui reste. **Il faut les deux, et dans cet
  ordre** : la hauteur seule rétrécit l'écran sur une vue déjà déplacée, et l'atelier part
  alors hors de l'écran par le haut — mesuré le 23/08/2026, sur Android, à la première ligne
  prise. L'écran défile sous une action collée en bas : une action qu'on ne voit pas n'existe
  pas. C'est le seul cas du produit où la hauteur visible n'est pas la hauteur de la fenêtre.
- **Safari ne connaît pas `interactive-widget`**, et `--vue-h` seule ne suffit donc pas là-bas.
  L'atelier ne se voit que sur mon Android : le manque est nommé, pas réparé.
- Aucun `autocomplete` : rien de ce que j'écris ne ressemble à un formulaire.

## Le bureau

E1, 1440 × 900, pour moi seulement ([parcours.md](parcours.md)). Les événements pointeur
couvrent la souris sans une ligne de plus, et le chemin clavier reste celui de tout le monde
— c'est déjà l'alternative obligatoire au geste
([design-system.md](design-system.md#accessibilité)).

Pas de desktop **pour elle** : le pli est pensé pour un écran tenu à la main.

## La séance de test, appareil par appareil

À faire une fois au jalon 1, puis à chaque fin de jalon.

**Sur son iPhone**, en partant d'un lien reçu dans WhatsApp — jamais d'une URL tapée :

- [ ] où le lien s'ouvre : Safari, ou navigateur intégré
- [ ] le texte d'A1 arrive en moins d'une seconde, cache vide
- [ ] dix dépliages d'affilée, aucun accroc ([fluidite.md](fluidite.md#comment-on-mesure))
- [ ] le journal survit à la fermeture de l'onglet, puis à un redémarrage
- [ ] le passage vers WhatsApp, et le retour : A4 est toujours là
   ([partage.md](partage.md#le-retour))
- [ ] ajout à l'écran d'accueil, puis journal encore visible ?
      ([installation.md](installation.md#vérifier-une-installation))
- [ ] navigation privée : le pli s'affiche, il n'est simplement pas archivé

**Sur mon Android** :

- [ ] la vignette d'aperçu apparaît avant l'envoi ([partage.md](partage.md#vérifier-un-aperçu))
- [ ] le geste tient la cadence de la dalle
- [ ] l'atelier au clavier : les trois lignes se saisissent sans que le champ se cache
- [ ] partage natif et copie du lien, tous les deux
- [ ] le lien le plus long autorisé arrive entier chez elle
   ([architecture.md](architecture.md#la-longueur-du-lien))

**Jamais sur un émulateur.** Le grain, le coût des couches et le comportement du clavier n'y
ressemblent à rien.
