import { ALPHABET, LETTER_NAMES } from '../../data/letters.js'
import { pick, rand, sample, shuffle } from '../../lib/utils.js'

export default {
  id: 'lettre-cachee',
  world: 'lettres',
  title: 'La lettre cachée',
  icon: '🧩',
  tile: 'tile-mint',
  levels: 10,
  skill: "Connaître l'ordre des lettres de l'alphabet (la comptine de l'alphabet), dans les deux sens.",
  levelInfo: [
    'De A à J',
    'De A à T',
    'Tout l’alphabet, parfois en minuscules',
    'Tout l’alphabet en minuscules, 6 lettres',
    'L’alphabet à l’envers (Z, Y, X…)',
    'À l’envers, en minuscules',
    'Des suites plus longues, 6 lettres à choisir',
    'Quelle lettre vient juste après ?',
    'Quelle lettre vient juste avant ?',
    'Une lettre sur deux : A, C, E…',
  ],
  intro: "Une lettre s'est cachée dans l'alphabet. Trouve-la !",

  makeQuestion(level) {
    const backwards = level === 5 || level === 6
    const step = level === 10 ? 2 : 1
    const span = level === 1 ? 10 : level === 2 ? 20 : 26
    const len = level === 1 ? 4 : level === 8 || level === 9 ? 2 : level === 4 || level === 10 ? 6 : level === 7 ? 7 : 5
    const start = rand(0, span - 1 - (len - 1) * step)
    const seq = Array.from({ length: len }, (_, i) => ALPHABET[start + i * step])
    if (backwards) seq.reverse()
    const miss = level === 1 ? rand(1, len - 2) : level === 8 ? 1 : level === 9 ? 0 : rand(0, len - 1)
    const target = seq[miss]
    const lower = level === 4 || level === 6 || (level === 3 && Math.random() < 0.5) || (level >= 7 && Math.random() < 0.5)
    const n = level === 1 ? 3 : level <= 3 ? 4 : level >= 7 ? 6 : 5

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
    const known = LETTER_NAMES[seq[miss === 0 ? 1 : 0]]
    const prompt =
      level === 8 ? 'Quelle lettre vient juste après ?'
      : level === 9 ? 'Quelle lettre vient juste avant ?'
      : level === 10 ? 'Une lettre sur deux ! Quelle lettre se cache ?'
      : backwards ? 'L’alphabet à l’envers ! Quelle lettre se cache ?'
      : 'Quelle lettre se cache dans la suite ?'
    const speech =
      level === 8 ? `Quelle lettre vient juste après la lettre | ${known} ?`
      : level === 9 ? `Quelle lettre vient juste avant la lettre | ${known} ?`
      : `${backwards ? "Attention, l'alphabet est à l'envers ! " : level === 10 ? 'Attention, on saute une lettre à chaque fois ! ' : ''}Quelle lettre se cache ? | ${names.map((x, i) => (i === miss ? '|' : x)).join(', ')}.`
    return {
      key: target,
      kind: 'letter',
      prompt,
      speech,
      visual: strip(false),
      afterHtml: strip(true),
      choices: shuffle([target, ...others]).map((l) => ({ value: l, label: show(l), aria: `lettre ${l}` })),
      answer: target,
      success: `${names.join(', ')} !`,
    }
  },
}
