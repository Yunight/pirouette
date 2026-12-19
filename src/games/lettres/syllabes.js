import { SYLLABLE_WORDS } from '../../data/words.js'
import { pickAvoiding } from '../../lib/utils.js'

export default {
  id: 'syllabes',
  world: 'lettres',
  title: 'Tape les syllabes',
  icon: '👏',
  tile: 'tile-sun',
  levels: 5,
  skill: 'Découper un mot en syllabes orales en frappant dans les mains (conscience phonologique).',
  levelInfo: [
    'Mots de 1 ou 2 syllabes',
    "Jusqu'à 3 syllabes",
    "Jusqu'à 4 syllabes",
    'Mots longs (3 ou 4 syllabes)',
    'Sans l’aide « Frappe avec moi »',
  ],
  intro: 'On tape dans les mains pour chaque morceau du mot !',

  makeQuestion(level, ctx) {
    const max = level === 1 ? 2 : level === 2 ? 3 : 4
    const min = level === 4 ? 3 : 1
    const pool = SYLLABLE_WORDS.filter((x) => x.s.length <= max && x.s.length >= min)
    const item = pickAvoiding(pool, ctx.recent, (x) => x.w)
    const counts = level <= 2 ? [1, 2, 3] : level === 3 ? [1, 2, 3, 4] : [1, 2, 3, 4, 5]
    const helper = level < 5
    const n = item.s.length
    return {
      key: item.w,
      kind: 'clap',
      prompt: 'Combien de syllabes ? Tape dans tes mains',
      speech: `Combien de syllabes dans le mot | ${item.w} ? Tape dans tes mains !`,
      again: `${item.w}.`,
      visual: `<div class="picture">
          <span class="emoji-xl">${item.e}</span>
          <div class="claps" data-claps></div>
          ${helper ? '<button type="button" class="btn btn-secondary btn-lg rounded-full shadow-pop" data-chant>👏 Frappe avec moi</button>' : ''}
        </div>`,
      afterHtml: `<div class="picture"><span class="emoji-xl">${item.e}</span><div class="syllables pop-in">${item.s
        .map((s, i) => `<span class="syl pal-${i % 6}">${s}</span>`)
        .join('')}</div></div>`,
      choices: counts.map((c) => ({
        value: c,
        label: `<span class="num">${c}</span><span class="hands">${'👏'.repeat(c)}</span>`,
        aria: `${c} syllabe${c > 1 ? 's' : ''}`,
      })),
      answer: n,
      success: `${item.say.join(', ')} ! ${n === 1 ? 'Une seule syllabe' : `${n} syllabes`} !`,

      onMount(zones, api) {
        const btn = zones.visual.querySelector('[data-chant]')
        const claps = zones.visual.querySelector('[data-claps]')
        let running = false
        btn?.addEventListener('click', async () => {
          if (running) return
          running = true
          claps.innerHTML = ''
          // Le mot part d'un seul souffle, syllabe par syllabe : on tape à chaque syllabe dite.
          await api.sayList(item.say, {
            rate: 0.75,
            onPart: () => {
              if (!api.alive()) return
              api.sfx.clap()
              claps.insertAdjacentHTML('beforeend', '<span class="clap">👏</span>')
            },
          })
          running = false
        })
      },
    }
  },
}
