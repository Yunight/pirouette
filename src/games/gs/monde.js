import { game, quiz, sequence, picture } from './kit.js'
import { pick, rand, sample } from '../../lib/utils.js'

const lessons = [
  [
    'habitats',
    'Qui habite où ?',
    '🐧',
    'Où vit cet animal ?',
    ['🌊 mer', '🌳 forêt', '🏜️ désert', '🧊 banquise', '🐄 ferme'],
    [
      '🐬 dauphin 0',
      '🐋 baleine 0',
      '🦌 cerf 1',
      '🐿️ écureuil 1',
      '🐪 dromadaire 2',
      '🦂 scorpion_du_désert 2',
      '🐻‍❄️ ours_polaire 3',
      '🐧 manchot_empereur 3',
      '🐖 cochon_domestique 4',
      '🐔 poule_domestique 4',
    ],
  ],
  [
    'saisons',
    'Les saisons',
    '🍂',
    'Quelle saison évoque cette scène en France métropolitaine ?',
    ['🌸 printemps', '☀️ été', '🍂 automne', '⛄ hiver'],
    [
      '🌷 les_tulipes_fleurissent_après_le_froid 0',
      '🐣 les_arbres_retrouvent_leurs_feuilles 0',
      '🏖️ les_grandes_vacances_en_juillet 1',
      '🌞 les_journées_les_plus_longues 1',
      '🍁 les_feuilles_des_chênes_tombent 2',
      '🎃 les_vacances_de_la_Toussaint 2',
      '🎄 Noël 3',
      '❄️ la_saison_la_plus_froide 3',
    ],
  ],
  [
    'corps',
    'Mon corps',
    '🧍',
    'Quelle partie du corps utilises-tu pour…',
    ['👁️ œil', '👂 oreille', '👃 nez', '🖐️ main', '🦶 pied', '👄 bouche'],
    [
      '🌈 voir_un_arc-en-ciel 0',
      '🎵 entendre_la_musique 1',
      '🌷 sentir_une_fleur 2',
      '✍️ tenir_un_crayon 3',
      '⚽ taper_dans_un_ballon_avec_la_chaussure 4',
      '🎤 articuler_les_mots 5',
      '📖 regarder_les_images 0',
      '🔔 entendre_la_cloche 1',
    ],
  ],
  [
    'emotions',
    'Les émotions',
    '😊',
    'Quel visage peut montrer ce sentiment ?',
    ['😊 joie', '😢 tristesse', '😠 colère', '😨 peur', '😮 surprise'],
    [
      '🎁 je_suis_très_content 0',
      '🎈 je_suis_triste_car_mon_ballon_est_perdu 1',
      '😤 je_suis_fâché 2',
      '🌩️ le_tonnerre_me_fait_peur 3',
      '🎉 je_ne_m’attendais_pas_à_cette_fête 4',
      '🏆 je_saute_de_joie 0',
      '🧸 mon_doudou_me_manque_et_je_pleure 1',
      '🌙 je_suis_effrayé_par_une_ombre 3',
    ],
  ],
  [
    'sens',
    'Les cinq sens',
    '👃',
    'Quel sens te renseigne ?',
    ['👁️ vue', '👂 ouïe', '👃 odorat', '🖐️ toucher', '👅 goût'],
    [
      '🎨 je_vois_les_couleurs 0',
      '🎹 j’entends_le_piano 1',
      '🌹 je_sens_un_parfum 2',
      '🧸 je_sens_que_le_tissu_est_doux 3',
      '🍋 je_goûte_le_citron 4',
      '🍯 je_reconnais_le_goût_sucré 4',
      '🔔 j’entends_la_cloche 1',
      '🧊 je_sens_le_froid_sur_mes_doigts 3',
    ],
  ],
]
const names = (s) => s.split(' ')[1].replaceAll('_', ' ')
const games = lessons.map(([id, title, icon, prompt, answers, items], k) =>
  game(
    'monde',
    id,
    title,
    icon,
    ['sky', 'mint', 'violet', 'pink', 'sun'][k],
    prompt,
    ['Deux réponses illustrées', 'Trois réponses', 'Quatre réponses', 'Nouveaux exemples', 'Toutes les possibilités'],
    (l) => {
      const item = pick(items.slice(0, 3 + l))
      const [image, , index] = item.split(' ')
      const q = quiz(
        item,
        prompt + ' ' + names(item) + '.',
        picture(image),
        answers[index],
        answers,
        Math.min(answers.length, 2 + Math.floor(l / 2)),
        (a) => a.split(' ')[0] + '<small>' + names(a) + '</small>',
      )
      q.speech += ' | ' + q.choices.map((c) => names(c.value)).join(' | ')
      q.success = names(q.answer)
      return q
    },
  ),
)

const timelines = [
  ['graine', 'La petite graine', '🌱', ['🌰 graine', '🌱 pousse', '🌿 plante', '🌼 fleur', '🍎 fruit']],
  ['cycle', 'Les transformations', '🦋', ['🥚 œuf', '🐛 chenille', '🟤 chrysalide', '🦋 papillon']],
  [
    'journee',
    'Ma journée',
    '🌅',
    ['🌅 réveil', '🥣 petit-déjeuner', '🎒 arrivée_à_l’école', '🍽️ déjeuner', '🛝 jeux_après_la_classe', '🌙 coucher'],
  ],
  [
    'semaine',
    'Ma semaine',
    '📅',
    ['L lundi', 'M mardi', 'Me mercredi', 'J jeudi', 'V vendredi', 'S samedi', 'D dimanche'],
  ],
]
for (const [id, title, icon, original] of timelines) {
  games.push(
    game(
      'monde',
      id,
      title,
      icon,
      'teal',
      'Ordonner des étapes puis trouver ce qui précède ou suit.',
      ['Deux étapes', 'Trois étapes', 'Quatre étapes', 'Juste après', 'Juste avant'],
      (l) => {
        const list =
          id === 'cycle' && pick([true, false]) ? ['🥚 œuf', '🐣 éclosion', '🐥 poussin', '🐔 poule'] : original
        const start = rand(0, list.length - 2)
        const n = Math.min(list.length, 2 + Math.floor((l - 1) / 2))
        const show = (s) => (id === 'semaine' ? names(s) : s.split(' ')[0])
        if (l <= 6) {
          const part = sample(list, n).sort((a, b) => list.indexOf(a) - list.indexOf(b))
          const order = part.map(show)
          const q = sequence(
            part.join(''),
            'Remets les étapes dans l’ordre.',
            icon,
            order,
            [],
            l % 2 && n > 2 ? 1 : 0,
            (x) => names(part[order.indexOf(x)]),
          )
          q.speech += ' | ' + part.map(names).join(' | ')
          return q
        }
        const before = l >= 9
        const from = list[start + Number(before)]
        const q = quiz(
          start,
          'Que vient-il juste ' + (before ? 'avant' : 'après') + ' ? ' + names(from),
          picture(show(from)),
          list[start + Number(!before)],
          list.filter((s) => s !== from),
          l % 2 ? 2 : 3,
          show,
        )
        q.speech += ' | ' + q.choices.map((c) => names(c.value)).join(' | ')
        return q
      },
    ),
  )
}
export default games
