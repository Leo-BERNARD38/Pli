// Peint les aquarelles de Pli, dans src/textures/.
//
//     node scripts/peintures.mjs            toutes
//     node scripts/peintures.mjs pre mer  celles-là
//
// Elles ne viennent d'aucune banque d'images : c'est du code qui peint, avec une graine fixe.
// La technique est celle de l'aquarelle numérique : une forme se déforme un peu, et se pose
// vingt à quarante fois presque transparente. Les bords se chevauchent mal, comme de l'eau.
//
// Chaque scène est rendue EN COUCHES — le fond d'un côté, ce qui bouge de l'autre — parce
// que c'est la feuille de style qui les anime (src/styles/vivant.css).
//
// Règle du dossier de sortie : regénérer, jamais retoucher.
// Dépendance, hors de package.json exprès : playwright, pour le canevas de Chromium.

import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'

const SORTIE = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'textures')

/* — ce qui suit tourne dans la page ————————————————————————————————————————— */
function atelierDePeinture() {
  let graine = 1
  const alea = () => {
    graine = (graine + 0x6d2b79f5) | 0
    let t = Math.imul(graine ^ (graine >>> 15), 1 | graine)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const entre = (a, b) => a + (b - a) * alea()
  const gauss = () => Math.sqrt(-2 * Math.log(1 - alea())) * Math.cos(6.2832 * alea())
  const un = (l) => l[Math.floor(alea() * l.length)]

  const toile = (l, h) => {
    const c = document.createElement('canvas')
    c.width = l
    c.height = h
    return c.getContext('2d')
  }

  /** Chaque côté se casse en son milieu, un peu à côté. Trois fois, et la forme est vivante. */
  function deformer(p, force, tours) {
    for (let t = 0; t < tours; t += 1) {
      const q = []
      for (let i = 0; i < p.length; i += 1) {
        const a = p[i]
        const b = p[(i + 1) % p.length]
        const d = Math.hypot(b[0] - a[0], b[1] - a[1])
        q.push(a, [(a[0] + b[0]) / 2 + gauss() * d * force, (a[1] + b[1]) / 2 + gauss() * d * force])
      }
      p = q
    }
    return p
  }
  function tracer(x, p) {
    x.beginPath()
    p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)))
    x.closePath()
  }
  /** Un lavis : la forme, posée `n` fois presque transparente, et un bord où l'eau s'arrête. */
  function lavis(x, forme, couleur, { n = 26, alpha = 0.05, force = 0.16, bord = 0.16 } = {}) {
    const base = deformer(forme, force * 0.6, 2)
    x.save()
    x.fillStyle = couleur
    x.globalAlpha = alpha
    for (let i = 0; i < n; i += 1) {
      tracer(x, deformer(base, force, 2))
      x.fill()
    }
    if (bord) {
      x.globalAlpha = bord
      x.strokeStyle = couleur
      x.lineWidth = 1.6
      x.lineJoin = 'round'
      tracer(x, deformer(base, force * 0.35, 2))
      x.stroke()
    }
    x.restore()
  }
  const rond = (cx, cy, rx, ry = rx, n = 12, a = 0) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * 6.2832
      const u = Math.cos(t) * rx
      const v = Math.sin(t) * ry
      return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)]
    })
  /** Un pétale : part de (0,0), s'ouvre, finit rond ou un peu fendu. */
  const petale = (cx, cy, a, long, large, creux = 0) => {
    const f = [
      [0, 0], [0.22, -0.3], [0.55, -0.5], [0.85, -0.42], [1, -0.16],
      [1 - creux, 0], [1, 0.16], [0.85, 0.42], [0.55, 0.5], [0.22, 0.3],
    ]
    return f.map(([u, v]) => {
      const X = u * long
      const Y = v * large
      return [cx + X * Math.cos(a) - Y * Math.sin(a), cy + X * Math.sin(a) + Y * Math.cos(a)]
    })
  }

  /** Le grain du papier : le pigment se dépose dans les creux. */
  function grain(x, force = 0.05) {
    const { width: l, height: h } = x.canvas
    const im = x.getImageData(0, 0, l, h)
    const d = im.data
    const G = 256
    const bruit = Array.from({ length: G * G }, () => alea() - 0.5)
    const lire = (a, b) => bruit[(((b % G) + G) % G) * G + (((a % G) + G) % G)]
    for (let j = 0; j < h; j += 1)
      for (let i = 0; i < l; i += 1) {
        const k = (j * l + i) * 4
        if (!d[k + 3]) continue
        const b = lire(i >> 1, j >> 1) * 0.6 + lire(i >> 2, (j >> 2) + 91) * 0.8 + lire(i >> 4, j >> 4) * 0.5
        const m = 1 + b * force
        d[k] = Math.min(255, d[k] * m)
        d[k + 1] = Math.min(255, d[k + 1] * m)
        d[k + 2] = Math.min(255, d[k + 2] * m)
      }
    x.putImageData(im, 0, 0)
  }

  /** Un ciel : un dégradé, puis de grandes taches mouillées qui le troublent. */
  function ciel(x, l, h, arrets, taches, n = 26) {
    const g = x.createLinearGradient(0, 0, 0, h)
    arrets.forEach(([o, c]) => g.addColorStop(o, c))
    x.fillStyle = g
    x.fillRect(0, 0, l, h)
    x.save()
    x.filter = `blur(${l / 46}px)`
    for (let i = 0; i < n; i += 1) {
      const y = alea() * h
      const c = un(taches)
      lavis(x, rond(alea() * l, y, entre(l * 0.14, l * 0.42), entre(l * 0.03, l * 0.09), 10, entre(-0.12, 0.12)), c, {
        n: 7, alpha: 0.055, force: 0.3, bord: 0,
      })
    }
    x.restore()
  }

  function nuage(x, cx, cy, t, lumiere, ombre) {
    const boules = Array.from({ length: 9 }, (_, i) => {
      const u = (i - 4) / 4
      return [cx + u * t, cy - (1 - u * u) * t * 0.28 * entre(0.6, 1.2), t * (0.2 + 0.2 * (1 - u * u)) * entre(0.8, 1.15)]
    })
    x.save()
    x.filter = `blur(${t / 22}px)`
    for (const [a, b, r] of boules) lavis(x, rond(a, b + r * 0.34, r * 1.12, r * 0.6), ombre, { n: 8, alpha: 0.05, force: 0.25, bord: 0 })
    x.filter = `blur(${t / 60}px)`
    for (const [a, b, r] of boules) lavis(x, rond(a, b, r, r * 0.74), lumiere, { n: 16, alpha: 0.085, force: 0.24, bord: 0.05 })
    x.restore()
  }

  /* — les fleurs ———————————————————————————————————————————————————————— */
  const VERTS = ['#7d9a78', '#94ad84', '#6b8b72', '#a8b98c']
  const quad = (a, b, c, t) => [
    (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0],
    (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1],
  ]
  function tige(x, a, b, c, e, couleur) {
    const g = []
    const d = []
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14
      const p = quad(a, b, c, t)
      const q = quad(a, b, c, Math.min(1, t + 0.01))
      const s = quad(a, b, c, Math.max(0, t - 0.01))
      const n = Math.atan2(q[1] - s[1], q[0] - s[0]) + 1.5708
      const w = e * (1 - t * 0.55) * entre(0.85, 1.15)
      g.push([p[0] + Math.cos(n) * w, p[1] + Math.sin(n) * w])
      d.unshift([p[0] - Math.cos(n) * w, p[1] - Math.sin(n) * w])
    }
    lavis(x, [...g, ...d], couleur, { n: 12, alpha: 0.12, force: 0.03, bord: 0.3 })
  }
  function feuille(x, cx, cy, a, long, couleur) {
    lavis(x, petale(cx, cy, a, long, long * 0.34, -0.12), couleur, { n: 16, alpha: 0.07, force: 0.07, bord: 0.3 })
    x.save()
    x.globalAlpha = 0.3
    x.strokeStyle = '#fff8ef'
    x.lineWidth = 2
    x.beginPath()
    x.moveTo(cx, cy)
    x.lineTo(cx + Math.cos(a) * long * 0.85, cy + Math.sin(a) * long * 0.85)
    x.stroke()
    x.restore()
  }
  function coquelicot(x, cx, cy, r, a) {
    const c = un(['#ee7f73', '#f08c7a', '#e96f73', '#f39a8b'])
    const s = un(['#dc5a63', '#e0646a'])
    for (const [da, k] of [[-2.2, 0.86], [-0.95, 0.86], [-1.57, 1.02], [-2.75, 0.66], [-0.38, 0.66]]) {
      const p = petale(cx, cy + r * 0.2, a + da, r * 1.12 * k, r * 1.35, 0.06)
      lavis(x, p, c, { n: 18, alpha: 0.075, force: 0.1, bord: 0.22 })
      lavis(x, petale(cx, cy + r * 0.2, a + da, r * 0.62 * k, r * 0.62), s, { n: 9, alpha: 0.05, force: 0.18, bord: 0 })
    }
    lavis(x, rond(cx, cy + r * 0.12, r * 0.15), '#6b4352', { n: 14, alpha: 0.08, bord: 0.1 })
    for (let i = 0; i < 16; i += 1) {
      const t = alea() * 6.28
      const d = r * entre(0.16, 0.32)
      x.fillStyle = '#6b4352aa'
      x.beginPath()
      x.arc(cx + Math.cos(t) * d, cy + r * 0.1 + Math.sin(t) * d * 0.8, r * 0.022, 0, 7)
      x.fill()
    }
  }
  function cosmos(x, cx, cy, r, plat = 0.86, teintes = ['#f5b5c3', '#f8c6cf', '#f0a3b8', '#fbd9dc']) {
    const c = un(teintes)
    const n = 8
    const d = alea()
    const av = x.getTransform()
    x.translate(cx, cy)
    x.scale(1, plat)
    for (let i = 0; i < n; i += 1) {
      const a = d + (i / n) * 6.2832 + entre(-0.07, 0.07)
      const L = r * entre(0.92, 1.06)
      lavis(x, petale(0, 0, a, L, r * 0.68, 0.09), c, { n: 20, alpha: 0.1, force: 0.07, bord: 0.26 })
      lavis(x, petale(0, 0, a, L * 0.5, r * 0.26), '#e0708f', { n: 7, alpha: 0.05, force: 0.14, bord: 0 })
    }
    lavis(x, rond(0, 0, r * 0.17), '#f4b84f', { n: 16, alpha: 0.12, bord: 0.3 })
    lavis(x, rond(r * 0.03, r * 0.05, r * 0.1), '#d98a35', { n: 9, alpha: 0.07, bord: 0 })
    x.setTransform(av)
  }
  function paquerette(x, cx, cy, r) {
    const n = 13
    const d = alea()
    for (let i = 0; i < n; i += 1)
      lavis(x, petale(cx, cy, d + (i / n) * 6.2832, r * entre(0.9, 1.05), r * 0.3), '#fffaf2', { n: 13, alpha: 0.13, force: 0.05, bord: 0.3 })
    x.save()
    x.globalCompositeOperation = 'source-atop'
    x.restore()
    lavis(x, rond(cx, cy, r * 0.27), '#f6bd55', { n: 16, alpha: 0.12, bord: 0.3 })
  }
  function lavande(x, a, b, c, t) {
    for (let i = 0; i < 15; i += 1) {
      const p = quad(a, b, c, 0.6 + (i / 15) * 0.4)
      const r = t * (1 - i / 24)
      lavis(x, rond(p[0] + (i % 2 ? 1 : -1) * r * 0.6, p[1], r * 0.72, r * 0.5, 9, i % 2 ? 0.6 : -0.6), un(['#b7a3d6', '#c8b4e0', '#a893c9']), { n: 10, alpha: 0.085, force: 0.12, bord: 0.2 })
    }
  }

  /** Une touffe : des tiges qui partent toutes du même pied, pour pouvoir se balancer. Elle se
      peint en deux plans, le fond et le devant : d'un seul bloc, elle penchait comme un carton. */
  function touffe(l, h, pied, herbes, plants) {
    const x = toile(l, h)
    const bas = h + 20
    for (let i = 0; i < herbes; i += 1) {
      const a = [pied + gauss() * l * 0.16, bas]
      const H = entre(h * 0.18, h * 0.5)
      const c = [a[0] + gauss() * l * 0.12, bas - H]
      tige(x, a, [a[0] + gauss() * 14, bas - H * 0.6], c, entre(2, 5), un(VERTS))
    }
    for (const [fx, fy, r, quoi] of plants) {
      const c = [fx * l, fy * h]
      const a = [pied + (c[0] - pied) * 0.25 + gauss() * 14, bas]
      const b = [a[0] + (c[0] - a[0]) * 0.2, (bas + c[1]) / 2 - 40]
      const v = un(VERTS)
      tige(x, a, b, c, quoi === 'l' ? 3 : 4.4, v)
      for (let i = 0; i < 2; i += 1) {
        const p = quad(a, b, c, entre(0.25, 0.65))
        const s = i ? 1 : -1
        feuille(x, p[0], p[1], -1.57 + s * entre(0.5, 0.95), entre(50, 100), un(VERTS))
      }
      if (quoi === 'c') coquelicot(x, c[0], c[1], r, entre(-0.25, 0.25))
      if (quoi === 'o') cosmos(x, c[0], c[1], r, entre(0.72, 0.95))
      if (quoi === 'p') paquerette(x, c[0], c[1], r)
      if (quoi === 'l') lavande(x, a, b, c, r)
      if (quoi === 'b') {
        lavis(x, petale(c[0], c[1] + r, -1.57, r * 2, r * 1.3), '#ee8c86', { n: 18, alpha: 0.08, force: 0.07 })
        lavis(x, petale(c[0], c[1] + r * 1.1, -1.57, r * 1.1, r * 1.15), v, { n: 14, alpha: 0.09, force: 0.07 })
      }
    }
    grain(x, 0.07)
    // Le pied se fond : coupée net, la touffe laissait un liseré au bas de son cadre.
    const fonte = x.createLinearGradient(0, h * 0.86, 0, h * 0.965)
    fonte.addColorStop(0, 'rgba(0,0,0,0)')
    fonte.addColorStop(1, '#000')
    x.globalAlpha = 1
    x.globalCompositeOperation = 'destination-out'
    x.fillStyle = fonte
    x.fillRect(0, h * 0.86, l, h)
    return x
  }

  const colline = (l, h, y, amp, f, p) => {
    const s = [[-20, h + 20]]
    for (let i = 0; i <= 12; i += 1) s.push([-20 + (i / 12) * (l + 40), y + Math.sin((i / 12) * f + p) * amp])
    s.push([l + 20, h + 20])
    return s
  }

  /** `creux` : la lumière commence au bord du soleil quand il est peint dessous. */
  function lueur(l, h, cx, cy, r, creux = 0) {
    const x = toile(l, h)
    const g = x.createRadialGradient(cx, cy, creux ? 0 : r * 0.2, cx, cy, r)
    if (creux) g.addColorStop(creux, '#fff3d600')
    ;[[creux ? creux + 0.02 : 0, '#fff3d6ee'], [0.45, '#fff0d088'], [1, '#fff0d000']].forEach(([o, c]) => g.addColorStop(o, c))
    x.fillStyle = g
    x.fillRect(0, 0, l, h)
    return x
  }

  return {
    /* L'INVITATION — un pré, le soir, le soleil qui traîne. */
    pre() {
      graine = 11
      const l = 1080, h = 1180
      const x = toile(l, h)
      ciel(x, l, h, [[0, '#f7c3bb'], [0.3, '#fbd3c0'], [0.55, '#fee3c9'], [0.8, '#fff1e2'], [1, '#fff7f0']], ['#f6b2b4', '#fde0c4', '#f9c4b0', '#e9c0d6', '#fff0dc'])
      grain(x, 0.06)
      return x
    },
    /* Le soleil et sa lumière, à part : il se lève derrière les collines. */
    soleil() {
      graine = 12
      const x = toile(1080, 1180)
      lavis(x, rond(700, 560, 112, 112, 44), '#fb9f83', { n: 26, alpha: 0.09, force: 0.05, bord: 0.12 })
      grain(x, 0.06)
      return x
    },
    /* Une lumière n'a pas de détail : quatre fois plus petite, elle ne se voit pas moins. */
    halo: () => lueur(270, 295, 175, 140, 86),
    'halo-mer': () => lueur(240, 260, 120, 117, 88, 0.26),
    collines() {
      graine = 13
      const l = 1080, h = 1180
      const x = toile(l, h)
      lavis(x, colline(l, h, 700, 38, 5, 0.4), '#e6b6c8', { n: 26, alpha: 0.085, force: 0.05 })
      lavis(x, colline(l, h, 770, 44, 6, 2.2), '#dcb1bf', { n: 26, alpha: 0.085, force: 0.05 })
      lavis(x, colline(l, h, 850, 34, 5, 4), '#cfc3a2', { n: 26, alpha: 0.085, force: 0.05 })
      lavis(x, colline(l, h, 930, 26, 7, 1), '#b9c29a', { n: 26, alpha: 0.085, force: 0.05 })
      for (let i = 0; i < 260; i += 1) {
        const y = 900 + alea() ** 1.6 * 260
        const r = 3 + ((y - 900) / 260) * 11
        x.globalAlpha = 0.6
        lavis(x, rond(alea() * l, y, r, r * 0.7, 7), un(['#f08c84', '#f7b3bb', '#fff6ea', '#f4a28f', '#c3b0dc']), { n: 5, alpha: 0.18, force: 0.2, bord: 0 })
      }
      x.globalAlpha = 1
      grain(x, 0.06)
      return x
    },
    'fleurs-gauche'() {
      graine = 23
      return touffe(680, 900, 230, 8, [
        [0.8, 0.66, 50, 'p'], [0.4, 0.34, 100, 'c'], [0.56, 0.56, 82, 'o'], [0.3, 0.72, 78, 'c'],
      ])
    },
    'fleurs-gauche-fond'() {
      graine = 24
      return touffe(680, 900, 230, 24, [
        [0.62, 0.42, 24, 'l'], [0.2, 0.2, 20, 'l'], [0.12, 0.32, 26, 'b'], [0.2, 0.52, 74, 'o'],
      ])
    },
    'fleurs-droite'() {
      graine = 41
      return touffe(620, 900, 450, 8, [
        [0.3, 0.6, 46, 'p'], [0.6, 0.5, 96, 'c'], [0.44, 0.72, 66, 'o'], [0.8, 0.68, 78, 'c'],
      ])
    },
    'fleurs-droite-fond'() {
      graine = 42
      return touffe(620, 900, 450, 24, [
        [0.42, 0.3, 22, 'l'], [0.88, 0.16, 22, 'l'], [0.62, 0.24, 26, 'b'], [0.8, 0.36, 88, 'o'],
      ])
    },
    /* LA PENSÉE — un ciel où l'on se perd, et deux nuages pour le traverser. */
    ciel() {
      graine = 7
      const l = 900, h = 1950
      const x = toile(l, h)
      ciel(x, l, h, [[0, '#c9c3ea'], [0.25, '#dcc8e6'], [0.48, '#f3cfd9'], [0.7, '#fcdccf'], [1, '#fff1e3']], ['#d5c6ec', '#f8d2dc', '#fde3d3', '#c4c6ee', '#f6c4cf'], 40)
      x.save()
      x.filter = 'blur(26px)'
      x.globalAlpha = 0.7
      x.fillStyle = '#fffaf0'
      x.beginPath(); x.arc(640, 430, 96, 0, 7); x.fill()
      x.restore()
      lavis(x, rond(640, 430, 62, 62, 40), '#fffaf0', { n: 24, alpha: 0.12, force: 0.03, bord: 0.3 })
      for (let i = 0; i < 46; i += 1) {
        x.globalAlpha = entre(0.35, 0.95)
        x.fillStyle = '#fffaf2'
        x.beginPath(); x.arc(alea() * l, alea() ** 1.7 * 900, entre(1.4, 4), 0, 7); x.fill()
      }
      x.globalAlpha = 1
      grain(x, 0.045)
      return x
    },
    /* Quelques étoiles de plus, à part : celles-là scintillent. */
    etoiles() {
      graine = 9
      const x = toile(900, 1950)
      for (let i = 0; i < 22; i += 1) {
        const a = entre(30, 870), b = entre(120, 700), r = entre(2.4, 5)
        const g = x.createRadialGradient(a, b, 0, a, b, r * 4)
        g.addColorStop(0, '#fffaf2'); g.addColorStop(0.22, '#fffaf2cc'); g.addColorStop(1, '#fffaf200')
        x.fillStyle = g
        x.beginPath(); x.arc(a, b, r * 4, 0, 7); x.fill()
      }
      return x
    },
    'nuage-loin'() {
      graine = 5
      const x = toile(900, 420)
      nuage(x, 450, 240, 330, '#fff4ee', '#e6bcd0')
      grain(x, 0.03)
      return x
    },
    'nuage-pres'() {
      graine = 17
      const x = toile(1100, 560)
      nuage(x, 370, 330, 270, '#fff6f1', '#eeb9c4')
      nuage(x, 700, 300, 260, '#fff4f0', '#f0c0c4')
      grain(x, 0.03)
      return x
    },
    /* LE SOUVENIR — la mer, au moment où l'on se tait. */
    mer() {
      graine = 29
      const l = 960, h = 1040
      const x = toile(l, h)
      ciel(x, l, 560, [[0, '#d6c6e6'], [0.4, '#f6c9cd'], [0.75, '#fdd3b6'], [1, '#fee6c4']], ['#f7bcc0', '#fde0c4', '#d9c4ea', '#fbc6ae'], 26)
      x.save()
      x.filter = 'blur(34px)'
      x.globalAlpha = 0.8
      x.fillStyle = '#fff2cf'
      x.beginPath(); x.arc(480, 470, 170, 0, 7); x.fill()
      x.restore()
      lavis(x, rond(480, 470, 86, 86, 44), '#fb9a7c', { n: 26, alpha: 0.06, force: 0.04, bord: 0.12 })
      const g = x.createLinearGradient(0, 548, 0, h)
      ;[[0, '#f3b9b0'], [0.2, '#d9aebf'], [0.6, '#a9a7cb'], [1, '#a4b8d0']].forEach(([o, c]) => g.addColorStop(o, c))
      x.fillStyle = g
      x.fillRect(0, 548, l, h)
      for (let i = 0; i < 150; i += 1) {
        const u = alea()
        const y = 556 + u * u * 330
        lavis(x, rond(alea() * l, y, entre(40, 150) * (0.5 + u), 2 + u * 8, 10), un(['#f9cfc4', '#8f94c2', '#c7a5c6', '#fbe3d0', '#94a9cc']), { n: 6, alpha: 0.07, force: 0.12, bord: 0 })
      }
      const plage = [[-20, h + 20], [-20, 905], [160, 880], [380, 912], [600, 900], [800, 935], [l + 20, 915], [l + 20, h + 20]]
      lavis(x, plage.map(([a, b]) => [a, b - 14]), '#fffaf2', { n: 24, alpha: 0.075, force: 0.06, bord: 0.2 })
      lavis(x, plage.map(([a, b]) => [a, b + 12]), '#f3d3b8', { n: 34, alpha: 0.09, force: 0.05, bord: 0.12 })
      grain(x, 0.06)
      return x
    },
    /* Eux, devant la vague. */
    couple() {
      graine = 30
      const x = toile(960, 1040)
      // Deux silhouettes, tout près l'une de l'autre.
      for (const [px, t] of [[560, 1], [588, 0.9]]) {
        const P = '#7a5268'
        const o = { n: 22, alpha: 0.11, force: 0.05, bord: 0.2 }
        const sol = 914
        const H = 104 * t
        lavis(x, rond(px, sol - H * 0.9, H * 0.095, H * 0.115, 16), P, o)
        const e = t < 1 ? 0.2 : 0.15
        lavis(x, [[px - H * 0.05, sol - H * 0.82], [px + H * 0.05, sol - H * 0.82], [px + H * 0.13, sol - H * 0.7], [px + H * e, sol - H * 0.3], [px + H * 0.08, sol - H * 0.3], [px + H * 0.07, sol], [px - H * 0.07, sol], [px - H * 0.08, sol - H * 0.3], [px - H * e, sol - H * 0.3], [px - H * 0.13, sol - H * 0.7]], P, o)
      }
      grain(x, 0.06)
      return x
    },
    /* La dernière vague, qui vient mourir et qui repart. */
    ecume() {
      graine = 33
      const x = toile(960, 1040)
      const bord = [[-60, 868], [120, 846], [360, 878], [590, 864], [800, 900], [1020, 880]]
      const lame = (d) => bord.map(([a, b]) => [a, b + d])
      lavis(x, [...lame(-26), ...lame(8).reverse()], '#c3b4d2', { n: 14, alpha: 0.05, force: 0.05, bord: 0 })
      lavis(x, [...lame(-4), ...lame(12).reverse()], '#fffaf2', { n: 26, alpha: 0.09, force: 0.06, bord: 0.3 })
      return x
    },
    /* Le soleil sur l'eau, à part : c'est lui qui scintille. */
    reflets() {
      graine = 31
      const x = toile(960, 1040)
      for (let i = 0; i < 60; i += 1) {
        const u = alea()
        const y = 556 + u * 290
        lavis(x, rond(480 + gauss() * (26 + u * 60), y, entre(20, 60), 3 + u * 5, 9), un(['#ffe9c2', '#fdc7a2', '#fff4de']), { n: 7, alpha: 0.11, force: 0.12, bord: 0 })
      }
      return x
    },
    /* LE POÈME — une branche fleurie qui entre par le coin. */
    branche() {
      graine = 3
      const l = 820, h = 760
      const x = toile(l, h)
      const B = '#a98579'
      const a = [l + 20, 40], b = [520, 60], c = [130, 330]
      tige(x, a, b, c, 11, B)
      const rameaux = [[0.3, [640, 260], [600, 420]], [0.5, [420, 260], [450, 430]], [0.62, [330, 120], [220, 96]], [0.78, [230, 330], [260, 470]]]
      const bouts = [c]
      for (const [t, m, f] of rameaux) { tige(x, quad(a, b, c, t), m, f, 6, B); bouts.push(f) }
      const T = ['#f9c3cc', '#fbd3d6', '#f6b0bf', '#fde2e0']
      const poser = (p, r) => {
        const d = alea()
        for (let i = 0; i < 5; i += 1) {
          const t = d + i * 1.2566
          lavis(x, petale(p[0], p[1], t, r, r * 0.92, 0.12), un(T), { n: 15, alpha: 0.085, force: 0.08, bord: 0.24 })
          lavis(x, petale(p[0], p[1], t, r * 0.45, r * 0.3), '#e88aa0', { n: 7, alpha: 0.05, force: 0.12, bord: 0 })
        }
        for (let i = 0; i < 9; i += 1) {
          const t = alea() * 6.28, q = r * entre(0.2, 0.42)
          x.strokeStyle = '#d9738c88'; x.lineWidth = 1.6
          x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] + Math.cos(t) * q, p[1] + Math.sin(t) * q); x.stroke()
          x.fillStyle = '#f2b04c'
          x.beginPath(); x.arc(p[0] + Math.cos(t) * q, p[1] + Math.sin(t) * q, 3, 0, 7); x.fill()
        }
      }
      for (const p of bouts) for (let i = 0; i < 3; i += 1) feuille(x, p[0] + gauss() * 20, p[1] + gauss() * 16, alea() * 6.28, entre(40, 72), un(['#a8b98c', '#b9c79c']))
      for (const p of bouts) for (let i = 0; i < 4; i += 1) poser([p[0] + gauss() * 40, p[1] + gauss() * 34], entre(32, 54))
      for (let i = 0; i < 12; i += 1) { const p = quad(a, b, c, entre(0.08, 0.92)); poser([p[0] + gauss() * 20, p[1] + gauss() * 26], entre(30, 56)) }
      grain(x, 0.06)
      return x
    },
  }
}

/** Ce qui est découpé pèse par sa découpe : à cette taille le bord reste net sur un écran ×3, et
    l'invitation tient dans ses 250 ko (docs/chargement.md). */
const ECHELLES = {
  'fleurs-gauche': 0.74,
  'fleurs-gauche-fond': 0.74,
  'fleurs-droite': 0.74,
  'fleurs-droite-fond': 0.74,
  collines: 0.8,
}

const { chromium } = createRequire(join(execSync('npm root -g').toString().trim(), 'x.js'))('playwright')
const page0 = await chromium.launch()
const noms = await (async () => {
  const p = await page0.newPage()
  await p.addScriptTag({ content: `window.peindre = (${atelierDePeinture})()` })
  const tous = await p.evaluate(() => Object.keys(window.peindre))
  await p.close()
  const voulus = process.argv.slice(2)
  return voulus.length ? tous.filter((n) => voulus.includes(n)) : tous
})()
await Promise.all(
  noms.map(async (nom) => {
    const p = await page0.newPage()
    await p.addScriptTag({ content: `window.peindre = (${atelierDePeinture})()` })
    const b64 = await p.evaluate(
      ([n, echelle]) => {
        const { canvas } = window.peindre[n]()
        const petit = document.createElement('canvas')
        petit.width = Math.round(canvas.width * echelle)
        petit.height = Math.round(canvas.height * echelle)
        const x = petit.getContext('2d')
        x.imageSmoothingQuality = 'high'
        x.drawImage(canvas, 0, 0, petit.width, petit.height)
        return petit.toDataURL('image/webp', 0.78).split(',')[1]
      },
      [nom, ECHELLES[nom] ?? 1],
    )
    const octets = Buffer.from(b64, 'base64')
    writeFileSync(join(SORTIE, `${nom}.webp`), octets)
    console.log(`${(octets.length / 1024).toFixed(0).padStart(5)} ko  ${nom}.webp`)
    await p.close()
  }),
)
await page0.close()
