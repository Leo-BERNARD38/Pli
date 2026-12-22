// L'atelier — mon côté, dans la même page que le sien.
//
//   D0 le seuil  →  l'établi  ⇄  D4 les réglages
//                             ⇄  D5 les plis déposés
//
// Ce module arrive à la volée, avec son balisage et sa feuille, quand on va sur `#/atelier`
// (src/lecteur/main.ts). Rien de lui n'est dans le document qu'elle attend, et il garde sa
// propre copie de ce qu'il partage avec le lecteur (vite.config.ts).
//
// L'aiguillage interne ne touche pas au hash : aucune adresse de l'atelier ne s'envoie.

import '../styles/atelier.css'

import type { Type } from '../lib/codec.ts'
import { reglages, seuilFranchi } from '../lib/tiroir.ts'

import balisage from './atelier.html?raw'
import { tenirLesDeposes } from './deposes.ts'
import { tenirLEtabli } from './etabli.ts'
import { tenirLesReglages } from './reglages.ts'
import { tenirLeSeuil } from './seuil.ts'
import { suivreLaVue } from './vue.ts'

type Ecran = 'd0' | 'etabli' | 'd4' | 'd5'

/** Un écran demandé se pose, celui qui ouvre la page jamais (src/lecteur/main.ts). La durée
 * est en clair : le minifieur réécrit les durées CSS, et ça a déjà cassé le dépliage. */
const POSE = 160
const CALME = window.matchMedia('(prefers-reduced-motion: reduce)')

let monte = false

/**
 * La seule porte du module. Le premier appel monte tout ; les suivants ne font rien — les
 * écrans sont restés là où on les a laissés, et traverser ne perd rien.
 *
 * `feuilleDuType` vient du lecteur : les quatre feuilles des types sont les siennes, et le
 * papier de l'établi se compose avec elles.
 */
export function tenirLAtelier(feuilleDuType: (type: Type) => Promise<unknown>): void {
  if (monte) return
  monte = true

  const atelier = document.createElement('div')
  atelier.id = 'atelier'
  atelier.innerHTML = balisage
  document.body.append(atelier)
  suivreLaVue(atelier)

  const ecrans = new Map<Ecran, HTMLElement>()
  for (const nom of ['d0', 'etabli', 'd4', 'd5'] as const) {
    ecrans.set(nom, atelier.querySelector(`#${nom}`) as HTMLElement)
  }
  const ecran = (quel: Ecran): HTMLElement => ecrans.get(quel) as HTMLElement

  /** Un écran, et un seul. Le focus suit, sinon il reste sur ce qui vient de disparaître —
   * sur l'écran et non sur sa première ligne : le clavier monterait sans qu'on l'ait demandé. */
  function montrer(quel: Ecran): void {
    const premier = [...ecrans.values()].every((e) => e.hidden)
    for (const [nom, e] of ecrans) e.hidden = nom !== quel
    const arrive = ecran(quel)
    if (!premier && !CALME.matches) {
      arrive.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: POSE,
        easing: 'cubic-bezier(.32,.72,0,1)',
      })
    }
    arrive.tabIndex = -1
    arrive.focus({ preventScroll: true })
  }

  const relireLesReglages = tenirLesReglages(ecran('d4'))
  const allerAuxDeposes = async (): Promise<void> => {
    // La liste se relit avant de se montrer : le décodage est asynchrone, et l'écran
    // s'afficherait sinon une image sans elle.
    await relireLesDeposes()
    montrer('d5')
  }

  const etabli = tenirLEtabli(
    ecran('etabli'),
    {
      reglages(manque) {
        montrer('d4')
        relireLesReglages(manque)
      },
      deposes: () => void allerAuxDeposes(),
    },
    feuilleDuType,
  )
  const relireLesDeposes = tenirLesDeposes(ecran('d5'), (quoi) => {
    void etabli.renvoyer(quoi).then(() => montrer('etabli'))
  })

  atelier.addEventListener('click', (e) => {
    const va = (e.target as Element).closest<HTMLElement>('[data-va]')?.dataset['va']
    if (va === 'd5') void allerAuxDeposes()
    if (va === 'd4') {
      relireLesReglages()
      montrer('d4')
    }
    if (va === 'etabli') {
      etabli.relire()
      montrer('etabli')
    }
  })

  etabli.poser()
  if (seuilFranchi()) {
    montrer('etabli')
    return
  }
  montrer('d0')
  tenirLeSeuil(ecran('d0'), () => {
    // La première fois, on dit d'abord qui l'on est : après, l'établi ne demande plus rien.
    if (reglages().s && reglages().d) {
      montrer('etabli')
      return
    }
    relireLesReglages()
    montrer('d4')
  })
}
