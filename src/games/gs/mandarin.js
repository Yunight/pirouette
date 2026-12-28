import { game, quiz, picture } from './kit.js'
import { pick } from '../../lib/utils.js'
import { zhNumber } from '../../data/chinese.js'

const lessons = [
  [
    'animaux',
    'Les animaux',
    '🐼',
    '猫 māo mao chat 🐱|狗 gǒu go chien 🐶|熊猫 xióngmāo chiong-mao panda 🐼|鱼 yú u poisson 🐟|鸟 niǎo niao oiseau 🐦|马 mǎ ma cheval 🐴|兔子 tùzi tou-dze lapin 🐰|牛 niú niou vache 🐄|猪 zhū djou cochon 🐷|老虎 lǎohǔ lao-hou tigre 🐯',
  ],
  [
    'fruits',
    'Les fruits',
    '🍎',
    '苹果 píngguǒ ping-gouo pomme 🍎|香蕉 xiāngjiāo siang-djiao banane 🍌|梨 lí li poire 🍐|西瓜 xīguā si-goua pastèque 🍉|葡萄 pútao pou-tao raisin 🍇|草莓 cǎoméi tsao-meï fraise 🍓|橙子 chéngzi tcheng-dze orange 🍊|桃子 táozi tao-dze pêche 🍑|菠萝 bōluó bo-louo ananas 🍍|柠檬 níngméng ning-meng citron 🍋',
  ],
  [
    'famille',
    'Ma famille',
    '🏠',
    '妈妈 māma mama maman 👩|爸爸 bàba baba papa 👨|哥哥 gēge gue-gue grand-frère 🧑|姐姐 jiějie djie-djie grande-sœur 👧|奶奶 nǎinai naï-naï grand-mère-paternelle 👵|爷爷 yéye yé-yé grand-père-paternel 👴|弟弟 dìdi di-di petit-frère 👦|宝宝 bǎobao bao-bao bébé 👶|老师 lǎoshī lao-cheu maîtresse 👩‍🏫|朋友 péngyou peng-yo ami 🤝',
  ],
  [
    'corps',
    'Mon corps',
    '🖐️',
    '手 shǒu cho main ✋|眼睛 yǎnjing yane-djing yeux 👀|耳朵 ěrduo eur-douo oreille 👂|鼻子 bízi bi-dze nez 👃|脚 jiǎo djiao pied 🦶|嘴 zuǐ dzoueï bouche 👄|牙 yá ya dent 🦷|腿 tuǐ toueï jambe 🦵|舌头 shétou che-to langue 👅|手臂 shǒubì cho-bi bras 💪',
  ],
  [
    'bonjour',
    'Bonjour !',
    '👋',
    '你好 nǐhǎo ni-hao bonjour 👋‍😊|谢谢 xièxie siè-siè merci 🙏|再见 zàijiàn dzaï-djienne au-revoir 👋‍🚪|好 hǎo hao bien 👍|不 bù bou non 🙅|早安 zǎoān dzao-ane bonjour-du-matin 🌅|晚安 wǎn’ān ouane-ane bonne-nuit 🌙|是 shì cheu oui ✅|对不起 duìbuqǐ doueï-bou-tchi pardon 😢|生日快乐 shēngrìkuàilè cheng-jeu-kouaï-le joyeux-anniversaire 🎂',
  ],
  [
    'signes',
    'Mes caractères',
    '🖌️',
    '人 rén jeune personne 🧍|水 shuǐ choueï eau 💧|山 shān chane montagne ⛰️|火 huǒ houo feu 🔥|月 yuè ué lune 🌙|日 rì jeu soleil ☀️|木 mù mou arbre 🌳|雨 yǔ yu pluie 🌧️|口 kǒu ko bouche 👄|星 xīng sing étoile ⭐',
  ],
  [
    'repas',
    'À table !',
    '🍜',
    '米饭 mǐfàn mi-fane riz 🍚|面包 miànbāo miène-bao pain 🍞|鸡蛋 jīdàn dji-dane œuf 🥚|牛奶 niúnǎi niou-naï lait 🥛|茶 chá tcha thé 🍵|汤 tāng tang soupe 🍲|蛋糕 dàngāo dane-gao gâteau 🎂|饼干 bǐnggān bing-gane biscuit 🍪|胡萝卜 húluóbo rou-louo-bo carotte 🥕|奶酪 nǎilào naï-lao fromage 🧀',
  ],
  [
    'route',
    'En route !',
    '🚄',
    '汽车 qìchē tchi-tcheu voiture 🚗|火车 huǒchē rouo-tcheu train 🚂|飞机 fēijī feï-dji avion ✈️|船 chuán tchouane bateau ⛵|自行车 zìxíngchē dze-sing-tcheu vélo 🚲|公共汽车 gōnggòngqìchē gong-gong-tchi-tcheu bus 🚌|地铁 dìtiě di-tiè métro 🚇|摩托车 mótuōchē mo-touo-tcheu moto 🏍️|火箭 huǒjiàn rouo-djiène fusée 🚀|卡车 kǎchē ka-tcheu camion 🚚',
  ],
]
const vocab = lessons.map(([id, title, icon, raw], k) => {
  const items = raw.split('|').map((s) => {
    const [zh, py, approx, fr, image] = s.split(' ')
    return { zh, py, approx, fr: fr.replaceAll('-', ' '), image }
  })
  return game(
    'chinois',
    'zh-' + id,
    title,
    icon,
    ['pink', 'mint', 'sky', 'sun', 'teal', 'violet', 'coral', 'mint'][k],
    'Associer mots, images et caractères en mandarin.',
    ['Deux images avec aide', 'Trois images', 'Écouter et reconnaître', 'Retrouver le caractère', 'Lecture et écoute'],
    (l) => {
      const pool = items.slice(0, l + 3)
      const item = pick(pool)
      const reverse = l >= 7
      const model = reverse
        ? item.image + ' ' + item.fr
        : `<span lang="zh-CN">${item.zh}</span> <small>${item.py}</small>`
      const count = [2, 2, 3, 3, 4, 5, 2, 3, 4, 5][l - 1]
      const q = quiz(
        item.zh,
        reverse ? 'Trouve le caractère ou le mot.' : 'Retrouve la bonne image.',
        picture(model),
        item.zh,
        pool.map((x) => x.zh),
        count,
        (v) => {
          const option = pool.find((x) => x.zh === v)
          return reverse ? `<span lang="zh-CN">${v}</span>` : `${option.image}<small>${option.fr}</small>`
        },
      )
      q.zh = item
      q.reveal = q.prompt + ' ' + item.fr + ' · ' + item.zh
      if (l <= 2 || reverse) q.speech += ' ' + item.fr + '.'
      q.success = item.fr
      q.zhAfter = item
      q.concept = item.zh
      return q
    },
  )
})
const fruit = ['🍎', '🍌', '🍐', '🍓']
const nouns = ['苹果', '香蕉', '梨', '草莓']
vocab.push(
  game(
    'chinois',
    'zh-marche',
    'Le marché',
    '🛒',
    'coral',
    'Reconnaître le fruit et la quantité demandée.',
    ['Deux fruits', 'Trois fruits', 'Quatre fruits', 'Quantités proches', 'Jusqu’à cinq'],
    (l) => {
      const n = pick([1, 2, 3, 4, 5].slice(0, 2 + Math.floor(l / 3))),
        k = pick([0, 1, 2, 3].slice(0, l + 1))
      const number = zhNumber(n)
      const zh = (n === 2 ? '两' : number.zh) + (k === 1 ? '根' : '个') + nouns[k]
      const q = quiz(
        zh,
        'Que faut-il acheter ?',
        picture(`<span lang="zh-CN">${zh}</span>`),
        fruit[k].repeat(n),
        [fruit[(k + 1) % 4].repeat(n), fruit[k].repeat(n === 1 ? 2 : n - 1), fruit[(k + 2) % 4].repeat(n)],
        Math.min(4, 2 + Math.floor(l / 3)),
      )
      q.zh = {
        zh,
        approx:
          (n === 2 ? 'liang' : number.approx) +
          (k === 1 ? ' guène ' : ' gue ') +
          ['ping gouo', 'siang djiao', 'li', 'tsao meï'][k],
      }
      q.reveal = fruit[k].repeat(n)
      return q
    },
  ),
)
export default vocab
