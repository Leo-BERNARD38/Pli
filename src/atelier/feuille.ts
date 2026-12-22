// La feuille — le papier posé sur l'établi. Un vrai pli de 360 × 780, réduit par `scale()`.
//
// ON ÉCRIT DESSUS. Les lignes vivent à leur place dans la composition, dans la main et à la
// taille où elle les lira : il n'y a plus d'aperçu à surveiller à côté de ce qu'on tape.
//
// Et c'est le MÊME code que chez elle — `construire()` compose A2, `ecrire()` remplit A1.
// Rien n'est redessiné pour l'atelier, donc rien ne peut s'en écarter.
//
// Deux couches, comme chez elle : dessous, le pli ; dessus, la feuille pliée, qui redescend
// quand on dépose. C'est l'inverse exact du geste qu'elle fera.

import type { Pli, Type } from '../lib/codec.ts'
import type { Brouillon } from '../lib/tiroir.ts'
import { ecrire, ETIQUETTES } from '../lecteur/a1.ts'
import { ajusterLeTitre, construire } from '../lecteur/a2.ts'

import { fleurir } from '../lecteur/bouquet.ts'
// Importés, jamais demandés par `import()` : l'aide de Vite vit dans l'entrée, qui est inlinée.
import { semer, type Petales } from '../lecteur/petales.ts'
import { attendre, vivre } from '../lecteur/vivant.ts'
import '../styles/vivant.css'

import { ORDRE, PAPIERS, type Ligne } from './papiers.ts'

const LARGEUR = 360
const HAUTEUR = 780
/** L'air autour de la feuille : large quand on la regarde, mince quand on écrit dessus. */
const AIR = 20
const AIR_PLUME = 10

/** Les deux prénoms, vides tant qu'ils ne sont pas dits. */
export interface Noms {
  s: string
  d: string
}

export interface Feuille {
  /** Pose un papier vierge ou déjà écrit, prêt pour la plume. */
  composer(quoi: Brouillon, noms: Noms): void
  /** Pose un pli fini, qu'on ne retouche pas. */
  montrer(pli: Pli): void
  /** La couche du dessous, pour la liste des poèmes. */
  dessous: HTMLElement
  /** Il est parti : quelques pétales. */
  feter(): void
  /** Replie la feuille sur ce pli. */
  plier(pli: Pli): void
  /** Rabat la feuille, ou la relève pour relire. */
  retourner(pliee: boolean): void
  /** Déplie pour de bon : on reprend la plume. */
  reprendre(): void
  ecrireSur(ligne: Ligne): void
  /** Replace la feuille sur la table : la table ou la ligne en cours a bougé. */
  cadrer(): void
}

/** Où se pose chaque ligne dans la composition d'A2. */
const PLACES: Record<Ligne, string> = {
  ti: '.titre',
  b: '.voix p',
  quand: '.faits li:first-child',
  ou: '.faits li:last-child',
}

export function poserLaFeuille(
  cadre: HTMLElement,
  dire: {
    /** une ligne vient de changer */
    ecrit(ligne: Ligne, texte: string): void
    /** la plume se pose sur une ligne, ou quitte le papier (`null`) */
    plume(ligne: Ligne | null): void
    /** on a touché un prénom : il s'écrit dans les réglages, une fois pour toutes */
    noms(): void
    /** la ligne d'après, demandée au clavier */
    suivante(): void
  },
): Feuille {
  const table = cadre.parentElement as HTMLElement
  const dessous = document.createElement('div')
  dessous.className = 'pli__dessous'

  // A1 est déjà dans le document : on en prend une copie plutôt que de le réécrire.
  const dessus = document.querySelector('#a1')?.cloneNode(true) as HTMLElement
  dessus.removeAttribute('id')
  dessus.removeAttribute('style')
  dessus.hidden = false
  dessus.inert = true
  // Une image du pli, pas un second bouton « déplier » dans la page.
  dessus.setAttribute('aria-hidden', 'true')
  cadre.append(dessous, dessus)

  const lignes = new Map<Ligne, HTMLTextAreaElement>()
  let active: Ligne | null = null

  function ajuster(): void {
    const titre = lignes.get('ti')
    const h1 = dessous.querySelector<HTMLElement>('.titre')
    if (h1 && titre) ajusterLeTitre(h1, titre.value || titre.placeholder)
  }

  function poserLePli(pli: Pli): void {
    construire(dessous, pli, ETIQUETTES[pli.t])
    // Ce qui vit chez elle vit ici aussi : c'est son pli que je tiens.
    attendre(dessous, false)
    requestAnimationFrame(() => requestAnimationFrame(() => vivre(dessous)))
    // Son action à elle se montre, elle ne se touche pas d'ici.
    const action = dessous.querySelector<HTMLElement>('button.action')
    if (action) action.inert = true
    lignes.clear()
    active = null
  }

  function composer(quoi: Brouillon, noms: Noms): void {
    dessous.inert = false
    const papier = PAPIERS[quoi.t]
    // Les faits se composent même vides : leur place est celle où l'on va écrire.
    poserLePli({ v: 1, t: quoi.t, n: 0, ti: '', b: '', s: noms.s || 'ton prénom', d: noms.d || 'son prénom', ...(papier.quand ? { f: ['', ''] } : {}) })
    if (!noms.d) dessous.querySelector('.adresse, .legende')?.setAttribute('data-vide', '')
    if (!noms.s) dessous.querySelector('.signature, .legende')?.setAttribute('data-vide', '')
    for (const ligne of ORDRE) {
      const consigne = papier[ligne]
      const place = dessous.querySelector<HTMLElement>(PLACES[ligne])
      if (!consigne || !place) continue
      const plume = document.createElement('textarea')
      plume.className = 'ecriture'
      plume.rows = 1
      plume.value = quoi[ligne]
      plume.placeholder = consigne.attend
      plume.setAttribute('aria-label', consigne.nom)
      plume.enterKeyHint = 'next'
      plume.autocomplete = 'off'
      plume.addEventListener('focus', () => {
        active = ligne
        dire.plume(ligne)
      })
      plume.addEventListener('blur', () => {
        // D'une ligne à l'autre, le papier ne recule pas : seul un vrai départ le repose.
        requestAnimationFrame(() => {
          if (dessous.contains(document.activeElement)) return
          active = null
          dire.plume(null)
        })
      })
      plume.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') plume.blur()
        if (e.key !== 'Enter' || e.isComposing) return
        e.preventDefault()
        dire.suivante()
      })
      plume.addEventListener('input', () => {
        // Chez elle un retour à la ligne est une espace : autant qu'il le soit ici aussi,
        // au lieu de montrer une coupe qui ne partira pas.
        if (plume.value.includes('\n')) plume.value = plume.value.replace(/\s*\n\s*/g, ' ')
        ajuster()
        dire.ecrit(ligne, plume.value)
        cadrer()
      })
      place.append(plume)
      lignes.set(ligne, plume)
    }
    ajuster()
    // Fraunces peut arriver après la première composition : le titre se remesure avec elle.
    void document.fonts.load('600 58px Fraunces').then(ajuster)
  }

  /**
   * Où la feuille se pose. Entière et centrée quand on la regarde ; approchée, la ligne en
   * cours au milieu de ce qui reste de table, quand on écrit — le clavier prend la moitié de
   * l'écran, et on n'écrit pas dans un texte de neuf pixels.
   */
  function cadrer(): void {
    const l = table.clientWidth
    const h = table.clientHeight
    if (!l || !h) return
    let echelle = Math.min((l - 2 * AIR) / LARGEUR, (h - 2 * AIR) / HAUTEUR)
    let y = (h - HAUTEUR * echelle) / 2
    const plume = active ? lignes.get(active) : undefined
    if (plume) {
      // La feuille est peut-être en route : on lit sa taille du moment, pas celle qu'on vise.
      const vue = cadre.getBoundingClientRect()
      const boite = plume.getBoundingClientRect()
      const milieu = ((boite.top + boite.height / 2 - vue.top) * HAUTEUR) / vue.height
      echelle = Math.min((l - 2 * AIR_PLUME) / LARGEUR, 1.1)
      y = h / 2 - milieu * echelle
      const bas = h - AIR_PLUME - HAUTEUR * echelle
      y = Math.min(AIR_PLUME, Math.max(Math.min(bas, AIR_PLUME), y))
    }
    const x = (l - LARGEUR * echelle) / 2
    cadre.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${echelle})`
  }

  // Toucher le papier, c'est vouloir écrire : la ligne la plus proche prend la plume. À
  // cette échelle, viser un texte de dix pixels n'est pas une chose à demander.
  dessous.addEventListener('click', (e) => {
    if (!lignes.size || e.target instanceof HTMLTextAreaElement) return
    if ((e.target as Element).closest('.adresse, .signature, .legende')) {
      dire.noms()
      return
    }
    const loin = (p: HTMLElement): number => {
      const b = p.getBoundingClientRect()
      return Math.max(b.top - e.clientY, e.clientY - b.bottom, 0)
    }
    const [proche] = [...lignes.values()].sort((a, b) => loin(a) - loin(b))
    proche?.focus({ preventScroll: true })
  })

  new ResizeObserver(cadrer).observe(table)

  function retourner(pliee: boolean): void {
    cadre.toggleAttribute('data-pliee', pliee)
  }

  let petales: Petales | null = null

  return {
    feter() {
      petales ??= semer(table)
      petales.envol(0.6, 20)
    },
    composer,
    montrer: poserLePli,
    dessous,
    plier(pli) {
      ecrire(pli, dessus)
      fleurir(dessus)
      // Plié, il se relit et ne se retouche pas : même relevé, la plume n'y prend plus.
      dessous.inert = true
      retourner(true)
    },
    retourner,
    reprendre() {
      dessous.inert = false
      retourner(false)
    },
    ecrireSur: (ligne) => lignes.get(ligne)?.focus({ preventScroll: true }),
    cadrer,
  }
}
