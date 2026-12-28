import { game, opened, quiz, sequence, picture } from './kit.js'
import { pick, rand, sample } from '../../lib/utils.js'

const lessons = [
  [
    'habitats',
    'Qui habite où ?',
    '🐧',
    'Où vit cet animal ?',
    ['🌊 mer', '🌳 forêt', '🏜️ désert', '🧊‍🌊 banquise', '🐄‍🏡 ferme'],
    [
      '🐬 dauphin 0',
      '🐋 baleine 0',
      '🦌 cerf 1',
      '🐿️ écureuil 1',
      '🐪 dromadaire 2',
      '🦂 scorpion 2',
      '🐻‍❄️ ours_polaire 3',
      '🐧 manchot 3',
      '🐖 cochon 4',
      '🐔 poule 4',
      '🦈 requin 0',
      '🦊 renard 1',
      '🐄 vache 4',
      '🐙 pieuvre 0',
      '🦉 hibou 1',
      '🐑 mouton 4',
      '🪼 méduse 0',
      '🐗 sanglier 1',
      '🐴 cheval 4',
      '🦀 crabe 0',
      '🐦 pic-vert 1',
      '🦆 canard 4',
    ],
  ],
  [
    'saisons',
    'Les saisons',
    '🍂',
    'C’est quelle saison ?',
    ['🌸 printemps', '☀️ été', '🍂 automne', '⛄ hiver'],
    [
      '🌷 les_tulipes_fleurissent_après_le_froid 0',
      '🌳 les_arbres_retrouvent_leurs_feuilles 0',
      '🏖️ les_grandes_vacances_en_juillet 1',
      '🌞 les_journées_les_plus_longues 1',
      '🍁 les_feuilles_tombent 2',
      '🎃 les_vacances_de_la_Toussaint 2',
      '🎄 Noël 3',
      '❄️ la_saison_la_plus_froide 3',
      '🐝 les_abeilles_retrouvent_les_premières_fleurs 0',
      '🌻 les_tournesols_fleurissent_en_juillet 1',
      '🍇 on_récolte_le_raisin 2',
      '🧤 on_met_des_gants_et_un_bonnet 3',
      '🐦 les_oiseaux_font_leur_nid 0',
      '🍉 on_mange_des_pastèques_bien_fraîches 1',
      '🌰 on_ramasse_les_châtaignes 2',
      '🛷 on_fait_de_la_luge 3',
      '🥚 on_cherche_les_œufs_de_Pâques 0',
      '🎆 on_regarde_le_feu_d’artifice_du_14_juillet 1',
      '🎒 on_retourne_à_l’école_en_septembre 2',
      '👑 on_mange_la_galette_des_Rois 3',
    ],
  ],
  [
    'corps',
    'Mon corps',
    '🧍',
    'Quelle partie du corps utilises-tu pour…',
    ['👁️ œil', '👂 oreille', '👃 nez', '🖐️ main', '🦶 pied', '👄 bouche', '🦵‍📍 genou', '💪‍📍 coude'],
    [
      '🌈 voir_un_arc-en-ciel 0',
      '🎵 entendre_la_musique 1',
      '🌷 sentir_une_fleur 2',
      '✍️ tenir_un_crayon 3',
      '⚽ taper_dans_un_ballon_avec_la_chaussure 4',
      '🎤 parler 5',
      '📖 regarder_les_images 0',
      '🔔 entendre_la_cloche 1',
      '🚴 plier_la_jambe 6',
      '🏋️ plier_le_bras 7',
      '🍕 sentir_l’odeur_de_la_pizza 2',
      '🥄 tenir_une_cuillère 3',
      '🦘 sauter_à_cloche-pied 4',
      '🥕 croquer_une_carotte 5',
      '🧎 te_mettre_à_genoux 6',
      '🤧 te_moucher 2',
      '👏 applaudir 3',
      '👣 laisser_une_empreinte_dans_le_sable 4',
      '🎈 souffler_dans_un_ballon 5',
      '🔭 regarder_les_étoiles 0',
    ],
  ],
  [
    'emotions',
    'Les émotions',
    '😊',
    'Quel visage va avec ?',
    ['😊 joie', '😢 tristesse', '😠 colère', '😨 peur', '😮 surprise'],
    [
      '🎁 je_suis_très_content 0',
      '🎈 je_suis_triste_car_mon_ballon_est_perdu 1',
      '😤 je_suis_fâché 2',
      '🌩️ le_tonnerre_me_fait_peur 3',
      '🎉 je_ne_m’attendais_pas_à_cette_fête 4',
      '🏆 je_saute_de_joie 0',
      '🧸 mon_doudou_me_manque_et_je_pleure 1',
      '🌙‍👤 j’ai_peur_d’une_ombre 3',
      '🍦 je_mange_ma_glace_préférée 0',
      '👋 mon_amie_déménage_très_loin 1',
      '🧱 on_a_cassé_ma_tour_exprès 2',
      '🕷️ une_grosse_araignée_me_fait_reculer 3',
      '🎩 un_lapin_sort_du_chapeau_du_magicien 4',
      '🤗 je_retrouve_mon_papa_après_l’école 0',
      '🥀 ma_fleur_est_fanée 1',
      '🙅 on_m’a_pris_mon_jouet_sans_demander 2',
      '🦖 j’ai_rêvé_d’un_monstre_et_je_tremble 3',
      '📦 je_trouve_un_cadeau_que_je_n’attendais_pas 4',
    ],
  ],
  [
    'sens',
    'Les cinq sens',
    '👃',
    'Avec quoi ?',
    ['👁️ les_yeux', '👂 les_oreilles', '👃 le_nez', '🖐️ les_mains', '👅 la_langue'],
    [
      '🎨 je_vois_les_couleurs 0',
      '🎹 j’entends_le_piano 1',
      '🌹 je_sens_un_parfum 2',
      '🧸 je_sens_que_le_tissu_est_doux 3',
      '🍋 je_goûte_le_citron 4',
      '🍯 je_reconnais_le_goût_sucré 4',
      '🔔 j’entends_la_cloche 1',
      '🧊 je_sens_le_froid_sur_mes_doigts 3',
      '🌈 je_regarde_l’arc-en-ciel 0',
      '🐦 j’écoute_les_oiseaux 1',
      '🥖 je_respire_la_bonne_odeur_du_pain 2',
      '🌵 je_sens_que_ça_pique_mes_doigts 3',
      '🍫 je_goûte_le_chocolat 4',
      '🌠 je_vois_une_étoile_filante 0',
      '⏰ j’entends_le_réveil 1',
      '🧀 je_trouve_que_ce_fromage_sent_fort 2',
      '🪨 je_sens_que_le_caillou_est_rugueux 3',
      '🧂 je_goûte_la_soupe_trop_salée 4',
    ],
  ],
]
/** La situation d'abord, la question ensuite : « Je suis fâché. Quel visage va avec ? » */
const STORY_FIRST = ['saisons', 'emotions', 'sens']
/** Le nom du sens arrive après la réponse : l'enfant montre l'oreille, puis il entend « l'ouïe ». */
const SENSES = { 'les yeux': 'la vue', 'les oreilles': 'l’ouïe', 'le nez': 'l’odorat', 'les mains': 'le toucher', 'la langue': 'le goût' }
const names = (s) => s.split(' ')[1].replaceAll('_', ' ')
const games = lessons.map(([id, title, icon, prompt, answers, items], k) =>
  game(
    'monde',
    id,
    title,
    icon,
    ['sky', 'mint', 'violet', 'pink', 'sun'][k],
    prompt,
    ['Deux réponses illustrées', 'Trois réponses', 'Quatre réponses', 'Nouveaux exemples', 'Tous les exemples'],
    (l) => {
      const item = pick(opened(items, l))
      const [image, , index] = item.split(' ')
      const q = quiz(
        item,
        prompt + ' ' + names(item) + '.',
        picture(image),
        answers[index],
        // Une surprise peut aussi rendre content : jamais les deux réponses ensemble.
        id === 'emotions' && index === '4' ? answers.slice(1) : answers,
        Math.min(4, 2 + Math.floor(l / 2)), // la voix les lit toutes : pas plus de quatre à retenir
        (a) => a.split(' ')[0] + '<small>' + names(a) + '</small>',
      )
      if (STORY_FIRST.includes(id)) q.speech = `${names(item)}. | ${prompt}`
      q.speech += ' | ' + q.choices.map((c) => names(c.value)).join(' | ')
      q.success = names(q.answer)
      if (id === 'sens') q.success += `, c’est ${SENSES[q.success]}.`
      // À l'écran, la situation se détache de la question ; la voix garde sa phrase d'un seul souffle.
      const text = names(item)
      q.prompt = `${prompt} <b>${text[0].toUpperCase()}${text.slice(1)}</b>`
      return q
    },
  ),
)

// Un émoji suivi d'une feuille (assemblage) est un dessin à nous : l'œuf et la chrysalide du papillon (src/dessins).
const timelines = [
  ['graine', 'La petite graine', '🌱', ['🌰‍🌱 graine', '🌱 pousse', '🌿 plante', '🌼 fleur', '🍎 fruit']],
  ['cycle', 'Les transformations', '🦋', ['🥚‍🍃 œuf', '🐛 chenille', '🐛‍🍃 chrysalide', '🦋 papillon']],
  [
    'journee',
    'Ma journée',
    '🌅',
    ['🌅 réveil', '🥣‍🥐 petit-déjeuner', '🎒 arrivée_à_l’école', '🍽️ déjeuner', '🛝 jeux', '🌙 coucher'],
  ],
  [
    'semaine',
    'Ma semaine',
    '📅',
    ['L lundi', 'M mardi', 'Me mercredi', 'J jeudi', 'V vendredi', 'S samedi', 'D dimanche'],
  ],
]
// Une couleur par jour : l'enfant qui ne lit pas reconnaît la carte, et la voix dit le jour.
const DAY_COLORS = { lundi: '#e5484d', mardi: '#f08a24', mercredi: '#d9a400', jeudi: '#2f9e55', vendredi: '#1c8fd6', samedi: '#7a5af0', dimanche: '#d9489b' }
const day = (name) => `<b class="day" style="--day:${DAY_COLORS[name]}">${name}</b>`
// D'autres suites pour les mêmes jeux : on retrouve l'idée, pas la réponse apprise par cœur.
const MORE_STEPS = {
  graine: [
    ['🌰‍🌳 gland', '🌱 jeune_pousse', '🌿 petit_arbre', '🌳 grand_chêne'],
    ['🌱 pousse', '🌸 fleur_du_cerisier', '🍒 cerise', '🥧‍🍒 tarte_aux_cerises'],
  ],
  cycle: [
    ['🥚 œuf', '🐣 l’œuf_s’ouvre', '🐥 poussin', '🐔 poule'],
    ['👶 bébé', '👧 enfant', '👩 adulte', '👵 grand-mère'],
  ],
  journee: [
    ['🛁 bain', '🍲 dîner', '🪥 lavage_des_dents', '📖 histoire_du_soir', '😴 dodo'],
    ['☀️ matin', '🍽️ midi', '🍪 goûter', '🌆 soir', '🌙 nuit'],
  ],
}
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
        const list = pick([original, ...(MORE_STEPS[id] ?? [])])
        const start = rand(0, list.length - 2)
        const n = Math.min(list.length, 2 + Math.floor((l - 1) / 2))
        const show = (s) => (id === 'semaine' ? day(names(s)) : s.split(' ')[0])
        if (l <= 6) {
          const part = sample(list, n).sort((a, b) => list.indexOf(a) - list.indexOf(b))
          const order = part.map(show)
          const q = sequence(
            part.join(''),
            'Remets les étapes dans l’ordre.',
            '', // pas de dessin au-dessus : il montrerait une étape, ou une autre histoire
            order,
            [],
            l % 2 && n > 2 ? 1 : 0,
            (x) => names(part[order.indexOf(x)]),
          )
          // Les noms dans l'ordre des cartes mélangées, jamais dans le bon ordre : ce serait dire la réponse.
          if (STORY_FIRST.includes(id)) q.speech = `${names(item)}. | ${prompt}`
      q.speech += ' | ' + q.names.join(' | ')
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
        if (id === 'semaine') {
          q.prompt = before
            ? `Aujourd’hui, c’est ${names(from)}. Hier, c’était…`
            : `Aujourd’hui, c’est ${names(from)}. Demain, ce sera…`
          q.speech = q.prompt
        }
        if (STORY_FIRST.includes(id)) q.speech = `${names(item)}. | ${prompt}`
      q.speech += ' | ' + q.choices.map((c) => names(c.value)).join(' | ')
        return q
      },
    ),
  )
}
export default games
