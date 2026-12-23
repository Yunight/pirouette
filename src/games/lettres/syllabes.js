import { SYLLABLE_WORDS } from '../../data/words.js'
import { pick, pickAvoiding, range, sample, shuffle } from '../../lib/utils.js'

export default {
  id: 'syllabes',
  world: 'lettres',
  title: 'Tape les syllabes',
  icon: '👏',
  tile: 'tile-sun',
  levels: 10,
  skill: 'Découper un mot en syllabes orales en frappant dans les mains (conscience phonologique).',
  levelInfo: [
    'Mots de 1 ou 2 syllabes',
    "Jusqu'à 3 syllabes",
    "Jusqu'à 4 syllabes",
    'Mots longs (3 ou 4 syllabes)',
    'Sans l’aide « Frappe avec moi »',
    'On écoute seulement : pas d’image',
    'Quel mot est le plus long ? (3 images)',
    'Trouve le mot qui a 2, 3 ou 4 syllabes',
    'Trouve le mot qui a … syllabes, sans entendre les noms',
    'Deux mots : combien de syllabes en tout ?',
  ],
  intro: 'On tape dans les mains pour chaque morceau du mot !',

  makeQuestion(level, ctx) {
    if (level === 10) return twoWords(ctx)
    if (level >= 7) return findWord(level, ctx)
    const max = level === 1 ? 2 : level === 2 ? 3 : 4
    const min = level === 4 ? 3 : 1
    const pool = SYLLABLE_WORDS.filter((x) => x.s.length <= max && x.s.length >= min)
    const item = pickAvoiding(pool, ctx.recent, (x) => x.w)
    const counts = level <= 2 ? [1, 2, 3] : level === 3 ? [1, 2, 3, 4] : [1, 2, 3, 4, 5]
    const helper = level < 5
    const earOnly = level === 6
    const n = item.s.length
    return {
      key: item.w,
      kind: 'clap',
      prompt: 'Écoute le mot. Touche le nombre de syllabes.',
      speech: `Écoute : | ${item.w}. | Tape une fois pour chaque morceau du mot, puis touche le nombre.`,
      reveal: `${item.w} · Touche le nombre de syllabes.`,
      again: `${item.w}.`,
      visual: `<div class="picture">
          ${earOnly ? '' : `<span class="emoji-xl">${item.e}</span>`}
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
          if (running || api.locked()) return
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

const syl = (item) => `<div class="syllables pop-in">${item.s.map((x, i) => `<span class="syl pal-${i % 6}">${x}</span>`).join('')}</div>`
const sylCount = (n) => (n === 1 ? 'une syllabe' : `${n} syllabes`)

// Niveaux 7 à 9 : on choisit une image selon son nombre de syllabes.
function findWord(level, ctx) {
  const longest = level === 7
  const byCount = (n) => SYLLABLE_WORDS.filter((x) => x.s.length === n)
  let item
  let others
  let target = 0
  if (longest) {
    // Trois mots de longueurs différentes : le plus long gagne.
    const counts = sample([1, 2, 3, 4], 3).sort((a, b) => b - a)
    item = pickAvoiding(byCount(counts[0]), ctx.recent, (x) => x.w)
    others = counts.slice(1).map((c) => pick(byCount(c)))
  } else {
    target = pick([2, 3, 4])
    item = pickAvoiding(byCount(target), ctx.recent, (x) => x.w)
    others = sample(SYLLABLE_WORDS.filter((x) => x.s.length !== target), 3)
  }
  const all = shuffle([item, ...others])
  const names = all.map((x) => x.w)
  const spokenNames = level === 9 ? '' : ` | ${names.slice(0, -1).join(', ')}, ou ${names.at(-1)} ?`
  const question = longest ? 'Quel mot a le plus de syllabes ?' : `Quel mot a ${sylCount(target)} ?`
  return {
    key: item.w,
    kind: 'emoji',
    prompt: longest ? 'Quel mot est le plus long ? Tape les syllabes !' : `Quel mot a ${target} syllabes ?`,
    speech: `${question}${spokenNames}`,
    again: level === 9 ? question : `${names.join(', ')}.`,
    choices: all.map((x) => ({ value: x.w, label: x.e, aria: x.w })),
    answer: item.w,
    afterHtml: `<div class="picture"><span class="emoji-xl">${item.e}</span>${syl(item)}</div>`,
    success: `${item.say.join(', ')} ! ${capitalizeFirst(sylCount(item.s.length))} !`,
  }
}

// Niveau 10 : deux mots, on compte toutes les syllabes.
function twoWords(ctx) {
  const a = pickAvoiding(SYLLABLE_WORDS, ctx.recent, (x) => x.w)
  const b = pick(SYLLABLE_WORDS.filter((x) => x.w !== a.w && x.s.length <= 3))
  const total = a.s.length + b.s.length
  const counts = range(Math.max(2, total - 2), total + 2)
  return {
    key: a.w,
    kind: 'clap',
    prompt: 'Combien de syllabes en tout ?',
    speech: `Combien de syllabes en tout ? | ${a.w}, | et ${b.w}.`,
    again: `${a.w}, et ${b.w}.`,
    visual: `<div class="picture"><span class="emoji-xl">${a.e}</span><span class="emoji-xl">➕</span><span class="emoji-xl">${b.e}</span></div>`,
    afterHtml: `<div class="picture">${syl(a)}${syl(b)}</div>`,
    choices: counts.map((c) => ({ value: c, label: `<span class="num">${c}</span>`, aria: `${c} syllabes` })),
    answer: total,
    success: `${a.say.join(', ')}, et ${b.say.join(', ')} ! ${total} syllabes en tout !`,
  }
}

const capitalizeFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1)
