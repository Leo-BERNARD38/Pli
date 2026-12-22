// Les quatre papiers — ce que chacun demande, ce qu'il peut porter, et le pli qui en sort.
//
// Les plafonds sont ceux de docs/donnees.md#ce-que-le-papier-peut-porter, mesurés dans un
// vrai pli déplié. Ils ne s'estiment pas, et c'est l'atelier qui les tient.

import type { Pli, Type } from '../lib/codec.ts'
import type { Brouillon, Reglages } from '../lib/tiroir.ts'

/** Les lignes qu'on écrit à même le papier, dans l'ordre où on les traverse. */
export type Ligne = 'ti' | 'b' | 'quand' | 'ou'

/** Ce qu'une ligne dit d'elle-même. */
export interface Consigne {
  /** dans la barre de la plume, au-dessus du clavier */
  nom: string
  /** sur le papier, tant que rien n'y est écrit */
  attend: string
  /** ce que le guide en dit quand elle manque ; absent = facultative */
  manque?: string
  /** le plafond du papier, en signes */
  plafond?: number
}

const TITRE = { nom: 'le titre', attend: 'ton titre', manque: 'Il manque le titre.' }
const MOT = { nom: 'ton mot', manque: 'Il manque ton mot.' }

/** Le poème n'a pas de ligne : il s'écrit au bureau, et se choisit ici. */
export const PAPIERS: Record<Type, Partial<Record<Ligne, Consigne>>> = {
  inv: {
    ti: { ...TITRE, plafond: 16 },
    b: { ...MOT, attend: 'ton mot, comme à voix haute', plafond: 46 },
    quand: { nom: 'quand', attend: 'quel jour' },
    ou: { nom: 'où', attend: 'quel endroit' },
  },
  pen: { b: { ...MOT, attend: 'ce qui te traverse, en deux lignes', plafond: 256 } },
  sou: {
    ti: { ...TITRE, plafond: 70 },
    b: { ...MOT, attend: 'ce dont tu te souviens', plafond: 312 },
  },
  poe: {},
}

export const ORDRE: readonly Ligne[] = ['ti', 'b', 'quand', 'ou']

/** Combien de signes restent — négatif quand ça déborde, `null` quand rien ne borne. */
export function reste(quoi: Brouillon, ligne: Ligne): number | null {
  const plafond = PAPIERS[quoi.t][ligne]?.plafond
  return plafond === undefined ? null : plafond - [...quoi[ligne].trim()].length
}

/** Ce qui empêche de déposer : la première ligne en cause, et la phrase qui le dit. */
export function ceQuiManque(quoi: Brouillon): { ligne: Ligne; dit: string } | null {
  for (const ligne of ORDRE) {
    const consigne = PAPIERS[quoi.t][ligne]
    if (consigne?.manque && quoi[ligne].trim() === '') return { ligne, dit: consigne.manque }
    const trop = -(reste(quoi, ligne) ?? 0)
    if (consigne && trop > 0) {
      return { ligne, dit: `Trop long pour le papier : ${trop} ${trop > 1 ? 'signes' : 'signe'} de trop.` }
    }
  }
  return null
}

/**
 * Le pli tel qu'il voyagera. Une ligne que le type ne demande pas ne part pas, même si elle
 * est restée écrite d'un autre papier. Les clés absentes sont omises, jamais mises à `null`
 * (docs/donnees.md#1-le-pli).
 */
export function fabriquer(quoi: Brouillon, n: number, qui: Reglages): Pli {
  const papier = PAPIERS[quoi.t]
  const dire = (ligne: Ligne): string => (papier[ligne] ? quoi[ligne].trim() : '')
  const pli: Pli = { v: 1, t: quoi.t, n, ti: dire('ti'), b: dire('b'), s: qui.s }
  if (qui.d) pli.d = qui.d
  const faits = [dire('quand'), dire('ou')].filter(Boolean)
  if (faits.length) pli.f = faits
  if (quoi.t === 'inv' && qui.w) pli.w = qui.w
  return pli
}
