// A2 · la découverte — ce que le pli montre une fois déplié.
//
// La composition suit le type : le papier, l'image et la présence d'une action en découlent
// (docs/parcours.md#a2--la-découverte). Ce n'est jamais un choix offert au dépôt.
//
// Ce module construit la couche du dessous, et rien d'autre. Il est appelé **pendant A1**,
// tant que le doigt n'a pas bougé : la couche du dessous existe et est peinte avant qu'un
// doigt se pose (docs/fluidite.md#la-file-dattente-principale).

import type { Pli, Type } from '../lib/codec.ts'

// Les peintures sont importées, donc empreintées par Vite. Trois seulement : le poème n'en
// a pas, et c'est délibéré — c'est le seul contenu long, le seul où lire compte plus que
// regarder (docs/design-system.md#les-images).
import branche from '../textures/branche.webp'
import pre from '../textures/pre.webp'
import collines from '../textures/collines.webp'
import couple from '../textures/couple.webp'
import ecume from '../textures/ecume.webp'
import etoiles from '../textures/etoiles.webp'
import halo from '../textures/halo.webp'
import haloMer from '../textures/halo-mer.webp'
import soleil from '../textures/soleil.webp'
import ciel from '../textures/ciel.webp'
import fleursDroite from '../textures/fleurs-droite.webp'
import fleursDroiteFond from '../textures/fleurs-droite-fond.webp'
import fleursGauche from '../textures/fleurs-gauche.webp'
import fleursGaucheFond from '../textures/fleurs-gauche-fond.webp'
import mer from '../textures/mer.webp'
import nuageLoin from '../textures/nuage-loin.webp'
import nuagePres from '../textures/nuage-pres.webp'
import reflets from '../textures/reflets.webp'

interface Composition {
  /** La couche se pose sur l'aube plutôt que sur le papier : la pensée et le poème. */
  aube?: true
  /**
   * Le tableau du type, en couches : un fond, et par-dessus ce qui vit — les fleurs, les
   * nuages, les reflets (src/styles/vivant.css).
   *
   * `haute` le haut de la page · `pleine` toute la page · `photo` un tirage collé ·
   * `coin` rien derrière, seulement ce qui vit.
   */
  tableau: {
    forme: 'haute' | 'pleine' | 'photo' | 'coin'
    fond?: string
    /** Le cadrage se règle une fois, jamais animé (docs/design-system.md#les-images). */
    cadrage?: string
    /** Des plans de la même toile que le fond : même taille, même cadrage, et ils bougent. */
    plans?: readonly (readonly [nom: string, adresse: string])[]
    vivants: readonly (readonly [nom: string, adresse: string])[]
  }
  /** L'unique action du pli, en bas. Les quatre types en ont une. */
  action: string
  /** La pensée ne montre pas de titre : sa phrase EST le pli (docs/parcours.md). */
  sansTitre?: true
  /** Le corps se lit d'un bout à l'autre et défile. Le poème, et lui seul. */
  defile?: true
}

const COMPOSITIONS: Record<Type, Composition> = {
  inv: {
    tableau: {
      forme: 'haute',
      fond: pre,
      cadrage: '62% 64%',
      plans: [
        ['halo', halo],
        ['soleil', soleil],
        ['collines', collines],
      ],
      vivants: [
        ['gauche fond', fleursGaucheFond],
        ['droite fond', fleursDroiteFond],
        ['gauche', fleursGauche],
        ['droite', fleursDroite],
      ],
    },
    action: 'répondre',
  },
  pen: {
    aube: true,
    tableau: {
      forme: 'pleine',
      fond: ciel,
      cadrage: '60% 0%',
      plans: [['etoiles', etoiles]],
      vivants: [
        ['loin', nuageLoin],
        ['pres', nuagePres],
      ],
    },
    sansTitre: true,
    action: 'c’est lu',
  },
  sou: {
    tableau: { forme: 'photo', fond: mer, cadrage: '50% 72%',
      plans: [
        ['halo', haloMer],
        ['reflets', reflets],
        ['ecume', ecume],
        ['couple', couple],
      ],
      vivants: [],
    },
    action: 'c’est lu',
  },
  // Son corps défile s'il le faut (src/styles/poe.css). Son action arrive donc AU BOUT du
  // texte, sous la dernière strophe.
  poe: {
    aube: true,
    tableau: { forme: 'coin', vivants: [['branche', branche]] },
    defile: true,
    action: 'c’est lu',
  },
}

/** Tout ce qu'un type a de peint, pour que la vague 3 le décode avant A2. */
export function imagesDe(type: Type): string[] {
  const { fond, plans = [], vivants } = COMPOSITIONS[type].tableau
  return [...(fond ? [fond] : []), ...[...plans, ...vivants].map(([, adresse]) => adresse)]
}

/** Au-delà, une phrase descend d'un cran : elle remplirait la page (src/styles/pen.css). */
const LONGUE = 110

/**
 * L'identifiant du titre d'un poème. Il ne sert qu'à nommer la zone qui défile, et il est
 * unique dans la page : une seule couche porte un `data-type` à la fois.
 */
const TITRE = 'titre-du-poeme'

function element(nom: string, classe: string, texte?: string): HTMLElement {
  const e = document.createElement(nom)
  e.className = classe
  if (texte !== undefined) e.textContent = texte
  return e
}

/**
 * La flèche du produit — un `<use>` vers le tracé déjà dans le document, zéro requête.
 * Elle porte `carmin` comme l'étiquette qu'elle accompagne : `fill: currentColor` la prend
 * de la couleur du texte, et sans ça elle sortait en encre à côté d'une action carmin.
 */
function fleche(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'fleche carmin')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('focusable', 'false')
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use')
  use.setAttribute('href', '#fleche-haut')
  svg.append(use)
  return svg
}

function tete(etiquette: string): HTMLElement {
  const e = element('header', 'tete')
  e.append(element('p', 'marque', 'Pli'), element('p', 'etiquette', etiquette))
  return e
}

/**
 * LE TITRE TIENT TOUJOURS. À sa taille, « anniversaire » demande plus que la colonne, et le
 * mot sortait de l'écran par la droite.
 * Un mot ne se coupe pas ; c'est la taille qui cède, juste ce qu'il faut.
 *
 * Une lecture de géométrie, pendant qu'elle regarde le volet — jamais pendant le geste.
 */
export function ajusterLeTitre(titre: HTMLElement, texte: string): void {
  titre.style.fontSize = ''
  const mots = element('span', '', texte.trim().split(/\s+/).join('\n'))
  mots.style.cssText = 'position:absolute;visibility:hidden;white-space:pre'
  titre.append(mots)
  // Deux tours : les approches s'arrondissent au pixel, la règle de trois tombe à côté.
  for (let tour = 0; tour < 2; tour += 1) {
    const place = titre.clientWidth
    const demande = mots.offsetWidth
    if (!place || demande <= place) break
    const taille = Number.parseFloat(getComputedStyle(titre).fontSize)
    titre.style.fontSize = `${Math.floor((taille * place) / demande)}px`
  }
  mots.remove()

  // Et en hauteur : trois lignes de capitales sous un bandeau, plus deux faits, dépassent le
  // corps — qui coupe chez lui, donc la première ligne disparaissait sans un mot. Le titre
  // cède encore, par petits crans. Le poème défile : rien ne le borne.
  const corps = titre.closest<HTMLElement>('.corps')
  if (!corps || corps.hasAttribute('role')) return
  for (let cran = 0; cran < 10; cran += 1) {
    const taille = Number.parseFloat(getComputedStyle(titre).fontSize)
    // Un cinquième de plus au-dessus : l'accent d'une capitale dépasse de sa ligne.
    // Le prénom est au-dessus du titre : c'est lui qui sortirait le premier.
    const tete = corps.firstElementChild as HTMLElement
    const page = corps.parentElement as HTMLElement
    const deborde =
      (tete === titre ? titre.offsetTop < taille / 5 : tete.offsetTop < 4) ||
      corps.offsetTop + corps.offsetHeight > page.clientHeight + 1 ||
      corps.scrollHeight > corps.clientHeight + 1
    if (!deborde || taille <= 28) break
    titre.style.fontSize = `${taille - 4}px`
  }
}

/** Une peinture qui n'arrive pas ne laisse pas d'icône cassée : l'aplat de sa feuille suffit. */
function peindre(adresse: string): HTMLImageElement {
  const image = new Image()
  image.alt = ''
  image.decoding = 'sync'
  image.addEventListener('load', () => image.setAttribute('data-peinte', ''), { once: true })
  image.src = adresse
  if (image.complete) image.setAttribute('data-peinte', '')
  return image
}

function tableauDe({ tableau: t }: Composition): HTMLElement {
  const image = element('div', `image image--${t.forme}`)
  // Sur la photo, tout vit dans le tirage : c'est lui qui a une marge et qui se développe.
  const cadre = t.forme === 'photo' ? element('div', 'tirage') : image
  if (cadre !== image) image.append(cadre)
  if (t.fond) {
    const fond = peindre(t.fond)
    if (t.cadrage) fond.style.objectPosition = t.cadrage
    cadre.append(fond)
  }
  for (const [nom, adresse] of t.plans ?? []) {
    const plan = element('div', `plan plan--${nom}`)
    const toile = peindre(adresse)
    if (t.cadrage) toile.style.objectPosition = t.cadrage
    plan.append(toile)
    cadre.append(plan)
  }
  for (const [nom, adresse] of t.vivants) {
    // « gauche fond » : la touffe de gauche, son plan arrière.
    const vivant = element('div', `vivant vivant--${nom.replace(' ', ' vivant--')}`)
    vivant.append(peindre(adresse))
    cadre.append(vivant)
  }
  if (t.forme === 'haute') image.append(element('div', 'image__fondu'))
  return image
}

/**
 * Construit A2 dans la couche du dessous. Ses images sont **déjà décodées** quand on arrive
 * ici : un décodage coûte 30 à 60 ms de fil principal, et il n'a pas le droit de les prendre
 * pendant le geste (docs/ressources.md#ce-quune-grande-image-coûte).
 */
export function construire(dessous: HTMLElement, pli: Pli, etiquette: string): void {
  const c = COMPOSITIONS[pli.t]
  dessous.className = `pli__dessous${c.aube ? ' pli--aube' : ''}`
  delete dessous.dataset['attend']
  delete dessous.dataset['vit']
  // Le type se lit dans le balisage : c'est par là que sa feuille de style compose, et c'est ce qui
  // permet à une feuille par type d'exister sans que le module en sache rien.
  dessous.dataset.type = pli.t

  const tableau = tableauDe(c)
  const entete = tete(etiquette)
  const morceaux: HTMLElement[] = []
  // En haut, la tête se pose DANS le ciel. Une photo, elle, vient après la tête ; et sur une
  // page entière, le tableau est une couche de fond.
  if (c.tableau.forme === 'haute') tableau.append(entete)
  if (c.tableau.forme === 'photo') morceaux.push(entete, tableau)
  else morceaux.push(tableau)
  if (!entete.parentElement && c.tableau.forme !== 'photo') morceaux.push(entete)

  const corps = element('div', 'corps')

  // UNE LETTRE COMMENCE PAR UN PRÉNOM ET FINIT PAR UN AUTRE. Sur la photo, les deux sont au
  // dos du souvenir : dans la marge du tirage, là où l'on écrit d'habitude.
  const photo = c.tableau.forme === 'photo'
  if (photo) {
    const legende = element('p', 'legende', [pli.d, pli.s].filter(Boolean).join(' & '))
    legende.toggleAttribute('data-long', (legende.textContent ?? '').length > 22)
    tableau.append(legende)
  }
  if (!photo && pli.d) corps.append(element('p', 'adresse', `${pli.d},`))

  // Un titre, une griffe — un seul de chaque par pli. Ils voyagent ensemble : sur un corps
  // réparti, c'est ce groupe qui monte en haut. La pensée n'en montre aucun, et son titre
  // n'est pas rendu plutôt que rendu puis masqué : masqué, il resterait dans l'arbre
  // d'accessibilité sans que rien ne le lise.
  if (!c.sansTitre) {
    const haut = document.createElement('div')
    const titre = element('h1', 'titre', pli.ti)
    // Le titre nomme la zone qui défile, pour qui l'atteint au clavier — voir plus bas.
    if (c.defile) titre.id = TITRE
    haut.append(titre)
    if (pli.g) haut.append(element('p', 'griffe', pli.g))
    corps.append(haut)
  }

  // La voix : ce que la personne a écrit — elle est sur les quatre types
  // (docs/donnees.md#1-le-pli). Chaque feuille de type lui donne sa taille.
  //
  // Un poème porte ses strophes, et elles sont TOUTES là, à la suite : il ne pagine pas, il
  // défile (docs/design-system.md#les-cinq-règles). Une strophe par paragraphe — le blanc
  // entre deux vient de la feuille, jamais d'une ligne vide de plus dans le texte.
  const voix = element('div', 'voix')
  if (typeof pli.b === 'string' && pli.b.length > LONGUE) voix.dataset['longue'] = ''
  for (const strophe of Array.isArray(pli.b) ? pli.b : [pli.b]) {
    voix.append(element('p', '', strophe))
  }
  corps.append(voix)
  if (!photo && pli.s) corps.append(element('p', 'griffe signature', pli.s))

  // Jusqu'à trois faits — au-delà, c'est un autre type de pli. Composition uniforme : une
  // ligne par fait, le premier en carmin. La hiérarchie de la maquette (trois compositions
  // distinctes, index par index) ne se devine pas dans une chaîne de texte libre.
  if (pli.f?.length) {
    const faits = element('ul', 'faits')
    for (const fait of pli.f.slice(0, 3)) faits.append(element('li', '', fait))
    corps.append(faits)
  }

  if (c.action) {
    // La seule action du pli, et elle agit : un vrai bouton, atteignable au clavier. Le
    // geste ne le lui prend pas — `pointerdown` laisse tout ce qui est dans un `<button>`
    // se débrouiller seul (src/lecteur/geste.ts).
    //
    // Elle mène à A3 pour l'invitation, à A5 · la fermeture pour les trois autres : les
    // deux se branchent dessus depuis `monte.ts`, et cet endroit n'a pas à savoir lequel.
    const action = element('button', 'action')
    action.setAttribute('type', 'button')
    action.append(element('span', 'etiquette carmin', c.action), fleche())
    corps.append(action)
  }

  // UN CORPS QUI DÉFILE SE PREND AU CLAVIER, ou il ne se lit pas. Une `div` en
  // `overflow-y: auto` n'entre jamais d'elle-même dans l'ordre du Tab : sans ces trois
  // attributs, un poème plus long qu'un écran était illisible sans doigt ni souris — la
  // marque était le seul élément atteignable de l'écran, et elle mène ailleurs.
  //
  // `region` plutôt qu'un rôle de défilement, qui n'existe pas : c'est une zone nommée, et
  // c'est son titre qui la nomme. Le lecteur d'écran annonce donc le poème, pas « zone ».
  if (c.defile) {
    corps.tabIndex = 0
    corps.setAttribute('role', 'region')
    corps.setAttribute('aria-labelledby', TITRE)
  }

  morceaux.push(corps)
  dessous.replaceChildren(...morceaux)
  dessous.hidden = false

  const titre = corps.querySelector<HTMLElement>('.titre')
  if (titre) ajusterLeTitre(titre, pli.ti)
}
