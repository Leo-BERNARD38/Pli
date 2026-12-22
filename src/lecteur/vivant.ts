// Ce qui vit dans un pli — ce qui éclôt quand il s'ouvre, puis se balance.
//
// Ce module ne fait que couper les textes, dire QUAND chacun arrive, et poser ou retirer deux
// attributs ; tout le mouvement est écrit dans `src/styles/vivant.css`. Rien ici ne tourne
// pendant le geste.
//
//   attendre()  avant que le doigt se pose : les fleurs repliées, les mots cachés
//   vivre()     au moment où le pli s'ouvre : tout éclôt, une fois, puis se balance

const CALME = window.matchMedia('(prefers-reduced-motion: reduce)')

/** Chaque type a sa voix : une pensée se dit lentement, un poème vers à vers, et la légende
    d'une photo attend que la photo vienne. En ms : le premier mot, puis l'écart au suivant. */
const RYTHME: Record<string, readonly [depart: number, pas: number]> = {
  inv: [420, 48],
  pen: [700, 90],
  poe: [560, 150],
  sou: [1000, 48],
}
/** Au-delà, la suite arrive d'un bloc : on lit, on n'attend pas. */
const DERNIER = 18

const quand = (e: HTMLElement, ms: number): void => e.style.setProperty('--quand', `${Math.round(ms)}ms`)

/** Coupe un texte en morceaux qui arrivent l'un après l'autre. Le texte lu ne change pas. */
function enMots(e: HTMLElement, rang: number, coupe: RegExp, [depart, pas]: readonly [number, number]): number {
  e.replaceChildren(
    ...(e.textContent ?? '').split(coupe).map((mot) => {
      if (!mot.trim()) return document.createTextNode(mot)
      const s = document.createElement('span')
      s.className = 'mot'
      quand(s, depart + Math.min(rang, DERNIER) * pas)
      s.textContent = mot
      rang += 1
      return s
    }),
  )
  return rang
}

/** Ce qui est à la main s'ÉCRIT, de gauche à droite : un cache glisse, le texte reste en place. */
function aLaMain(e: HTMLElement, ms: number): number {
  const texte = e.textContent ?? ''
  if (!texte) return ms
  const cache = document.createElement('span')
  const encre = document.createElement('span')
  cache.className = 'ecrit'
  encre.textContent = texte
  cache.append(encre)
  e.replaceChildren(cache)
  const duree = 260 + Math.min(texte.length, 16) * 42
  quand(e, ms)
  e.style.setProperty('--duree', `${duree}ms`)
  return ms + duree
}

/** `mots` faux : dans l'atelier les mots s'écrivent, ils n'arrivent pas. */
export function attendre(dessous: HTMLElement, mots = true): void {
  delete dessous.dataset['vit']
  if (CALME.matches) return
  if (mots) {
    const type = dessous.dataset['type'] ?? 'inv'
    const rythme = RYTHME[type] ?? [420, 48]
    const un = (quoi: string): HTMLElement | null => dessous.querySelector<HTMLElement>(quoi)
    const adresse = un('.adresse')
    if (adresse) aLaMain(adresse, rythme[0] - 260)
    let rang = 1
    for (const e of dessous.querySelectorAll<HTMLElement>('.titre, .voix p'))
      rang = enMots(e, rang, type === 'poe' && !e.matches('.titre') ? /(\n)/ : /( |\n)/, rythme)
    let fin = rythme[0] + Math.min(rang, DERNIER) * rythme[1] + 160
    const griffe = un('.griffe:not(.signature)')
    if (griffe) fin = aLaMain(griffe, fin)
    const faits = un('.faits')
    if (faits) {
      quand(faits, fin)
      fin += 260
    }
    // Elle signe la page : rien ne vient après elle que l'action.
    const signature = un('.signature, .legende')
    if (signature) fin = aLaMain(signature, fin)
    const action = un('button.action')
    if (action) quand(action, Math.min(fin, 2400))
  }
  dessous.dataset['attend'] = ''
}

export function vivre(dessous: HTMLElement): void {
  delete dessous.dataset['attend']
  dessous.dataset['vit'] = ''
}
