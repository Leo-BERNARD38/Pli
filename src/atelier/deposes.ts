// D5 · les plis déposés — relire et renvoyer ce que j'ai déposé.
//
// La même ligne que le sommaire de C1, chez elle : une vignette du papier, ce qui est écrit,
// le numéro et la date. Le verbe est là pour que les deux listes ne se confondent pas : chez
// elle une date dit quand un pli s'est déplié, ici quand il est parti.

import { decoder } from '../lib/codec.ts'
import { depuis, relire } from '../lib/dates.ts'
import { deposes, viderLesDeposes, type Depose } from '../lib/tiroir.ts'

function element(nom: string, classe: string, texte?: string): HTMLElement {
  const e = document.createElement(nom)
  e.className = classe
  if (texte !== undefined) e.textContent = texte
  return e
}

/** Son titre, ou sa première ligne. Un payload illisible rend `null` : sa ligne s'en va seule. */
async function nommer(quoi: Depose): Promise<string | null> {
  try {
    const pli = await decoder(quoi.c)
    return pli.ti.trim() || (Array.isArray(pli.b) ? (pli.b[0] ?? '') : pli.b)
  } catch {
    return null
  }
}

/** « déposé hier ». Un horodatage abîmé se tait. */
function quand(quoi: Depose, maintenant: Date): string {
  try {
    return ` · déposé ${depuis(relire(quoi.le), maintenant)}`
  } catch {
    return ''
  }
}

/** Tient l'écran. La fonction rendue reconstruit la liste à chaque passage. */
export function tenirLesDeposes(
  ecran: HTMLElement,
  renvoyer: (quoi: Depose) => void,
): () => Promise<void> {
  const un = (quoi: string): HTMLElement => ecran.querySelector(quoi) as HTMLElement
  const liste = un('[data-deposes="liste"]')
  const rien = un('[data-deposes="rien"]')
  const aide = un('[data-deposes="aide"]')
  const vider = un('[data-vider]')

  // Deux touches, et la première ne fait que prévenir : l'historique ne se rattrape pas.
  let arme = false
  const desarmer = (): void => {
    arme = false
    vider.textContent = 'vider l’historique'
  }
  vider.addEventListener('click', () => {
    if (!arme) {
      arme = true
      vider.textContent = 'touche encore : rien ne se rattrape'
      return
    }
    viderLesDeposes()
    void refaire()
  })
  vider.addEventListener('blur', desarmer)

  async function refaire(): Promise<void> {
    const maintenant = new Date()
    const gardes = deposes()
    const noms = await Promise.all(gardes.map(nommer))
    const lignes = gardes.flatMap((quoi, rang) => {
      const nom = noms[rang]
      if (nom === null || nom === undefined) return []
      const bouton = element('button', 'depose')
      bouton.setAttribute('type', 'button')
      bouton.addEventListener('click', () => renvoyer(quoi))
      const vignette = element('span', 'vignette')
      vignette.dataset['type'] = quoi.t
      const texte = element('span', 'depose__texte')
      texte.append(
        element('span', 'depose__nom', nom),
        element(
          'span',
          'etiquette etiquette--fine',
          `nº ${String(quoi.n).padStart(3, '0')}${quand(quoi, maintenant)}`,
        ),
      )
      bouton.append(vignette, texte)
      const item = document.createElement('li')
      item.append(bouton)
      return [item]
    })
    liste.replaceChildren(...lignes)
    liste.hidden = aide.hidden = vider.hidden = lignes.length === 0
    rien.hidden = lignes.length > 0
    desarmer()
  }
  return refaire
}
