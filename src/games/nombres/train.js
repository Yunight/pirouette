import { numberChoices, rand } from '../../lib/utils.js'

export default {
  id: 'train',
  world: 'nombres',
  title: 'Le train des nombres',
  icon: '🚂',
  tile: 'tile-sky',
  levels: 10,
  skill: 'Connaître la suite des nombres et lire les nombres écrits en chiffres.',
  levelInfo: [
    'Jusqu’à 10',
    'Jusqu’à 20',
    'Jusqu’à 30',
    'Jusqu’à 50',
    'À rebours, de 30 vers 1',
    'Jusqu’à 70',
    'Jusqu’à 100',
    'De 2 en 2 : 2, 4, 6…',
    'De 5 en 5, ou de 10 en 10',
    'À rebours, jusqu’à 100',
  ],
  intro: 'Un wagon a perdu son numéro. Aide-moi à le retrouver !',

  makeQuestion(level, ctx) {
    const max = [10, 20, 30, 50, 30, 70, 100, 30, 100, 100][level - 1]
    const len = level === 1 ? 4 : 5
    const backwards = level === 5 || level === 10
    const step = level === 8 ? 2 : level === 9 ? (Math.random() < 0.5 ? 5 : 10) : 1
    let start
    let guard = 0
    // On compte de 2 en 2 à partir de 2, de 5 en 5 à partir de 5… comme on le dit à voix haute.
    do start = step * rand(1, Math.floor((max - (len - 1) * step) / step))
    while (ctx.recent.includes(start) && guard++ < 10)
    const seq = Array.from({ length: len }, (_, i) => start + i * step)
    // Niveaux 5 et 10 : le train recule, on compte à rebours.
    if (backwards) seq.reverse()
    const miss = level === 1 ? rand(1, len - 2) : rand(0, len - 1)
    const answer = seq[miss]
    const train = (filled) =>
      `<div class="train"><span class="loco" aria-hidden="true">🚂</span>${seq
        .map((v, i) =>
          i !== miss
            ? `<span class="wagon pal-${i % 6}">${v}</span>`
            : filled
              ? `<span class="wagon wagon-found pop-in">${v}</span>`
              : `<span class="wagon wagon-missing">?<i class="hint-ring"></i></span>`,
        )
        .join('')}</div>`
    return {
      key: start,
      kind: 'number',
      prompt: backwards ? 'Le train recule ! Quel nombre manque ?' : step > 1 ? `On compte de ${step} en ${step} ! Quel nombre manque ?` : 'Quel nombre manque dans le train ?',
      speech: `${backwards ? 'Attention, on compte à rebours ! ' : step > 1 ? `Attention, on compte de ${step} en ${step} ! ` : ''}Quel nombre manque dans le train ? | ${seq.map((v, i) => (i === miss ? '|' : v)).join(', ')}.`,
      visual: train(false),
      afterHtml: train(true),
      choices: (step >= 5 ? numberChoices(answer, 4, 1, max, 3, step) : numberChoices(answer, level >= 4 ? 4 : 3, 1, max, 3)).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `${seq.join(', ')} !`,
    }
  },
}
