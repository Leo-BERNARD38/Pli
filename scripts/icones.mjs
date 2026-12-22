// Fabrique les icônes de Pli et l'aperçu du lien, dans public/icones/.
//
//     node scripts/icones.mjs
//
// Une seule planche : une enveloppe rose et son cœur de cire, le même dessin que le premier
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
const COEUR =
  'M50 91C16 67 5 49 7 31C9 13 32 6 44 19C47 22 49 26 51 30C53 25 57 20 62 17C76 8 95 18 94 36C93 55 77 71 50 91Z'

/** L'icône, sur une grille de 64. `part` : ce que le dessin occupe — la variante masquable
 * rentre dans le disque qu'Android découpe. */
const dessin = (part) => `
  <defs><linearGradient id="a" x2="0.4" y2="1"><stop stop-color="#ffdccb"/><stop offset="1" stop-color="#e2d3ee"/></linearGradient></defs>
  <rect width="64" height="64" fill="url(#a)"/>
  <g transform="translate(32 33) scale(${part}) translate(-32 -33)">
    <rect x="13" y="11" width="38" height="34" rx="3" fill="${CREME}"/>
    <path fill="#f39fa9" d="M7 25.500C7 23.600 8.800 22.600 10.500 23.500L29.800 34.800C31.200 35.600 32.800 35.600 34.200 34.800L53.500 23.500C55.200 22.600 57 23.600 57 25.500V50.500C57 53 55 55 52.500 55H11.500C9 55 7 53 7 50.500Z"/>
    <g transform="translate(32 37)"><circle r="11.500" fill="${CARMIN}"/><path transform="scale(.125) translate(-50 -50)" fill="${CREME}" d="${COEUR}"/></g>
  </g>`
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
  .e{position:absolute;left:640px;top:96px;width:470px;height:470px;transform:rotate(5deg);filter:drop-shadow(0 26px 30px rgba(120,60,80,.3))}
  .f{position:absolute;right:-26px;bottom:-22px;height:420px}
</style><p class="p">Pli</p><p class="v">Un pli<br>t’attend.</p><p class="d">pour toi seule</p>
<svg class="e" viewBox="5 8 54 50">${dessin(1).replace(/<rect width="64".*?\/>/, '')}</svg>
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
async function tirer(taille, part = 1) {
  await page.setViewportSize({ width: taille, height: taille })
  await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg(part)}`)
  return page.screenshot()
}

ecrire('favicon.svg', svg(1.08))
ecrire('favicon.ico', ico([[16, await tirer(16, 1.16)], [32, await tirer(32, 1.12)], [48, await tirer(48, 1.08)]]))
ecrire('apple-touch-icon.png', await tirer(180))
ecrire('icon-192.png', await tirer(192))
ecrire('icon-512.png', await tirer(512))
ecrire('icon-512-masque.png', await tirer(512, 0.72))
ecrire('site.webmanifest', `${JSON.stringify(MANIFESTE, null, 2)}\n`)

await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(apercu())
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(200)
// En JPEG : WhatsApp renonce à un aperçu trop lourd, et le même en PNG pesait 521 ko.
ecrire('og.jpg', await page.screenshot({ type: 'jpeg', quality: 86 }))
await navigateur.close()
