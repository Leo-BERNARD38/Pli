import ciel from '../textures/ciel.webp'
import nuageLoin from '../textures/nuage-loin.webp'
import nuagePres from '../textures/nuage-pres.webp'

function toile(adresse: string): HTMLImageElement {
  const image = new Image()
  image.alt = ''
  image.decoding = 'async'
  image.src = adresse
  image.decode().then(
    () => image.setAttribute('data-peinte', ''),
    () => {},
  )
  return image
}

/** Le journal vide : un ciel où deux nuages passent, et rien dedans encore. */
export function cielVide(): HTMLElement {
  const image = document.createElement('div')
  image.className = 'image image--pleine'
  image.dataset['vit'] = ''
  const fond = toile(ciel)
  fond.style.objectPosition = '60% 0%'
  image.append(fond)
  for (const [nom, adresse] of [['loin', nuageLoin], ['pres', nuagePres]] as const) {
    const nuage = document.createElement('div')
    nuage.className = `vivant vivant--${nom}`
    nuage.append(toile(adresse))
    image.append(nuage)
  }
  return image
}
