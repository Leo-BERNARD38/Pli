// Ce qui vit dans un pli — ce qui éclôt quand il s'ouvre, puis se balance.
//
// Ce module ne fait que poser et retirer deux attributs ; tout le mouvement est écrit dans
// `src/styles/vivant.css`. Rien ici ne tourne pendant le geste.
//
//   attendre()  avant que le doigt se pose : les fleurs repliées, les mots cachés
//   vivre()     au moment où le pli s'ouvre : tout éclôt, une fois, puis se balance

const CALME = window.matchMedia('(prefers-reduced-motion: reduce)')

/** Coupe un texte en mots qui arrivent l'un après l'autre. Le texte lu, lui, ne change pas. */
function enMots(e: HTMLElement, depart: number): number {
  const mots = (e.textContent ?? '').split(/( |\n)/)
  // Un poème de deux cents mots n'est pas une chorégraphie : au-delà, il arrive d'un bloc.
  let rang = depart
  e.replaceChildren(
    ...mots.map((mot) => {
      if (!mot.trim()) return document.createTextNode(mot)
      const s = document.createElement('span')
      s.className = 'mot'
      s.style.setProperty('--rang', String(Math.min(rang, 26)))
      s.textContent = mot
      rang += 1
      return s
    }),
  )
  return rang
}

/** `mots` faux : dans l'atelier les mots s'écrivent, ils n'arrivent pas. */
export function attendre(dessous: HTMLElement, mots = true): void {
  delete dessous.dataset['vit']
  if (CALME.matches) return
  let rang = 0
  if (mots) for (const e of dessous.querySelectorAll<HTMLElement>('.adresse, .titre, .griffe, .voix p')) rang = enMots(e, rang)
  dessous.dataset['attend'] = ''
}

export function vivre(dessous: HTMLElement): void {
  delete dessous.dataset['attend']
  dessous.dataset['vit'] = ''
}
