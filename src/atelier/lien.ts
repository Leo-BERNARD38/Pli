// Le lien — son adresse, et les deux façons de le faire partir.
//
// Le fragment ne quitte jamais l'appareil : c'est la garantie du produit, et c'est pourquoi
// l'adresse se fabrique ici, en entier, sans jamais être envoyée nulle part.

/** L'adresse du produit. Elle se gèle au premier pli envoyé (CLAUDE.md#les-invariants). */
const ADRESSE = `https://leo-bernard38.github.io${import.meta.env.BASE_URL}`

/** L'adresse d'un pli, depuis son seul payload. */
export function adresseDuPayload(payload: string): string {
  return `${ADRESSE}#c=${payload}`
}

/** L'adresse d'un poème : le nom de son fichier, et rien d'autre (docs/donnees.md#3-le-poème). */
export function adresseDuPoeme(nom: string): string {
  return `${ADRESSE}#p=${nom}`
}

/** Le partage natif existe-t-il ? Au bureau, souvent non : copier devient l'action. */
export const PARTAGE = typeof navigator.share === 'function'

/** Rend vrai quand le lien est parti. Un partage refermé sans choisir n'est pas un incident. */
export async function partager(adresse: string): Promise<boolean> {
  try {
    await navigator.share({ url: adresse })
    return true
  } catch {
    return false
  }
}

/** Rend vrai quand le lien est dans le presse-papier. Il peut être fermé. */
export async function copier(adresse: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(adresse)
    return true
  } catch {
    return false
  }
}
