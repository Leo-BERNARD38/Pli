// L'établi — un seul écran pour choisir, écrire, plier et envoyer.
//
// Il y en avait quatre, et l'on perdait le papier de vue entre chacun. Ici il reste au
// milieu ; seul le bas change :
//
//   data-etat="ecrit"   on choisit le papier, on touche une ligne, on dépose
//   data-etat="plume"   le clavier est là : le papier s'approche, le bas se fait petit
//   data-etat="plie"    il est plié, il ne reste qu'à l'envoyer
//
// Un mot en bas dit toujours la prochaine chose à faire. « Déposer » n'est jamais gris :
// s'il manque quelque chose, il le dit et y mène.

import { decoder, encoder, type Pli, type Type } from '../lib/codec.ts'
import { rendezVous } from '../lib/dates.ts'
import {
  brouillon,
  noterLeBrouillon,
  noterUnDepot,
  numeroDeReponse,
  prochainNumero,
  reglages,
  type Brouillon,
  type Depose,
} from '../lib/tiroir.ts'

import { poserLaFeuille } from './feuille.ts'
import { adresseDuPayload, adresseDuPoeme, copier, PARTAGE, partager } from './lien.ts'
import { ceQuiManque, fabriquer, ORDRE, PAPIERS, reste, type Ligne } from './papiers.ts'
import { lirePoeme, poserLesPoemes } from './poemes.ts'

/** Sous ce nombre de signes, on prévient. Au-dessus, compter ne ferait que presser. */
const PREVENIR = 15

/** Un pli plié, prêt à partir. */
interface Plie {
  adresse: string
  n: number
  /** À noter au départ — absent pour un poème et pour un renvoi, qui ne se déposent pas. */
  depot?: Omit<Depose, 'le'>
  /** ce que le retour défait */
  retour: { dit: string; va: () => void }
  parti: boolean
}

const VIERGE = { ti: '', b: '', quand: '', ou: '' }

/** Le bas de l'écran change de rôle, il ne se masque pas : `inert` suit ce qui se voit. */
type Etat = 'ecrit' | 'plume' | 'plie'

export function tenirLEtabli(
  ecran: HTMLElement,
  aller: { reglages(manque: 'w' | 's' | 'd'): void; deposes(): void },
  feuilleDuType: (type: Type) => Promise<unknown>,
): { poser(): void; relire(): void; renvoyer(quoi: Depose): Promise<void> } {
  const un = <E extends HTMLElement = HTMLElement>(quoi: string): E =>
    ecran.querySelector<E>(quoi) as E
  const guide = un('[data-guide]')
  const mot = un('[data-plie]')
  const nom = un('[data-nom]')
  const resteDit = un('[data-reste]')
  const suivante = un('[data-suivante]')
  const propositions = un('[data-propositions]')
  const defaire = un('[data-retour="defaire"]')
  const recus = un('[data-retour="recus"]')
  const envoyer = un('[data-envoyer]')
  const copie = un('[data-copier]')
  const autre = un('[data-autre]')
  const deposer = un('[data-deposer]')

  let ecrit: Brouillon = brouillon() ?? { t: 'inv', ...VIERGE }
  let ligne: Ligne | null = null
  let plie: Plie | null = null
  /** Relevée pour relire, le temps d'un regard. */
  let relevee = false
  /** Le dernier pli fabriqué : le replier sans y toucher ne prend pas un numéro de plus. */
  let dernier: { cle: string; n: number; parti: boolean } | null = null

  const papier = poserLaFeuille(un('#feuille'), {
    ecrit(quelle, texte) {
      ecrit[quelle] = texte
      noterLeBrouillon(ecrit)
      compter()
    },
    plume(quelle) {
      ligne = quelle
      passer(quelle ? 'plume' : 'ecrit')
      if (quelle) preparerLaPlume(quelle)
      else guider()
      papier.cadrer()
    },
    suivante: () => avancer(),
    noms: () => aller.reglages(reglages().d ? 's' : 'd'),
  })

  function passer(etat: Etat): void {
    ecran.dataset['etat'] = etat
    un('.pan--choix').inert = etat !== 'ecrit'
    un('.pan--plume').inert = etat !== 'plume'
    un('.pan--envoi').inert = etat !== 'plie'
    recus.hidden = etat === 'plie'
    defaire.hidden = etat !== 'plie'
  }

  // — écrire ———————————————————————————————————————————————————————————————

  function guider(): void {
    if (ecrit.t === 'poe') {
      guide.textContent = 'Un poème se choisit, il est déjà écrit.'
      return
    }
    const vide = ORDRE.every((quelle) => !PAPIERS[ecrit.t][quelle] || ecrit[quelle].trim() === '')
    guide.textContent = vide
      ? 'Touche le papier, et écris.'
      : (ceQuiManque(ecrit)?.dit ?? 'Il est prêt.')
  }

  function compter(): void {
    if (!ligne) return
    const signes = reste(ecrit, ligne)
    const trop = signes !== null && signes < 0
    resteDit.toggleAttribute('data-trop', trop)
    resteDit.textContent =
      signes === null || signes > PREVENIR ? '' : trop ? `${-signes} de trop` : `encore ${signes}`
  }

  /** La ligne d'après sur ce papier, ou `null` sur la dernière. */
  function apres(quelle: Ligne): Ligne | null {
    const lignes = ORDRE.filter((l) => PAPIERS[ecrit.t][l])
    return lignes[lignes.indexOf(quelle) + 1] ?? null
  }

  function preparerLaPlume(quelle: Ligne): void {
    nom.textContent = PAPIERS[ecrit.t][quelle]?.nom ?? ''
    suivante.toggleAttribute('data-fin', !apres(quelle))
    propositions.hidden = quelle !== 'quand'
    if (quelle === 'quand') proposer()
    compter()
  }

  function avancer(): void {
    const suite = ligne && apres(ligne)
    if (suite) papier.ecrireSur(suite)
    else (document.activeElement as HTMLElement | null)?.blur()
  }

  /** Trois soirs, écrits en entier d'un seul toucher. On corrige l'heure, on ne tape pas la date. */
  function proposer(): void {
    const maintenant = new Date()
    const soir = (dans: number): Date =>
      new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + dans, 20, 0)
    const samedi = (6 - maintenant.getDay() + 7) % 7
    const choix: [string, number][] = [
      ['ce soir', 0],
      ['demain', 1],
      samedi > 1 ? ['samedi', samedi] : ['samedi prochain', samedi + 7],
    ]
    propositions.replaceChildren(
      ...choix.map(([dit, dans]) => {
        const bouton = document.createElement('button')
        bouton.type = 'button'
        bouton.className = 'proposition'
        bouton.textContent = dit
        bouton.addEventListener('click', () => {
          const plume = document.activeElement
          if (!(plume instanceof HTMLTextAreaElement)) return
          plume.value = rendezVous(soir(dans), maintenant)
          plume.dispatchEvent(new Event('input'))
        })
        return bouton
      }),
    )
  }

  // La barre de la plume ne prend pas le focus : le clavier redescendrait à chaque toucher.
  un('.pan--plume').addEventListener('pointerdown', (e) => e.preventDefault())
  un('.pan--plume').addEventListener('mousedown', (e) => e.preventDefault())
  suivante.addEventListener('click', avancer)

  // — choisir le papier ————————————————————————————————————————————————————

  const papiers = [...ecran.querySelectorAll<HTMLButtonElement>('.papier')]

  async function choisir(type: Type): Promise<void> {
    ecrit.t = type
    for (const p of papiers) p.setAttribute('aria-pressed', String(p.dataset['type'] === type))
    deposer.hidden = type === 'poe'
    guider()
    await feuilleDuType(type).catch(() => {})
    // Un second toucher est passé devant pendant que la feuille de style arrivait.
    if (ecrit.t !== type || plie) return
    if (type === 'poe') void poserLesPoemes(papier.dessous, plierLePoeme)
    else papier.composer(ecrit, reglages())
    papier.cadrer()
  }

  for (const p of papiers) {
    p.addEventListener('click', () => {
      const type = p.dataset['type'] as Type
      if (type === ecrit.t) return
      void choisir(type)
      noterLeBrouillon(ecrit)
    })
  }

  // — plier ————————————————————————————————————————————————————————————————

  function replier(pli: Pli, quoi: Plie): void {
    plie = quoi
    relevee = false
    papier.plier(pli)
    passer('plie')
    un('[data-retour="defaire"] span').textContent = quoi.retour.dit
    copie.textContent = 'copier le lien'
    raconter()
    papier.cadrer()
  }

  function raconter(): void {
    if (!plie) return
    const n = `Nº ${String(plie.n).padStart(3, '0')}`
    mot.textContent = plie.parti
      ? `${n} est parti. Il est gardé dans les déposés.`
      : `${n} est plié. Touche-le pour le relire.`
    autre.hidden = !plie.parti
  }

  function revenir(): void {
    plie = null
    papier.reprendre()
    passer('ecrit')
    guider()
    papier.cadrer()
  }

  deposer.addEventListener('click', async () => {
    const manque = ceQuiManque(ecrit)
    if (manque) {
      papier.ecrireSur(manque.ligne)
      return
    }
    const garde = reglages()
    const qui = { ...garde, w: numeroDeReponse(garde.w) }
    // Une lettre sans prénom n'est à personne ; sans numéro, une invitation n'aurait nulle
    // part où recevoir sa réponse. Ça se dit au moment où ça compte.
    const absent = !qui.d ? 'd' : !qui.s ? 's' : ecrit.t === 'inv' && !qui.w ? 'w' : null
    if (absent) {
      aller.reglages(absent)
      return
    }
    const cle = JSON.stringify([ecrit, qui])
    const memes = dernier?.cle === cle ? dernier : null
    const n = memes?.n ?? prochainNumero()
    dernier = memes ?? { cle, n, parti: false }
    const pli = fabriquer(ecrit, n, qui)
    const c = await encoder(pli)
    replier(pli, {
      adresse: adresseDuPayload(c),
      n,
      depot: { n, t: pli.t, ti: pli.ti, c },
      retour: { dit: 'modifier', va: revenir },
      parti: dernier.parti,
    })
  })

  function plierLePoeme(quoi: { n: number; ti: string }, nomDuPoeme: string): void {
    const pli: Pli = { v: 1, t: 'poe', n: quoi.n, ti: quoi.ti, b: '', s: reglages().s, d: reglages().d }
    const mien: Plie = {
      adresse: adresseDuPoeme(nomDuPoeme),
      n: quoi.n,
      retour: {
        dit: 'les poèmes',
        va: () => {
          revenir()
          void choisir('poe')
        },
      },
      parti: false,
    }
    replier(pli, mien)
    // Le texte arrive derrière la feuille déjà pliée : on n'attend pas le réseau pour plier.
    void lirePoeme(nomDuPoeme).then((entier) => {
      if (!entier || plie !== mien) return
      const adresse = { ...entier, d: reglages().d }
      papier.montrer(adresse)
      papier.plier(adresse)
    })
  }

  // Toucher la feuille pliée la relève, toucher encore la rabat : on relit avant d'envoyer.
  un('.table').addEventListener('click', () => {
    if (!plie) return
    relevee = !relevee
    papier.retourner(!relevee)
  })

  // — envoyer ——————————————————————————————————————————————————————————————

  /**
   * Le dépôt se note **avant** que le lien parte, et pas plus tôt : un pli replié puis
   * corrigé n'a pas à prendre un numéro. Ce qui part dans une conversation, lui, ne se
   * rattrape pas — il a donc sa trace avant.
   */
  function noter(): void {
    if (!plie?.depot) return
    noterUnDepot(plie.depot)
    noterLeBrouillon(null)
    if (dernier) dernier.parti = true
  }

  async function copierLeLien(bouton: HTMLElement): Promise<void> {
    if (!plie) return
    const mien = plie
    noter()
    const dit = bouton.textContent
    if (!(await copier(mien.adresse))) {
      mot.textContent = 'Le presse-papier est fermé. Réessaie.'
      return
    }
    if (plie !== mien) return
    mien.parti = true
    raconter()
    papier.feter()
    bouton.textContent = 'copié'
    window.setTimeout(() => {
      bouton.textContent = dit
    }, 1600)
  }

  envoyer.addEventListener('click', async () => {
    if (!plie) return
    if (!PARTAGE) {
      await copierLeLien(un('[data-envoyer] span'))
      return
    }
    const mien = plie
    noter()
    if ((await partager(mien.adresse)) && plie === mien) {
      mien.parti = true
      raconter()
      papier.feter()
    }
  })
  copie.addEventListener('click', () => void copierLeLien(copie))
  if (!PARTAGE) {
    un('[data-envoyer] span').textContent = 'copier le lien'
    copie.hidden = true
  }

  autre.addEventListener('click', () => {
    ecrit = { t: ecrit.t, ...VIERGE }
    dernier = null
    revenir()
    void choisir(ecrit.t)
  })
  defaire.addEventListener('click', () => plie?.retour.va())

  return {
    /** De retour des réglages : les prénoms ont pu changer sur le papier. */
    relire() {
      if (!plie) void choisir(ecrit.t)
    },
    poser() {
      passer('ecrit')
      void choisir(ecrit.t)
    },
    /**
     * Un pli déjà déposé revient plié, et part à l'identique : le lien se refait depuis le
     * payload gardé, sans réencoder, sans dépôt et sans numéro de plus.
     */
    async renvoyer(quoi) {
      const pli = await decoder(quoi.c)
      await feuilleDuType(pli.t).catch(() => {})
      papier.montrer(pli)
      replier(pli, {
        adresse: adresseDuPayload(quoi.c),
        n: quoi.n,
        retour: {
          dit: 'déposés',
          va: () => {
            revenir()
            void choisir(ecrit.t)
            aller.deposes()
          },
        },
        parti: false,
      })
    },
  }
}
