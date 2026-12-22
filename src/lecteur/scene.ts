// La scène — tout ce qui compose et anime la page du dessous, d'un seul morceau.
//
// Rien ici n'est le premier texte : le document ne le porte pas, `fond.ts` le demande en
// vague 3, pendant qu'elle regarde l'enveloppe (docs/chargement.md). L'atelier, lui, importe
// les modules directement.

import '../styles/vivant.css'

export { construire, imagesDe } from './a2.ts'
export { fleurir } from './bouquet.ts'
export { cielVide } from './ciel.ts'
export { attendre, vivre } from './vivant.ts'
