// D4 · les réglages — les deux prénoms, le numéro de réponse, le prochain numéro.
//
// Ce qui est écrit est gardé, à chaque signe : il n'y a rien à enregistrer. Chaque ligne dit
// à quoi elle sert, et ce qu'elle attend encore.
//
// Rien d'ici n'entre dans le dépôt : le numéro ne connaît que deux endroits, ce téléphone et
// un lien déjà envoyé (docs/donnees.md#5-mon-historique).

import {
  fixerLeProchainNumero,
  noterLesReglages,
  numeroDeReponse,
  prochainNumero,
  reglages,
} from '../lib/tiroir.ts'

export function tenirLesReglages(ecran: HTMLElement): (manque?: 'w' | 's' | 'd') => void {
  const w = ecran.querySelector('#w') as HTMLInputElement
  const s = ecran.querySelector('#s') as HTMLInputElement
  const d = ecran.querySelector('#d') as HTMLInputElement
  const n = ecran.querySelector('#n') as HTMLInputElement
  const ditW = ecran.querySelector('#w-dit') as HTMLElement

  const dire = (): void => {
    ditW.textContent =
      w.value.trim() && !numeroDeReponse(w.value)
        ? 'Il manque des chiffres.'
        : 'C’est là qu’arrive sa réponse à une invitation.'
  }
  const noter = (): void => {
    noterLesReglages({ w: numeroDeReponse(w.value), s: s.value.trim(), d: d.value.trim() })
    dire()
  }
  w.addEventListener('input', noter)
  s.addEventListener('input', noter)
  d.addEventListener('input', noter)
  n.addEventListener('input', () => {
    const nombre = Number(n.value.replace(/\D/g, ''))
    if (nombre >= 1) fixerLeProchainNumero(nombre)
  })

  /** Se rejoue à chaque passage : le numéro a pu avancer. Mène à la ligne qui manque. */
  return (manque) => {
    const garde = reglages()
    const numero = numeroDeReponse(garde.w)
    w.value = numero && `+${numero}`
    s.value = garde.s
    d.value = garde.d
    n.value = String(prochainNumero())
    dire()
    if (manque) ({ w, s, d })[manque].focus()
  }
}
