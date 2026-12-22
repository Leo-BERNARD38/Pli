import fleurs from '../textures/fleurs-droite.webp'

/**
 * Le bouquet d'A1. Il se pose replié, puis se déplie : le premier écran n'a rien attendu, et
 * c'est la fin de l'attente qu'il annonce. Le papier passe devant lui, il est dans l'enveloppe.
 */
export function fleurir(a1: HTMLElement): void {
  if (a1.querySelector('.bouquet')) return
  const bouquet = document.createElement('div')
  bouquet.className = 'bouquet'
  bouquet.dataset['attend'] = ''
  const image = new Image()
  image.alt = ''
  image.src = fleurs
  bouquet.append(image)
  image.decode().then(
    () => {
      a1.querySelector('.corps')?.before(bouquet)
      requestAnimationFrame(() => requestAnimationFrame(() => delete bouquet.dataset['attend']))
    },
    () => {},
  )
}
