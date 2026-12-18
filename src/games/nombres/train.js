import { numberChoices, rand, range } from '../../lib/utils.js'

export default {
  id: 'train',
  world: 'nombres',
  title: 'Le train des nombres',
  icon: '🚂',
  tile: 'tile-sky',
  levels: 3,
  skill: 'Connaître la suite des nombres et lire les nombres écrits en chiffres.',
  levelInfo: ['Jusqu’à 10', 'Jusqu’à 20', 'Jusqu’à 30'],
  intro: 'Un wagon a perdu son numéro. Aide-moi à le retrouver !',

  makeQuestion(level, ctx) {
    const max = level === 1 ? 10 : level === 2 ? 20 : 30
    const len = level === 1 ? 4 : 5
    let start
    let guard = 0
    do start = rand(1, max - len + 1)
    while (ctx.recent.includes(start) && guard++ < 10)
    const seq = range(start, start + len - 1)
    const miss = level === 1 ? rand(1, len - 2) : rand(0, len - 1)
    const answer = seq[miss]
    const train = (filled) =>
      `<div class="train"><span class="loco" aria-hidden="true">🚂</span>${seq
        .map((v, i) =>
          i !== miss
            ? `<span class="wagon pal-${i % 6}">${v}</span>`
            : filled
              ? `<span class="wagon wagon-found pop-in">${v}</span>`
              : `<span class="wagon wagon-missing">?</span>`,
        )
        .join('')}</div>`
    return {
      key: start,
      kind: 'number',
      prompt: 'Quel nombre manque dans le train ?',
      speech: `Quel nombre manque dans le train ? ${seq.map((v, i) => (i === miss ? 'hum hum' : v)).join(', ')}.`,
      visual: train(false),
      afterHtml: train(true),
      choices: numberChoices(answer, 3, 1, max, 3).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `${seq.join(', ')} !`,
    }
  },
}
