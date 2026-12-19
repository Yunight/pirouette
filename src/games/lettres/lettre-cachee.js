import { ALPHABET, LETTER_NAMES } from '../../data/letters.js'
import { pick, rand, sample, shuffle } from '../../lib/utils.js'

export default {
  id: 'lettre-cachee',
  world: 'lettres',
  title: 'La lettre cachée',
  icon: '🧩',
  tile: 'tile-mint',
  levels: 5,
  skill: "Connaître l'ordre des lettres de l'alphabet (la comptine de l'alphabet).",
  levelInfo: ['De A à J', 'De A à T', 'Tout l’alphabet, parfois en minuscules', 'Tout l’alphabet en minuscules, 6 lettres', 'L’alphabet à l’envers (Z, Y, X…)'],
  intro: "Une lettre s'est cachée dans l'alphabet. Trouve-la !",

  makeQuestion(level) {
    const backwards = level === 5
    const span = level === 1 ? 10 : level === 2 ? 20 : 26
    const len = level === 1 ? 4 : level === 4 ? 6 : 5
    const start = rand(0, span - len)
    const seq = ALPHABET.slice(start, start + len)
    if (backwards) seq.reverse()
    const miss = level === 1 ? rand(1, len - 2) : rand(0, len - 1)
    const target = seq[miss]
    const lower = level === 4 || (level === 3 && Math.random() < 0.5)
    const n = level === 1 ? 3 : level <= 3 ? 4 : 5

    // Distracteurs : des lettres proches dans l'alphabet, mais absentes de la suite.
    const idx = ALPHABET.indexOf(target)
    const outside = ALPHABET.filter((l) => !seq.includes(l))
    const others = sample(outside.filter((l) => Math.abs(ALPHABET.indexOf(l) - idx) <= 4), n - 1)
    while (others.length < n - 1) {
      const l = pick(outside)
      if (!others.includes(l)) others.push(l)
    }

    const show = (l) => (lower ? l.toLowerCase() : l)
    const strip = (filled) =>
      `<div class="strip">${seq
        .map((l, i) =>
          i !== miss
            ? `<span class="slot">${show(l)}</span>`
            : filled
              ? `<span class="slot slot-found pop-in">${show(l)}</span>`
              : `<span class="slot slot-missing">?</span>`,
        )
        .join('')}</div>`
    const names = seq.map((l) => LETTER_NAMES[l])
    return {
      key: target,
      kind: 'letter',
      prompt: backwards ? 'L’alphabet à l’envers ! Quelle lettre se cache ?' : 'Quelle lettre se cache dans la suite ?',
      speech: `${backwards ? "Attention, l'alphabet est à l'envers ! " : ''}Quelle lettre se cache ? ${names.map((x, i) => (i === miss ? 'hum hum' : x)).join(', ')}.`,
      visual: strip(false),
      afterHtml: strip(true),
      choices: shuffle([target, ...others]).map((l) => ({ value: l, label: show(l), aria: `lettre ${l}` })),
      answer: target,
      success: `${names.join(', ')} !`,
    }
  },
}
