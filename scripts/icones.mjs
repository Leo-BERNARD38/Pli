// Fabrique les icônes de Pli et l'aperçu du lien, dans public/icones/.
//
//     node scripts/icones.mjs
//
// Une seule planche : une enveloppe rose et son sceau, le même dessin que le premier
// écran (index.html). L'aperçu y ajoute le ciel et les fleurs de scripts/peintures.mjs et la
// voix du produit. Les balises du <head> qui vont avec sont dans docs/installation.md.
//
// Règle du dossier : regénérer, jamais retoucher.
// Dépendance, hors de package.json exprès : playwright, pour le rendu de Chromium.

import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ICI = join(dirname(fileURLToPath(import.meta.url)), '..')
const SORTIE = join(ICI, 'public', 'icones')
const enLigne = (chemin, type) =>
  `data:${type};base64,${readFileSync(join(ICI, 'src', chemin)).toString('base64')}`

// — les encres de src/styles/tokens.css ————————————————————————————————————
const CREME = '#fffaf5'
const CARMIN = '#b52b50'
const ROSE = '#f7b7b8'
const CIRE = '#c43f60'
const SCEAU =
  'M51 3C66 2 80 8 89 20C97 31 98 47 95 62C91 78 81 90 66 95C51 99 34 98 21 89C8 80 2 65 3 49C4 34 11 20 23 11C31 5 41 4 51 3Z'

/** L'icône, sur une grille de 64 : le premier écran, en petit et bord à bord. Une lettre
 * claire, une enveloppe rose, un sceau. `part` : la taille du sceau, seul détail à tenir petit.
 * Tout ce qui compte est au centre : le masque d'Android peut couper où il veut. */
const dessin = (part) => `
  <rect width="64" height="64" fill="${CREME}"/>
  <path fill="#f3a9ad" d="M0 14L29 34.5Q32 36.600 35 34.5L64 14V20L35 40H29L0 20Z" opacity=".45"/>
  <path fill="${ROSE}" d="M0 16L29 36.5Q32 38.600 35 36.5L64 16V64H0Z"/>
  <path fill="none" stroke="#e79ba2" stroke-width=".7" d="M0 64L25 40M64 64L39 40"/>
  <g transform="translate(32 37) scale(${part}) rotate(-5) translate(-50 -50)"><path fill="${CIRE}" d="${SCEAU}"/><circle cx="50" cy="50" r="37" fill="none" stroke="${CREME}" stroke-width="2.6" opacity=".5"/></g>`.replace(/(\.\d)00/g, '$1')
const svg = (part) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">\n  <title>Pli</title>${dessin(part)}\n</svg>\n`

const apercu = () => `<style>
  @font-face{font-family:V;src:url(${enLigne('fonts/newsreader-italique.woff2', 'font/woff2')})}
  @font-face{font-family:M;src:url(${enLigne('fonts/caveat-600.woff2', 'font/woff2')})}
  *{margin:0;box-sizing:border-box} body{width:1200px;height:630px;overflow:hidden;position:relative;color:#4a2634;
    background:url(${enLigne('textures/ciel.webp', 'image/webp')}) 50% 62%/cover}
  .p{position:absolute;left:80px;top:74px;font:600 74px/1 M;color:${CARMIN};transform:rotate(-4deg)}
  .v{position:absolute;left:78px;top:236px;font:italic 104px/1.02 V;letter-spacing:-.02em}
  .d{position:absolute;left:82px;top:486px;font:600 44px/1 M}
  .e{position:absolute;left:560px;top:150px;width:520px;height:350px;transform:rotate(-4deg);filter:drop-shadow(0 2px 2px rgba(120,60,80,.18)) drop-shadow(0 26px 30px rgba(120,60,80,.26))}
  .f{position:absolute;right:-30px;bottom:-24px;height:400px}
</style><p class="p">Pli</p><p class="v">Un pli<br>t’attend.</p><p class="d">pour toi seule</p>
<svg class="e" viewBox="0 0 520 350"><rect width="520" height="350" rx="9" fill="${ROSE}"/>
<path d="M4 346L214 172M516 346L306 172" stroke="#e79ba2" stroke-width="1.6"/>
<path fill="#e79ba2" opacity=".55" d="M2 7L240 210Q260 226 280 210L518 7V12L280 216Q260 231 240 216L2 12Z"/>
<path fill="#fac6c5" d="M9 0H511Q519 1 517 7L280 208Q260 224 240 208L3 7Q1 1 9 0Z"/>
<g transform="translate(260 208) scale(.92) rotate(-5) translate(-50 -50)"><path fill="${CIRE}" d="${SCEAU}"/><circle cx="50" cy="50" r="38" fill="none" stroke="${CREME}" stroke-width="1.4" opacity=".5"/></g></svg>
<img class="f" src="${enLigne('textures/fleurs-droite.webp', 'image/webp')}">`

const MANIFESTE = {
  name: 'Pli',
  short_name: 'Pli',
  description: 'Un message qui arrive plié.',
  lang: 'fr',
  dir: 'ltr',
  start_url: '/Pli/',
  scope: '/Pli/',
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#FFFAF5',
  theme_color: '#FDEAE1',
  icons: [
    { src: '/Pli/icones/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
    { src: '/Pli/icones/icon-192.png', type: 'image/png', sizes: '192x192' },
    { src: '/Pli/icones/icon-512.png', type: 'image/png', sizes: '512x512' },
    { src: '/Pli/icones/icon-512-masque.png', type: 'image/png', sizes: '512x512', purpose: 'maskable' },
  ],
}

/** L'ico, à la main : trois tirages, pas un redimensionnement. */
function ico(tirages) {
  const tete = Buffer.alloc(6 + 16 * tirages.length)
  tete.writeUInt16LE(1, 2)
  tete.writeUInt16LE(tirages.length, 4)
  let ou = tete.length
  tirages.forEach(([taille, png], i) => {
    const b = 6 + 16 * i
    tete[b] = tete[b + 1] = taille
    tete.writeUInt16LE(1, b + 4)
    tete.writeUInt16LE(32, b + 6)
    tete.writeUInt32LE(png.length, b + 8)
    tete.writeUInt32LE(ou, b + 12)
    ou += png.length
  })
  return Buffer.concat([tete, ...tirages.map(([, png]) => png)])
}

const { chromium } = createRequire(
  join(execSync('npm root -g').toString().trim(), 'playwright', 'package.json'),
)('playwright')
const navigateur = await chromium.launch()
const page = await navigateur.newPage()
const ecrire = (nom, quoi) => {
  writeFileSync(join(SORTIE, nom), quoi)
  console.log(`${(Buffer.byteLength(quoi) / 1024).toFixed(1).padStart(7)} ko  ${nom}`)
}
async function tirer(taille, part = 0.23) {
  await page.setViewportSize({ width: taille, height: taille })
  await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg(part)}`)
  return page.screenshot()
}

ecrire('favicon.svg', svg(0.3))
ecrire('favicon.ico', ico([[16, await tirer(16, 0.36)], [32, await tirer(32, 0.32)], [48, await tirer(48, 0.3)]]))
ecrire('apple-touch-icon.png', await tirer(180))
ecrire('icon-192.png', await tirer(192))
ecrire('icon-512.png', await tirer(512))
ecrire('icon-512-masque.png', await tirer(512, 0.2))
ecrire('site.webmanifest', `${JSON.stringify(MANIFESTE, null, 2)}\n`)

await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(apercu())
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(200)
// En JPEG : WhatsApp renonce à un aperçu trop lourd, et le même en PNG pesait 521 ko.
ecrire('og.jpg', await page.screenshot({ type: 'jpeg', quality: 86 }))
await navigateur.close()
