// La vague 3 — pendant qu'elle regarde le volet.
//
// Elle a le texte, elle a le volet qui invite, elle n'a encore rien touché. Cette seconde-là
// paie tout le reste du parcours (docs/chargement.md#vague-3--pendant-quelle-regarde-le-volet).
//
// Trois règles, et elles se voient dans le code :
//   · jamais avant que A1 soit peint ;
//   · la scène d’abord (elle dit quelles images il faut), puis les images, puis la police ;
//   · tout est fini AVANT le premier pointerdown. Le geste déplace ce qui est prêt, il ne
//     fabrique rien (docs/fluidite.md#la-file-dattente-principale).

import type { Pli, Type } from '../lib/codec.ts'

export type Scene = typeof import('./scene.ts')

// Un pli n'a qu'un type : une seule de ces quatre feuilles est jamais demandée. Elles sont
// écrites en clair, une par une — un `import()` calculé n'est pas analysable au build.
export const FEUILLES: Record<Type, () => Promise<unknown>> = {
  inv: () => import('../styles/inv.css'),
  pen: () => import('../styles/pen.css'),
  poe: () => import('../styles/poe.css'),
  sou: () => import('../styles/sou.css'),
}

/** Ce qui compose et anime A2. Rien de l'enveloppe n'en dépend : elle ne l'attend pas. */
const SCENE = (): Promise<Scene> => import('./scene.ts')

/** Le drapeau du rechargement de secours (docs/donnees.md — les clés portent leur version). */
const DRAPEAU = 'pli.v1.recharge'

/**
 * Un fichier empreinté qui manque, c'est presque toujours la même chose : le document a
 * jusqu'à dix minutes de retard sur le site, et l'empreinte qu'il nomme n'existe plus
 * (docs/mises-a-jour.md#2-un-rechargement-de-secours-une-seule-fois).
 *
 * Une seule fois, jamais deux : la boucle de rechargement est le seul échec inacceptable
 * ici. Le paramètre de requête est indispensable — un rechargement simple peut resservir le
 * même document depuis le cache — et **le fragment est recopié tel quel**, sinon on
 * recharge sur un journal vide au lieu du pli.
 */
export function rechargerUneFois(): void {
  try {
    if (sessionStorage.getItem(DRAPEAU)) return
    sessionStorage.setItem(DRAPEAU, '1')
  } catch {
    // Navigation privée : pas de drapeau, donc pas de garantie contre la boucle. On
    // n'insiste pas — ce qui est affiché reste affiché.
    return
  }
  window.location.replace(`${import.meta.env.BASE_URL}?r=${Date.now()}${window.location.hash}`)
}

/** Après le premier rendu, et pas avant. */
function auRepos(): Promise<void> {
  return new Promise((suite) => {
    const poser = (): void => {
      // `in window` restreindrait `window` à `never` dans la branche du repli : on regarde
      // la fonction elle-même. Safari ne l'a que depuis 17.4 — nos deux appareils l'ont,
      // le repli reste celui que docs/chargement.md prescrit.
      const auRepos = window.requestIdleCallback
      if (typeof auRepos === 'function') auRepos.call(window, () => suite(), { timeout: 1000 })
      else window.setTimeout(suite, 0)
    }
    if (document.readyState === 'complete') poser()
    else window.addEventListener('load', poser, { once: true })
  })
}

/**
 * Les images du type, décodées. Les 30 à 60 ms de fil principal que coûte un décodage se
 * paient ici, pendant qu'elle regarde l'enveloppe — jamais pendant le geste
 * (docs/ressources.md#ce-quune-grande-image-coûte).
 *
 * On les garde sous la main jusqu'à ce qu'A2 soit construite, sinon le navigateur est libre
 * de jeter ce qu'il vient de décoder. Une image qui n'arrive pas laisse son aplat.
 */
function peintures(adresses: string[]): Promise<unknown> {
  return Promise.allSettled(
    adresses.map((adresse) => {
      const image = new Image()
      image.src = adresse
      return image.decode().then(() => image)
    }),
  )
}

/**
 * Prépare A2 dans la couche du dessous. Rend la main quand elle est **construite et
 * peinte** — c'est à ce moment, et pas avant, que le geste peut s'armer. `null` : la scène n'a
 * pas pu arriver, et il n'y a rien à déplier.
 */
export async function preparer(
  dessous: HTMLElement,
  pli: Pli,
  etiquette: string,
  /** Le pli est encore fermé : ce qui doit éclore attend, replié. */
  ferme: boolean,
): Promise<Scene | null> {
  await auRepos()

  // 1 · la scène et la feuille du type. Elles sont empreintées : elles peuvent manquer sur un
  // document périmé.
  let scene: Scene
  try {
    ;[scene] = await Promise.all([SCENE(), FEUILLES[pli.t]()])
  } catch {
    rechargerUneFois()
    return null
  }

  // 2 · les images du type, décodées.
  const peintes = await peintures(scene.imagesDe(pli.t))

  // 3 · Fraunces, pour que le titre d'A2 ne saute pas au moment où il s'affiche. Elle n'est
  // pas préchargée : la liste de la vague 2 est fermée, et A1 n'a pas de titre.
  try {
    await document.fonts.load('600 58px Fraunces')
  } catch {
    // Une police qui n'arrive pas donne du texte en police de secours, rien de plus.
  }

  // 4 · le DOM d'A2, construit d'un coup, avec ses images déjà décodées.
  scene.construire(dessous, pli, etiquette)
  if (ferme) scene.attendre(dessous)
  void peintes

  // 5 · et peint : deux images, le temps que la disposition et la peinture soient faites.
  await new Promise<void>((suite) =>
    requestAnimationFrame(() => requestAnimationFrame(() => suite())),
  )
  return scene
}
