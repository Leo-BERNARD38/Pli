// Le lecteur — ce qu'elle trouve au bout du lien.
//
// Jalon 3 : A1 l'attente, A2 la découverte, C4 le lien abîmé, et le journal qui se remplit
// au dépliage. A3 et A4 — la réponse et le mot — suivent dans le même jalon.
//
// Jalon 5 : le journal se lit. C1 le sommaire, C2 la relecture, C3 le pli refermé — et
// l'arrivée décide d'après le journal, jamais d'après le seul lien
// (docs/partage.md#le-retour).

// Les jetons d'abord, le gabarit ensuite : l'ordre est celui de la cascade. Les deux
// entrent dans le document au build, ils ne coûtent aucune requête
// (docs/chargement.md#vague-1--le-document-se-suffit-à-lui-même).
import '../styles/tokens.css'
import '../styles/pli.css'

import { decoder, type Pli } from '../lib/codec.ts'
import {
  empreinte,
  entrees,
  noterLaReponse,
  noterLeDepliage,
  trouver,
  type Reponse,
} from '../lib/journal.ts'
import { lire, suivre, type Route } from '../lib/routeur.ts'
import { ecrire, ETIQUETTES } from './a1.ts'
import { FEUILLES, preparer, rechargerUneFois } from './fond.ts'
import type { Petales } from './petales.ts'
import { armer, type Geste } from './geste.ts'
import { adresser, lettre, perdre, chemin, journal, rappel, rappeler, refermer } from './plis.ts'

// Ordre imposé par docs/chargement.md : si le hash est un #p=, le fetch part en TOUTE
// première instruction, avant qu'on décode quoi que ce soit. C'est la seule requête que le
// réseau nous impose, et c'est le seul écran d'attente du produit.
//
// Elle repart d'ici depuis que le document est inline. Au jalon 1, cinq lignes du <head> la
// lançaient : une feuille de style bloquante gelait l'exécution d'un module, et la demande
// partait 63 ms trop tard. Il n'y a plus de feuille à attendre — mesuré à 60 ms de latence,
// cinq passes alternées : 75 ms d'ici contre 77 ms depuis le <head>. L'écart a disparu avec
// sa cause, et le nom d'un poème redevient l'affaire du seul routeur.
// Le site est servi sous un sous-chemin — `leo-bernard38.github.io/Pli/` — et rien de ce qui
// s'écrit à la main ne doit l'oublier : Vite remplace `BASE_URL` par ce préfixe au build, et
// c'est le seul endroit du produit où il est écrit (docs/hebergement.md#ladresse).
const RACINE = import.meta.env.BASE_URL

const premiere = lire(window.location.hash)
let dejaDemande =
  premiere.ecran === 'poeme'
    ? { nom: premiere.nom, reponse: fetch(`${RACINE}plis/${premiere.nom}.txt`) }
    : null

const cadre = document.querySelector<HTMLElement>('.pli')

// La marque « Pli » mène au journal, sur A1 comme sur C4. Elle est déjà dans le gabarit :
// le chemin ne coûte que son `href` (docs/parcours.md#a2--la-découverte).
if (cadre) chemin(cadre)
const a1 = document.querySelector<HTMLElement>('#a1')
const c4 = document.querySelector<HTMLElement>('#c4')
const c5 = document.querySelector<HTMLElement>('#c5')
const horsLigne = document.querySelector<HTMLElement>('#hors-ligne')
const dessous = document.querySelector<HTMLElement>('.pli__dessous')

// « réessayer » recharge la page : le hash n'a pas bougé, donc la demande du fichier
// repart en première instruction, comme au premier passage. Rien à remonter à la main.
document.querySelector('#reessayer')?.addEventListener('click', () => location.reload())

/**
 * UN ÉCRAN QU'ELLE A DEMANDÉ SE POSE ; UN ÉCRAN QUI ARRIVE, JAMAIS.
 *
 * On n'anime pas pour animer. Le fondu ne sert qu'une chose : dire que **c'est son tap qui
 * a produit cet écran**. Il ne s'applique donc qu'après une action dans la page — « tes
 * plis ↑ » depuis A4, une entrée du journal, « le relire ».
 *
 * **Le premier écran ne se pose jamais.** A1, C4, C5, hors ligne arrivent avec la page : les
 * faire apparaître retarderait le premier texte, qui est tout ce que ce produit défend
 * (docs/chargement.md). Un chargement n'a pas à être accompagné, il a à être court.
 *
 * 160 ms, en `opacity` seule, et par l'API d'animation plutôt qu'une transition CSS :
 * `geste.ts` écrit `style.transition` **en ligne** sur les deux couches et l'effacerait.
 * La durée est ici, en clair, et non dans `tokens.css` : le minifieur du build y réécrit
 * `160ms` en `.16s`, et c'est exactement ce qui avait cassé le dépliage (geste.ts).
 */
const POSE = 160
const CALME = window.matchMedia('(prefers-reduced-motion: reduce)')

/**
 * Vrai tant qu'on est sur l'écran que la page a apporté.
 *
 * Le premier écran vient du chargement ; **tous les suivants viennent d'un `hashchange`**,
 * et un hash ne change pas tout seul — c'est elle qui a touché quelque chose. L'écouteur
 * est posé avant `suivre()`, donc il tombe avant le routeur sur le même événement.
 */
let chargement = true
window.addEventListener('hashchange', () => {
  chargement = false
})

function poser(ecran: HTMLElement): void {
  // Une traversée fait déjà son propre passage : un fondu de plus se verrait double.
  if (chargement || CALME.matches || document.documentElement.dataset['traverse']) return
  ecran.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: POSE,
    easing: 'cubic-bezier(.32,.72,0,1)',
  })
}

/**
 * Un seul écran à la fois, et jamais deux. `hidden` seul ne suffit pas : les couches sont
 * en `display: flex`, une déclaration d'auteur qui bat la feuille du navigateur — le
 * gabarit porte la règle qui va avec (docs/parcours.md#larrivée).
 */
function montrer(ecran: HTMLElement | null): void {
  if (cadre) cadre.hidden = false
  // Ce qui était à l'écran AVANT, et non « ce qui était masqué » : C1, C2 et C3 sont
  // fabriqués par `plis.ts` et arrivent donc dans le document sans jamais avoir porté
  // `hidden`. Seul un écran qui en remplace un autre se pose — revenir sur celui qui est
  // déjà là ne doit rien rejouer.
  const avant = [...(cadre?.querySelectorAll<HTMLElement>('.pli__dessus') ?? [])].find(
    (couche) => !couche.hidden,
  )
  for (const couche of cadre?.querySelectorAll<HTMLElement>('.pli__dessus') ?? []) {
    couche.hidden = couche !== ecran
  }
  if (ecran && (ecran === c4 || ecran === horsLigne)) perdre(ecran)
  if (ecran && ecran !== avant) poser(ecran)
  // La couche du dessous ne se montre que pour elle-même — la relecture, qui n'a pas de
  // couche du dessus. Le geste, lui, la découvre en tirant : il ne passe pas par ici.
  if (dessous && ecran) dessous.hidden = true
}

/**
 * A3, A4 et A5 partent avec leur pli. Elles sont ajoutées au cadre, pas au document : un
 * second lien dans la même page en trouverait deux, dont une avec le mauvais numéro.
 *
 * Elles partent aussi à **chaque changement d'adresse**, et c'est ce qui manquait : ce
 * sont les seules couches que `montrer()` ne commande pas — elles vivent au-dessus des
 * `.pli__dessus`, en z-index 3 et 4. Depuis A4, « tes plis ↑ » changeait bien le hash et
 * C1 se construisait bien : il se construisait **sous A4**, qui le recouvrait entièrement.
 * Le chemin principal du jalon 5 ne menait donc nulle part, sans un mot.
 */
function retirerLesCouchesQuiMontent(): void {
  for (const vieille of cadre?.querySelectorAll('.pli__monte') ?? []) vieille.remove()
}

/**
 * Le doigt rendu au défilement — **le poème, et lui seul** (docs/design-system.md#les-cinq-règles).
 *
 * Le cadre porte `touch-action: none`, sans quoi il n'y aurait pas de geste. Comme
 * `touch-action` se croise le long des ancêtres, aucune feuille de type ne peut rendre la
 * permission depuis le corps : elle se rend sur le cadre, et donc d'ici. `pli.css` et
 * `geste.ts` lisent tous deux cet attribut — l'un rend `touch-action`, l'autre laisse
 * passer le `pointerdown`. Poser l'un sans l'autre ne ferait rien de bon.
 *
 * Le moment compte : **une fois le poème ouvert, jamais avant**. Pendant le dépliage, c'est
 * le geste qui a le doigt. À la relecture il n'y a pas de geste du tout, et l'attribut se
 * pose tout de suite.
 */
function rendreLeDefilement(): void {
  if (cadre && dessous?.dataset.type === 'poe') cadre.dataset.defile = ''
}

/** Un autre pli arrive : le cadre reprend le doigt tant que rien ne défile. */
function reprendreLeDefilement(): void {
  if (cadre) delete cadre.dataset.defile
}

/**
 * Le repère du budget de chargement, posé une fois, quand le texte d'A1 est à l'écran.
 * Safari ne donne pas de LCP, et le premier rendu peint le plateau avant le texte : sans
 * cette marque, la colonne « Mesuré le » de docs/chargement.md reste vide pour toujours.
 *
 * Le **type de lien** voyage avec elle : pour un `#p=`, la marque inclut l'aller-retour
 * réseau, et sans cette précision la ligne du budget ne veut rien dire. Un lien abîmé ne
 * marque rien — la ligne mesure le temps du premier texte, pas celui d'un refus.
 */
let marquee = false
function marquer(lien: 'c' | 'p'): void {
  if (marquee) return
  marquee = true
  performance.mark('a1', { detail: { lien } })
}

/**
 * Le temps qu'on laisse au réseau avant de montrer C5.
 *
 * **Ce chiffre n'est pas mesuré, et `docs/` n'en donne aucun** — il dit seulement que C5
 * « ne s'affiche que s'il dure » (chargement.md#le-poème-le-seul-cas-qui-dépend-du-réseau).
 * Il est ici pour que l'écran d'attente ne clignote pas sur un aller-retour ordinaire, et
 * il attend d'être vérifié sur les deux téléphones, en 4G — c'est noté au chantier. Trop
 * court, C5 clignote ; trop long, elle regarde un écran vide.
 */
const AVANT_C5 = 300

/**
 * Le fichier d'un poème : celui demandé en première instruction si c'est bien le sien,
 * sinon un nouveau. La demande ne sert qu'une fois.
 */
function chercher(nom: string): Promise<Response> {
  const demande = dejaDemande
  dejaDemande = null
  if (demande?.nom === nom) return demande.reponse
  // Une demande qu'on abandonne ne doit pas laisser un échec sans personne pour l'entendre.
  demande?.reponse.catch(() => {})
  return fetch(`${RACINE}plis/${nom}.txt`)
}

/** Le pli, et le payload dont il sort : le journal range le second, jamais le premier. */
interface Apport {
  pli: Pli
  /** Ce qui est rangé au journal — une seule source de vérité (docs/donnees.md#4-son-journal). */
  payload: string
}

/**
 * HORS LIGNE N'EST PAS INTROUVABLE, et c'est toute la raison d'être de cette classe.
 *
 * Un fichier absent et un réseau coupé arrivaient au même endroit — « lien abîmé ». Or l'un
 * est définitif et l'autre passe : le second mérite « réessayer », et le dire autrement
 * serait mentir sur ce qui est arrivé (docs/roadmap.md#le-poème).
 *
 * Seul le `fetch` qui LÈVE est un réseau coupé. Une réponse qui arrive et dit non — 404,
 * 500 — est un fichier qu'on n'a pas : le réseau a marché.
 */
class ReseauCoupe extends Error {}

/**
 * Le pli que cette route demande. Cette fonction n'écrit pas — un seul endroit écrit, plus
 * bas. Un hash qu'on ne sait pas lire est un lien abîmé : c'est exactement ce que le
 * routeur appelle « inconnu », et il n'y a rien d'autre à en dire.
 */
async function pliDe(route: Route): Promise<Apport> {
  if (route.ecran === 'pli') return { pli: await decoder(route.payload), payload: route.payload }

  if (route.ecran === 'poeme') {
    let reponse: Response
    try {
      reponse = await chercher(route.nom)
    } catch (cause) {
      throw new ReseauCoupe('pas de réseau', { cause })
    }
    if (!reponse.ok) throw new Error('lien abîmé')
    // Le contenu récupéré est recopié dans l'entrée : un fichier supprimé ne doit pas faire
    // disparaître un pli de son archive (docs/donnees.md#4-son-journal).
    let texte: string
    try {
      texte = await reponse.text()
    } catch (cause) {
      // La réponse a commencé puis s'est interrompue : le fichier existe, c'est le réseau
      // qui a lâché en route.
      throw new ReseauCoupe('pas de réseau', { cause })
    }
    const payload = texte.trim()
    return { pli: await adresser(await decoder(payload)), payload }
  }

  throw new Error('lien abîmé')
}

// ── le journal ───────────────────────────────────────────────────────────────────────
//
// Franchir le seuil DÉCIDE l'entrée ; l'écriture, elle, attend la fin de l'animation —
// jusque-là le fil principal ne fait que déplacer deux couches
// (docs/fluidite.md#écrire-le-journal-sans-bloquer) :
//
//   seuil franchi      → l'entrée est décidée, gardée en mémoire
//   transitionend      → écriture
//   pagehide / hidden  → écriture aussi, au cas où elle quitte avant la fin
//
// Deux écritures possibles, aucun doublon : `noterLeDepliage` dédoublonne sur l'empreinte.

/** L'entrée du pli à l'écran, prête bien avant qu'un doigt se pose. */
let entreeDuPli: { h: string; c: string } | null = null

/** Décidée au seuil, en attente d'écriture. */
let aRanger: { h: string; c: string } | null = null

/**
 * Poser les couches qui montent — celles du pli à l'écran, jamais celles du précédent.
 *
 * Elle vit ici et non dans la portée d'`armer()` pour la même raison qu'`entreeDuPli` :
 * **le geste ne s'arme qu'une fois pour toute la session** (voir plus bas). Un `auDepliage`
 * qui appellerait directement la fonction du premier pli garderait ce pli-là pour toujours,
 * et le second aurait déplié un pli en posant les couches d'un autre.
 */
let poserLesCouches: (() => void) | null = null

function rangerAuJournal(): void {
  const entree = aRanger
  if (!entree) return
  aRanger = null
  noterLeDepliage(entree.h, entree.c)
}

// `pagehide` couvre le départ vers WhatsApp et la fermeture de l'onglet ; `hidden` couvre
// l'application qu'on met de côté, que Safari ne fait pas toujours suivre d'un `pagehide`.
window.addEventListener('pagehide', rangerAuJournal)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') rangerAuJournal()
})

// ── les pétales ──────────────────────────────────────────────────────────────────────

let petales: Petales | null = null
/** Le timbre se pose : une bouffée part de dessous, plus large quand elle dit oui. */
const feter = (oui: boolean): void => petales?.envol(0.45, oui ? 30 : 12)
/** Un canevas pour toute la session. Sans lui, il manque des pétales et rien d'autre. */
async function lesPetales(): Promise<Petales | null> {
  if (!petales && cadre) {
    const quoi = await import('./petales.ts').catch(() => null)
    if (quoi) petales ??= quoi.semer(cadre)
  }
  return petales
}

// Seule la dernière route écrit. Sans ce jeton, un poème lent suivi d'un lien valide
// masquerait, en arrivant en retard, un pli parfaitement décodé.
let generation = 0

// Le geste s'arme une fois : ses écouteurs vivent sur le cadre, qui ne bouge pas. Un
// second lien referme le pli au lieu d'armer une seconde fois.
let geste: Geste | null = null

/**
 * La vague 3, puis le geste. Dans cet ordre et pas dans l'autre : la couche du dessous doit
 * **exister et être peinte avant qu'un doigt se pose** — construire A2 au pointerdown
 * coûterait une disposition complète dans la fenêtre de 4 ms
 * (docs/fluidite.md#la-file-dattente-principale).
 */
async function preparerLeGeste(pli: Pli, payload: string): Promise<number> {
  const mienne = generation
  if (!cadre || !a1 || !dessous) return mienne

  // Un pli qui s'en va sans que sa transition soit finie se range quand même : il a été
  // déplié, et c'est le dépliage qui décide, pas l'animation.
  rangerAuJournal()
  geste?.refermer()
  // Les écouteurs du geste survivent d'un pli à l'autre : entre ici et l'empreinte du
  // nouveau payload, un seuil franchi rangerait l'ANCIENNE entrée sous le pli qui vient
  // de s'afficher. Mieux vaut ne rien ranger que ranger le mauvais pli. Les couches qui
  // montent suivent la même règle, et pour la même raison.
  entreeDuPli = null
  poserLesCouches = null

  // L'empreinte se calcule ICI, pendant qu'elle regarde le volet fermé. L'écriture, elle,
  // doit rester synchrone : à `pagehide`, plus rien d'asynchrone n'a le temps d'aboutir.
  const h = await empreinte(payload)
  if (mienne !== generation) return mienne
  entreeDuPli = { h, c: payload }

  const scene = await preparer(dessous, pli, ETIQUETTES[pli.t], true)
  if (mienne !== generation) return mienne
  if (!scene) {
    montrer(horsLigne)
    return mienne
  }

  // La marque d'A2 mène au journal, comme sur tous les écrans du lecteur. Elle a longtemps
  // été le SEUL chemin des trois types sans réponse ; depuis qu'ils ont « c'est lu » et
  // A5, elle est le raccourci et non le dernier recours (docs/parcours.md#a2--la-découverte).
  chemin(dessous)

  // LA DEMANDE PART ICI, LA POSE ATTEND LA FIN DU DÉPLIAGE — et les deux moments sont
  // différents exprès (docs/fluidite.md#la-file-dattente-principale).
  //
  // La demande : « import() dynamique → pendant A1 », dit le tableau. On est pendant A1, le
  // volet est encore fermé, et la requête a tout le temps qu'elle voudra.
  //
  // La pose : `armer()` rend le `pointerdown` vivant à la ligne suivante, de façon synchrone.
  // Un module attendu ICI se serait résolu en plein geste, et sa résolution ajoute une
  // section au cadre — une insertion dans un ancêtre en `container-type: size`, donc un
  // recalcul de mise en page dans la fenêtre où le fil principal ne doit faire QUE déplacer
  // deux couches. Le défaut existait déjà pour l'invitation ; il serait passé d'un pli sur
  // quatre à quatre sur quatre. Les couches se posent donc à `transitionend`, comme le
  // journal s'écrit à `transitionend`, et pour la même raison.
  const couches = import('./monte.ts')
  // Une demande qu'on abandonne ne doit pas laisser un échec sans personne pour l'entendre :
  // si elle quitte avant de déplier, personne n'attend plus cette promesse.
  couches.catch(() => {})

  // Quelques pétales passent devant l'enveloppe. Ils n'arrivent qu'ici : le texte est lu, A2
  // est peinte, il ne reste rien à disputer au réseau ni au fil principal.
  scene.fleurir(a1)
  void lesPetales().then((p) => {
    if (mienne === generation && a1 && !a1.hidden && !a1.inert) p?.flaner(4)
  })

  geste ??= armer({
    cadre,
    dessus: a1,
    dessous,
    volet: a1.querySelector('.volet') as HTMLElement,
    invite: a1.querySelector('.invite'),
    bouton: a1.querySelector('.deplier'),
    // Le geste s'arme une seule fois pour tous les plis de la session : ces deux fonctions
    // lisent l'entrée du pli à l'écran, elles ne la capturent pas.
    auSeuil: () => {
      aRanger = entreeDuPli
      // L'enveloppe cède : ce qui attendait dedans éclôt, et des pétales s'en échappent.
      scene.vivre(dessous)
      petales?.laisser()
      petales?.envol(0.7, 20)
    },
    // Le pli est déplié : l'entrée s'écrit, et le poème reprend son doigt. A1 n'a plus
    // de peinture à rendre depuis qu'il n'en porte plus (src/lecteur/a1.ts).
    auDepliage: () => {
      rangerAuJournal()
      rendreLeDefilement()
      poserLesCouches?.()
      // Là où il y a des fleurs, il en tombe encore un de temps en temps.
      if (dessous.matches('[data-type="inv"], [data-type="poe"]')) petales?.flaner(2)
    },
  })

  // Le type décide laquelle monte — A3 et A4 pour l'invitation, A5 · la fermeture pour les
  // trois autres (docs/parcours.md#a5--la-fermeture).
  poserLesCouches = () => {
    void couches.then((quoi) => {
      if (mienne !== generation) return
      if (pli.t === 'inv') {
        quoi.armerLaReponse({
          cadre,
          dessous,
          pli,
          lettre: lettre(pli),
          noter: (mot) => noterLaReponse(h, payload, mot),
          feter,
        })
      } else {
        quoi.armerLaFermeture({ cadre, dessous, pli, etiquette: ETIQUETTES[pli.t], lettre: lettre(pli), feter })
      }
    })
  }
  return mienne
}

/**
 * C2 · la relecture — le pli entier, tel qu'il s'est déplié, et le mot rappelé s'il y en a
 * un. Deux chemins y mènent, et c'est le même écran : une entrée du journal, et le retour
 * de WhatsApp par rechargement, où le hash `#c=` est toujours dans la barre
 * (docs/partage.md#le-retour). Par le bfcache, rien de ceci ne joue — la page est restaurée
 * telle quelle, et c'est très bien : on ne dépend jamais d'un rechargement.
 */
async function relireLePli(pli: Pli, mot: string | null): Promise<void> {
  if (!dessous) return
  const mienne = generation
  // La même vague 3 que le dépliage, et le même A2 au bout : un pli relu est le pli, pas
  // un résumé. Il n'y a simplement plus de feuille à tirer par-dessus.
  const scene = await preparer(dessous, pli, ETIQUETTES[pli.t], false)
  if (mienne !== generation) return
  if (!scene) {
    montrer(horsLigne)
    return
  }
  scene.vivre(dessous)
  rappeler(dessous, mot)
  montrer(null)
  // La couche du dessous vit d'habitude sous une feuille qu'on tire : le geste la pose 9 %
  // plus bas et la sort du clavier tant qu'elle est cachée. Relue, elle est l'écran — elle
  // reprend sa place et redevient atteignable (docs/fluidite.md#ce-qui-a-le-droit-de-bouger).
  dessous.style.transform = 'none'
  dessous.inert = false
  if (dessous.hidden) poser(dessous)
  dessous.hidden = false
  // Un poème relu défile comme un poème déplié : il n'y a ici aucun geste à attendre.
  rendreLeDefilement()
}

/**
 * C2 · le rappel. Le seul endroit qui le montre, pour ses deux chemins — une entrée du
 * journal, et le retour de WhatsApp par rechargement (docs/partage.md#le-retour). Son
 * action rend le pli entier, sans changer d'adresse : `#/relire/<h>` désigne l'entrée, et
 * le rappel comme le pli en sont deux lectures.
 */
async function montrerLeRappel(pli: Pli, reponse: Reponse): Promise<void> {
  if (!cadre) return
  const mienne = generation
  const ecran = await rappel(cadre, pli, reponse, () => {
    if (mienne === generation) void relireLePli(pli, reponse.mot)
  })
  if (mienne === generation) montrer(ecran)
}

/** C1 · le journal, reconstruit à chaque passage : elle en revient après avoir déplié. */
async function montrerLeJournal(): Promise<void> {
  if (!cadre) return
  const mienne = generation
  const ecran = await journal(cadre)
  if (mienne === generation) montrer(ecran)
  // Le journal est la seule porte de l'atelier : on le demande pendant qu'on lit la liste,
  // pour que la traversée parte au doigt et non au réseau.
  demanderLAtelier().catch(() => {})
}

// ── l'atelier ────────────────────────────────────────────────────────────────────────
//
// La même page et le même routeur, mais son code arrive À LA VOLÉE : balisage, feuille et
// module ensemble. Rien de lui n'est dans le document qu'elle attend
// (docs/architecture.md#une-seule-page).

let demande: Promise<typeof import('../atelier/main.ts')> | null = null
function demanderLAtelier(): Promise<typeof import('../atelier/main.ts')> {
  demande ??= import('../atelier/main.ts')
  // Un réseau coupé ne condamne pas l'atelier pour toute la session : on redemandera.
  demande.catch(() => {
    demande = null
  })
  return demande
}

/** Ses écrans sortent de la vue et du clavier, sans rien oublier de là où j'en étais. */
function montrerLAtelier(vu: boolean): void {
  const atelier = document.querySelector<HTMLElement>('#atelier')
  if (!atelier) return
  atelier.hidden = !vu
  atelier.inert = !vu
}

/**
 * LA TRAVERSÉE — d'un côté du produit à l'autre, et on voit ce qu'on quitte.
 *
 * Les deux côtés étaient deux documents : traverser rechargeait la page, rien ne disait où
 * l'on allait, et le retour du navigateur retombait sur ce qu'on lisait avant plutôt que
 * sur la liste qu'on venait de quitter. Une seule page rend le glissement possible ; le
 * reste est dans `pli.css`, qui porte les quatre animations.
 *
 * `startViewTransition` prend une fonction qui change le DOM et **attend sa promesse** si
 * elle en rend une. C'est ce qui permet au retour d'emporter les deux côtés d'un coup : le
 * journal se reconstruit dedans, et le glissement ne part qu'une fois l'écran d'arrivée
 * prêt. L'image d'avant reste à l'écran pendant ce temps — c'est le comportement de l'API,
 * et c'est mieux qu'un glissement sur du vide.
 *
 * Là où le navigateur ne l'a pas, le changement se fait quand même, sans glissement : le
 * produit ne dépend jamais d'un mouvement pour fonctionner.
 *
 * Le sens vit sur la racine le temps de la transition : c'est ce qui fait que le retour
 * défait l'aller au lieu de rejouer le même geste.
 */
function traverser(sens: 'aller' | 'retour' | 'ranger', changer: () => Promise<unknown> | void): void {
  const demarrer = document.startViewTransition
  if (CALME.matches || typeof demarrer !== 'function') {
    void changer()
    return
  }
  const racine = document.documentElement
  racine.dataset['traverse'] = sens
  const transition = demarrer.call(document, changer)
  void transition.finished.finally(() => {
    delete racine.dataset['traverse']
  })
}

/** De quel côté on était : le sens de la traversée s'en déduit, et rien d'autre. */
let cote: 'lecteur' | 'atelier' = 'lecteur'

/**
 * L'écran que cette adresse demande, côté lecteur. Rend une promesse **quand l'écran met du
 * temps à exister** — c'est ce que la traversée attend pour ne pas glisser sur du vide.
 */
function afficherLeLecteur(route: Route): Promise<unknown> | void {
  rangerAuJournal()
  reprendreLeDefilement()
  petales?.laisser()
  // Une adresse qu'on quitte emporte ses couches qui montent : A3, A4 et A5 appartiennent
  // au pli qu'on vient de lire, pas à l'écran qui arrive.
  retirerLesCouchesQuiMontent()
  const mienne = ++generation

  if (route.ecran === 'journal') {
    return montrerLeJournal()
  }

  // `#/installer` n'a pas encore d'écran : sa forme dépend de la mesure 4, et elle ne se
  // simule pas (docs/README.md#les-mesures-à-faire-avant-de-sengager). La page reste nue
  // plutôt que de montrer un écran qu'aucune mesure n'a dessiné.
  if (route.ecran === 'installer') {
    montrer(null)
    if (cadre) cadre.hidden = true
    return
  }

  // Une entrée du journal qu'on relit. Elle ne quitte jamais l'appareil : sans le journal
  // qui la porte, cette adresse ne désigne rien — et c'est un lien abîmé, comme un autre.
  if (route.ecran === 'relire') {
    const entree = entrees().find((e) => e.h === route.h)
    if (!entree) {
      montrer(c4)
      return
    }
    return decoder(entree.c).then(adresser).then(
      (pli) => {
        if (mienne !== generation) return
        // Une invitation déjà répondue arrive sur C2, le rappel ; tout le reste est le pli
        // lui-même. C2 n'est pas un écran de plus sur le chemin : c'est ce qu'elle vient
        // chercher, et le pli est à un tap (docs/parcours.md#les-états).
        if (entree.reponse) void montrerLeRappel(pli, entree.reponse)
        else void relireLePli(pli, null)
      },
      () => {
        if (mienne === generation) montrer(c4)
      },
    )
  }

  // C5 · L'ATTENTE, et elle ne se montre que si elle dure. Le poème est le seul écran du
  // produit qui dépende du réseau ; sur un aller-retour ordinaire, C5 ne se voit jamais.
  // Le compte est annulé dès que le pli arrive, quelle que soit l'issue.
  const attente =
    route.ecran === 'poeme' && c5
      ? setTimeout(() => {
          if (mienne === generation) montrer(c5)
        }, AVANT_C5)
      : null

  return pliDe(route).then(
    ({ pli, payload }) => {
      if (attente !== null) clearTimeout(attente)
      if (mienne !== generation) return

      // L'arrivée décide l'écran d'après le journal, jamais d'après le seul lien : une
      // réponse déjà notée mène à C2, un dépliage déjà noté à C3
      // (docs/partage.md#le-retour).
      const entree = trouver(payload)
      if (entree?.reponse) {
        void montrerLeRappel(pli, entree.reponse)
        return
      }
      if (entree && cadre) {
        void refermer(cadre, pli).then((ecran) => {
          if (mienne === generation) montrer(ecran)
        })
        return
      }

      ecrire(pli)
      montrer(a1)
      marquer(route.ecran === 'poeme' ? 'p' : 'c')
      void preparerLeGeste(pli, payload)
    },
    (cause: unknown) => {
      if (attente !== null) clearTimeout(attente)
      if (mienne !== generation) return
      // Hors ligne n'est pas introuvable : l'un passe, l'autre est définitif
      // (docs/roadmap.md#le-poème). Le seul endroit du produit où la distinction existe.
      montrer(cause instanceof ReseauCoupe ? (horsLigne ?? c4) : c4)
    },
  )
}

suivre((route) => {
  // L'ATELIER · l'autre côté de la même page. Il n'a ni pli ni geste : le cadre s'en va
  // entier, et ses six écrans prennent l'écran (docs/parcours.md#latelier).
  if (route.ecran === 'atelier') {
    const mienne = ++generation
    rangerAuJournal()
    retirerLesCouchesQuiMontent()
    // À froid — l'icône de l'atelier, un rechargement — A1 est dans le document, sans aucun
    // pli derrière : il s'efface tout de suite. Depuis le journal, la liste reste à l'écran
    // jusqu'à ce que la traversée puisse partir.
    if (chargement && cadre) cadre.hidden = true
    demanderLAtelier().then(
      (atelier) => {
        if (mienne !== generation) return
        cote = 'atelier'
        const changer = (): void => {
          montrer(null)
          if (cadre) cadre.hidden = true
          atelier.tenirLAtelier((type) => FEUILLES[type]())
          montrerLAtelier(true)
        }
        if (chargement) changer()
        else traverser('aller', changer)
      },
      () => {
        if (mienne !== generation) return
        rechargerUneFois()
        montrer(horsLigne)
      },
    )
    return
  }

  // On revient de l'atelier : le glissement doit emporter les DEUX côtés à la fois, donc
  // l'écran d'arrivée doit exister avant que la transition se joue. `traverser` attend la
  // promesse — sans elle, le côté qui part glisserait sur une page encore vide.
  if (cote === 'atelier') {
    cote = 'lecteur'
    traverser('retour', () => {
      montrerLAtelier(false)
      return afficherLeLecteur(route)
    })
    return
  }

  // LE PLI SE RANGE — d'A4 ou d'A5 au journal, le timbre de l'enveloppe devient la vignette de
  // sa ligne : elle voit où il va (src/styles/vivant.css).
  if (route.ecran === 'journal' && cadre?.querySelector('.pli__monte[data-posee] .timbre')) {
    traverser('ranger', () => afficherLeLecteur(route))
    return
  }

  void afficherLeLecteur(route)
})
