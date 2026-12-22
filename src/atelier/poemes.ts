// Quel poème — la liste de ceux que la moulinette a pliés, écrite sur le papier lui-même.
//
// Un poème s'écrit à mon bureau : ici on le CHOISIT (docs/parcours.md#létabli).
// C'est le seul moment de l'atelier qui demande le réseau — l'index est un fichier du dépôt,
// encodé comme les poèmes.

import { decoder, type Pli } from '../lib/codec.ts'
import { decoderLIndex, dernierNumero, nomDuFichier, type Entree } from '../lib/poeme.ts'
import { calerLeCompteur } from '../lib/tiroir.ts'

const PLIS = `${import.meta.env.BASE_URL}plis/`

/**
 * L'index, relu à chaque passage : un poème poussé depuis mon bureau doit s'y trouver sans
 * recharger. `null` quand le réseau a lâché — ce n'est pas « aucun poème », et ça ne se dit
 * pas pareil. Un index absent, lui, est un fait : rien n'est encore parti.
 */
async function relireLIndex(): Promise<Entree[] | null> {
  try {
    const reponse = await fetch(`${PLIS}index`)
    if (reponse.status === 404) return []
    if (!reponse.ok) return null
    const poemes = await decoderLIndex(await reponse.text())
    // Un poème écrit hors atelier a pris un numéro que mon compteur ignore. Il se cale sur
    // l'index, et seulement vers le haut (docs/donnees.md#lindex).
    calerLeCompteur(dernierNumero(poemes))
    return poemes
  } catch {
    return null
  }
}

/** Le poème entier, pour le montrer sous la feuille. `null` s'il n'arrive pas. */
export async function lirePoeme(nom: string): Promise<Pli | null> {
  try {
    const reponse = await fetch(`${PLIS}${nom}.txt`)
    return reponse.ok ? await decoder((await reponse.text()).trim()) : null
  } catch {
    return null
  }
}

function dire(texte: string, classe = 'voix voix--corps'): HTMLElement {
  const e = document.createElement('p')
  e.className = classe
  e.textContent = texte
  return e
}

/** Écrit la liste sur le papier d'un poème. */
export async function poserLesPoemes(
  papier: HTMLElement,
  choisir: (quoi: Entree, nom: string) => void,
): Promise<void> {
  papier.className = 'pli__dessous pli--aube'
  delete papier.dataset['attend']
  papier.dataset['type'] = 'poe'
  const tete = document.createElement('header')
  tete.className = 'tete'
  tete.append(dire('Pli', 'marque'), dire('un poème', 'etiquette'))
  const corps = document.createElement('div')
  corps.className = 'corps corps--liste'
  papier.replaceChildren(tete, corps)

  const poemes = await relireLIndex()
  // Un autre papier a pu être choisi pendant l'aller-retour : celui-ci n'est plus là.
  if (!corps.isConnected) return
  if (!poemes) {
    corps.append(dire('Pas de réseau.', 'voix'), dire('La liste revient avec lui.'))
    return
  }
  if (!poemes.length) {
    corps.append(
      dire('Aucun poème encore.', 'voix'),
      dire('Ils s’écrivent au bureau, puis passent à la moulinette. Ils arriveront ici.'),
    )
    return
  }
  for (const quoi of [...poemes].reverse()) {
    const bouton = document.createElement('button')
    bouton.type = 'button'
    bouton.className = 'poeme'
    bouton.append(dire(`nº ${String(quoi.n).padStart(3, '0')}`, 'etiquette'), dire(quoi.ti, 'voix'))
    bouton.addEventListener('click', () => choisir(quoi, nomDuFichier(quoi.n, quoi.j)))
    corps.append(bouton)
  }
}
