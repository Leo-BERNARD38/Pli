// Les pétales — ceux qui passent pendant qu'elle regarde l'enveloppe, et ceux qui
// s'échappent quand elle l'ouvre.
//
// Un seul canevas par-dessus le pli, dessiné par du code : pas une image de plus. Il ne
// bloque rien — il ne prend pas le doigt, il s'arrête dès qu'il n'a plus rien à montrer, et
// le navigateur le suspend tout seul quand la page n'est pas à l'écran.
//
// Demandé en vague 3, comme tout ce qui n'est pas le premier texte.

const CALME = window.matchMedia('(prefers-reduced-motion: reduce)')

// Les teintes des aquarelles (scripts/peintures.mjs).
const TEINTES = ['#f7b3bb', '#f9c6cb', '#f08c84', '#fbd9dc', '#f4a6a0']
const CIRE = '#d2486c'

interface Petale {
  x: number
  y: number
  vx: number
  vy: number
  taille: number
  tour: number
  dTour: number
  /** le pétale se présente de face, puis de tranche : c'est ça qui le fait tomber */
  face: number
  dFace: number
  phase: number
  teinte: string
  coeur: boolean
  /** ce qui revient par le haut une fois sorti par le bas */
  reste: boolean
}

export interface Petales {
  /** Quelques-uns, qui passent. */
  flaner(combien: number): void
  /** Une bouffée, depuis cette hauteur (0 en haut, 1 en bas). */
  envol(hauteur: number, combien?: number, coeurs?: boolean): void
  /** Ceux qui flânent finissent leur chute, et ne reviennent pas. */
  laisser(): void
}

const MUET: Petales = { flaner() {}, envol() {}, laisser() {} }

const entre = (a: number, b: number): number => a + (b - a) * Math.random()

const PETALE = new Path2D('M0 .5C-.42 .3-.5-.2-.2-.5C-.1-.42 .06-.42 .14-.52C.5-.22 .42 .3 0 .5Z')
const COEUR = new Path2D('M0 .46C-.62 .06-.52-.42-.24-.42C-.1-.42 0-.3 0-.2C0-.3 .1-.42 .24-.42C.52-.42 .62 .06 0 .46Z')

export function semer(cadre: HTMLElement): Petales {
  if (CALME.matches) return MUET
  const toile = document.createElement('canvas')
  const x = toile.getContext('2d')
  if (!x) return MUET
  const pinceau = x
  toile.className = 'petales'
  toile.setAttribute('aria-hidden', 'true')
  cadre.append(toile)

  let l = 0
  let h = 0
  const mesurer = (): void => {
    const d = Math.min(window.devicePixelRatio || 1, 2)
    l = toile.clientWidth
    h = toile.clientHeight
    toile.width = Math.round(l * d)
    toile.height = Math.round(h * d)
    pinceau.setTransform(d, 0, 0, d, 0, 0)
  }
  new ResizeObserver(mesurer).observe(toile)
  mesurer()

  let vols: Petale[] = []
  let image = 0
  let avant = 0

  const naitre = (quoi: Partial<Petale>): Petale => ({
    x: entre(0, l),
    y: -20,
    vx: entre(-12, 12),
    vy: entre(26, 48),
    taille: entre(11, 20),
    tour: entre(0, 6.28),
    dTour: entre(-1, 1),
    face: entre(0, 6.28),
    dFace: entre(1.1, 2.6),
    phase: entre(0, 6.28),
    teinte: TEINTES[Math.floor(Math.random() * TEINTES.length)] as string,
    coeur: false,
    reste: false,
    ...quoi,
  })

  function dessiner(t: number): void {
    // Une image sautée ne téléporte personne.
    const dt = Math.min((t - (avant || t)) / 1000, 0.034)
    avant = t
    pinceau.clearRect(0, 0, l, h)
    for (const p of vols) {
      // L'air : il freine vite l'élan de la bouffée, puis le pétale retombe à sa vitesse.
      const air = Math.exp(-2.3 * dt)
      p.vx = p.vx * air
      p.vy = p.vy * air + (1 - air) * (30 + p.taille * 2.2)
      p.x += (p.vx + Math.sin(t / 900 + p.phase) * 24) * dt
      p.y += p.vy * dt
      p.tour += p.dTour * dt
      p.face += p.dFace * dt
      if (p.y > h + 24 && p.reste) Object.assign(p, naitre({ reste: true }))
      const vue = Math.cos(p.face)
      pinceau.save()
      pinceau.translate(p.x, p.y)
      pinceau.rotate(p.tour + Math.sin(t / 1100 + p.phase) * 0.5)
      pinceau.scale(p.taille * (0.25 + 0.75 * Math.abs(vue)), p.taille)
      pinceau.globalAlpha = 0.72 + 0.2 * Math.abs(vue)
      pinceau.fillStyle = p.teinte
      pinceau.fill(p.coeur ? COEUR : PETALE)
      pinceau.restore()
    }
    vols = vols.filter((p) => p.y < h + 24)
    if (vols.length) image = requestAnimationFrame(dessiner)
    else {
      image = 0
      avant = 0
      pinceau.clearRect(0, 0, l, h)
    }
  }
  const lancer = (): void => {
    if (!image) image = requestAnimationFrame(dessiner)
  }

  return {
    flaner(combien) {
      for (let i = vols.filter((p) => p.reste).length; i < combien; i += 1)
        vols.push(naitre({ y: entre(-h * 0.7, -20), reste: true }))
      lancer()
    },
    envol(hauteur, combien = 34, coeurs = false) {
      for (let i = 0; i < combien; i += 1) {
        const a = -Math.PI / 2 + entre(-1.05, 1.05)
        const v = entre(260, 1250)
        const coeur = coeurs && i % 2 === 0
        vols.push(
          naitre({
            x: l / 2 + entre(-l * 0.2, l * 0.2),
            y: h * hauteur,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            dTour: entre(-5, 5),
            dFace: entre(2, 6),
            coeur,
            ...(coeur ? { teinte: CIRE } : {}),
          }),
        )
      }
      lancer()
    },
    laisser() {
      for (const p of vols) p.reste = false
      vols = vols.filter((p) => p.y > -24)
    },
  }
}
