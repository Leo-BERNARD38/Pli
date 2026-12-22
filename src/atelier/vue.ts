// La hauteur visible de l'atelier — le seul endroit du produit où elle n'est pas la hauteur
// de la fenêtre (docs/appareils.md#latelier-sur-mon-téléphone).
//
// C'est le seul écran avec un clavier. Quand il monte, le viewport de disposition ne bouge
// pas : le navigateur découvre la ligne en cours en **faisant remonter la page**, et
// l'action collée en bas part sous le clavier.
//
// Deux réglages tiennent ça, et il faut les deux. `interactive-widget=resizes-content`, sur
// le meta viewport du document (index.html), empêche le déplacement : le navigateur
// rétrécit le viewport au lieu de pousser la page. Ce module-ci, lui, ne fait que donner
// sa hauteur à l'écran. Le second sans le premier ne suffit pas, et on l'a vu : l'atelier
// rétrécissait bien, mais sur une vue déjà déplacée, et il partait hors de l'écran par le
// haut (23/08/2026). Ils donnent le même nombre, ils ne se battent pas.
//
// `interactive-widget` n'existe que sur Chrome — mon téléphone, le seul qui voie l'atelier
// (.claude/decisions.md, 19/08/2026). Sur Safari, `--vue-h` dimensionne l'écran mais rien ne
// rattrape le déplacement de la vue : c'est un manque connu, et il ne se mesure pas d'ici.
//
// Il écrit sur les écrans, jamais sur la racine : une variable de racine recalcule le style
// de tout l'arbre pour quelques éléments, et docs/fluidite.md#ce-qui-a-le-droit-de-bouger ne
// change pas de raison parce qu'on change d'entrée. C'est déjà ce que faisait plateau.ts —
// écrire sur le seul consommateur — et scripts/verifie.mjs refuse l'autre écriture.

/** Suit la hauteur visible et l'écrit en `--vue-h` sur le conteneur de l'atelier. */
export function suivreLaVue(atelier: HTMLElement): void {
  const vue = window.visualViewport
  // Sans visualViewport, `.ecran` retombe sur son `100dvh` de secours, et c'est très bien.
  if (!vue) return

  let posee = 0
  let demande = 0

  const regler = (): void => {
    demande = 0
    // Là où `interactive-widget` n'existe pas, le navigateur a déplacé la page pour montrer
    // la ligne. L'écran tient déjà dans ce qui reste : la page revient à sa place.
    window.scrollTo(0, 0)
    const hauteur = Math.round(vue.height)
    if (hauteur === posee) return
    posee = hauteur
    atelier.style.setProperty('--vue-h', `${hauteur}px`)
  }

  // Le clavier envoie une volée d'événements pendant qu'il monte. Une image, une écriture,
  // et seulement si le nombre a changé.
  const demander = (): void => {
    if (!demande) demande = requestAnimationFrame(regler)
  }

  regler()
  vue.addEventListener('resize', demander)
}
