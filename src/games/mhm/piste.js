import { capitalize, numberChoices, pick, rand } from '../../lib/utils.js'
import { die } from './kit.js'

// La piste : un jeu de l'oie. Le pion avance (ou recule) du nombre du dé : sur quelle case arrive-t-il ?
// Puis on cherche d'où il est parti, ou de combien il a avancé. C'est se déplacer sur la bande numérique.

// [image, nom, il ou elle, accord (« parti » ou « partie »)]
const PAWNS = [
  ['🐰', 'le lapin', 'il', ''],
  ['🐢', 'la tortue', 'elle', 'e'],
  ['🦊', 'le renard', 'il', ''],
  ['🐸', 'la grenouille', 'elle', 'e'],
]

/**
 * La piste de 1 à len, par lignes de 10 (en serpentin pour qu'on suive le chemin).
 * pawn : la case du pion (0 = la case départ) ; marks : d'autres cases à montrer ; numbered : les numéros.
 */
export function track(len, { pawn = null, pawnE = '🐰', from = null, to = null, numbered = true, landmarks = [] } = {}) {
  const rows = []
  const cell = (v) => {
    const on = v === pawn
    const cls = [v === from ? 'is-from' : '', v === to ? 'is-to' : '', from !== null && to !== null && v > Math.min(from, to) && v < Math.max(from, to) ? 'is-hop' : ''].join(' ')
    const label = numbered || landmarks.includes(v) ? v : ''
    return `<span class="tr-cell ${cls}" data-v="${v}">${on ? `<span class="tr-pawn" aria-hidden="true">${pawnE}</span>` : ''}<small>${label}</small></span>`
  }
  // La case départ ouvre la première ligne ; les autres lignes gardent sa place vide, pour rester alignées.
  const start = `<span class="tr-cell tr-start">${pawn === 0 ? `<span class="tr-pawn" aria-hidden="true">${pawnE}</span>` : ''}<small>départ</small></span>`
  const spacer = '<span class="tr-spacer" aria-hidden="true"></span>'
  for (let r = 0; r * 10 < len; r++) {
    const vs = []
    for (let v = r * 10 + 1; v <= Math.min(len, r * 10 + 10); v++) vs.push(v)
    rows.push(`<div class="tr-row ${r % 2 ? 'is-back' : ''}">${r ? spacer : start}${(r % 2 ? vs.reverse() : vs).map(cell).join('')}</div>`)
  }
  return `<div class="tr" role="img" aria-label="La piste"><div class="tr-rows">${rows.join('')}</div></div>`
}

/** « une case », « 3 cases » (la voix lit « 1 » comme « un »). */
const cases = (k) => (k === 1 ? 'une case' : `${k} cases`)
/** « avancer d'une case », « de 3 cases ». */
const ofCases = (k) => (k === 1 ? "d'une case" : `de ${k} cases`)
const numbers = (answer, count, min, max) => numberChoices(answer, count, min, max, 2).map((v) => ({ value: v, label: String(v) }))
const zone = (html, dice = []) => `<div class="mhm-zone tr-zone">${dice.length ? `<div class="tr-dice">${dice.map((d) => die(d)).join('')}</div>` : ''}${html}</div>`

const LEVELS = [
  { len: 10, dice: 3, fromStart: true },
  { len: 10, dice: 3 },
  { len: 12, dice: 6 },
  { len: 12, dice: 3, back: true },
  { len: 12, dice: 4, findStart: true },
  { len: 15, dice: 6, findMove: true },
  { len: 20, dice: 6, twice: true },
  { len: 20, dice: 6, unnumbered: true },
  { len: 30, dice: 6, unnumbered: true, back: 0.4 },
  { len: 20, race: true },
]

export default {
  id: 'piste',
  world: 'mhm',
  title: 'La piste',
  icon: '🎲',
  tile: 'tile-lime',
  levels: 10,
  skill: 'Se déplacer sur une piste numérotée : trouver la case d’arrivée, de départ, ou de combien on a avancé ; reculer ; repérer une case sans son numéro.',
  levelInfo: [
    'Depuis le départ : le dé fait 1, 2 ou 3',
    'Le pion est déjà sur la piste',
    'Le dé va jusqu’à 6',
    'Le pion recule',
    'D’où est-il parti ?',
    'De combien de cases a-t-il avancé ?',
    'Deux lancers de dé',
    'Les cases n’ont plus de numéros (sauf 5, 10, 15)',
    'Une piste jusqu’à 30, sans numéros, on avance ou on recule',
    'La course : combien de cases d’avance ?',
  ],
  intro: 'Voici la piste ! On lance le dé, et on avance.',

  makeQuestion(level, ctx) {
    const cfg = LEVELS[level - 1]
    const [pe, pn, il, e] = pick(PAWNS)
    const Pn = capitalize(pn)
    const landmarks = cfg.unnumbered ? [5, 10, 15, 20, 25, 30] : []

    if (cfg.race) {
      // Deux pions sur la piste : combien de cases d'avance a le premier ?
      let a
      let b
      let guard = 0
      do {
        a = rand(1, 14)
        b = rand(a + 1, Math.min(20, a + 6))
      } while (guard++ < 30 && ctx.recent.includes(`${a}-${b}`))
      const [qe, qn] = pick(PAWNS.filter(([x]) => x !== pe))
      const html = track(20, { pawn: b, pawnE: qe, from: a, to: b })
        .replace(`data-v="${a}">`, `data-v="${a}"><span class="tr-pawn" aria-hidden="true">${pe}</span>`)
      return {
        key: `${a}-${b}`,
        kind: 'number',
        prompt: `Combien de cases d'avance a ${qn} sur ${pn} ?`,
        speech: `${Pn} est sur la case ${a}, et ${qn} sur la case ${b}. | Combien de cases d'avance a ${qn} ?`,
        again: "Combien de cases d'avance ?",
        visual: zone(html),
        choices: numbers(b - a, 4, 1, 9),
        answer: b - a,
        success: `De ${a} à ${b}, il y a ${cases(b - a)} : ${qn} a ${cases(b - a)} d'avance !`,
      }
    }

    let start
    let d
    let d2 = 0
    let guard = 0
    do {
      d = rand(1, cfg.dice)
      d2 = cfg.twice ? rand(1, 6) : 0
      const back = cfg.back === true || (typeof cfg.back === 'number' && Math.random() < cfg.back)
      if (back) {
        start = rand(d + 1, cfg.len)
        d = -d
      } else {
        start = cfg.fromStart ? 0 : rand(1, cfg.len - d - d2)
      }
    } while (guard++ < 30 && ctx.recent.includes(`${start}:${d}:${d2}`))
    const end = start + d + d2
    const back = d < 0
    const move = Math.abs(d)
    const opts = { pawnE: pe, numbered: !cfg.unnumbered, landmarks }
    const key = `${start}:${d}:${d2}`
    const where = start === 0 ? 'sur la case départ' : `sur la case ${start}`

    if (cfg.findStart) {
      return {
        key,
        kind: 'number',
        prompt: `${Pn} a avancé de ${move}, jusqu'à la case ${end}. <b>D'où est-${il} parti${e} ?</b>`,
        speech: `${Pn} a avancé ${ofCases(move)}, | et ${il} arrive sur la case ${end}. | Sur quelle case était-${il} avant ?`,
        again: `${capitalize(il)} a avancé de ${move}, et ${il} est sur la case ${end}.`,
        visual: zone(track(cfg.len, { ...opts, pawn: end }), [move]),
        afterHtml: zone(track(cfg.len, { ...opts, pawn: end, from: start, to: end }), [move]),
        choices: numbers(start, 4, 1, cfg.len),
        answer: start,
        success: `${capitalize(il)} était sur la case ${start} : ${start}, et encore ${move}, ça fait ${end} !`,
      }
    }

    if (cfg.findMove) {
      return {
        key,
        kind: 'number',
        prompt: `${Pn} est passé${e} de la case ${start} à la case ${end}. <b>De combien a-t-${il} avancé ?</b>`,
        speech: `${Pn} était ${where}. | Maintenant, ${il} est sur la case ${end}. | De combien de cases a-t-${il} avancé ?`,
        again: `De la case ${start} à la case ${end}.`,
        visual: zone(track(cfg.len, { ...opts, pawn: end, from: start, to: end })),
        choices: numbers(move, 4, 1, 6),
        answer: move,
        success: `De ${start} à ${end}, ${il} a avancé ${ofCases(move)} !`,
      }
    }

    return {
      key,
      kind: 'number',
      prompt: cfg.twice
        ? `Le dé fait <b>${move}</b>, puis <b>${d2}</b>. Où arrive ${pn} ?`
        : back
          ? `${Pn} <b>recule</b> de ${move}. Sur quelle case arrive-t-${il} ?`
          : `Le dé fait <b>${move}</b>. Sur quelle case arrive ${pn} ?`,
      speech: cfg.twice
        ? `${Pn} est ${where}. | Le dé fait ${move}, puis ${d2}. | Sur quelle case arrive-t-${il} ?`
        : back
          ? `${Pn} est ${where}. | ${capitalize(il)} recule ${ofCases(move)}. | Sur quelle case arrive-t-${il} ?`
          : `${Pn} est ${where}. | Le dé fait ${move}. | Sur quelle case arrive-t-${il} ?`,
      again: back ? `${capitalize(il)} recule de ${move}.` : `${capitalize(il)} avance de ${move + d2}.`,
      visual: zone(track(cfg.len, { ...opts, pawn: start }), cfg.twice ? [move, d2] : [move]),
      afterHtml: zone(track(cfg.len, { ...opts, pawn: end, from: start || null, to: end })),
      choices: numbers(end, level === 1 ? 3 : 4, 1, cfg.len),
      answer: end,
      success: back
        ? `${start}, et on recule de ${move} : ${pn} arrive sur la case ${end} !`
        : cfg.twice
          ? `${start}, et encore ${move} et ${d2}, ça fait ${end} : ${pn} arrive sur la case ${end} !`
          : start
            ? `${start}, et encore ${move}, ça fait ${end} !`
            : `${capitalize(il)} avance ${ofCases(move)} : ${il} arrive sur la case ${end} !`,
    }
  },
}
