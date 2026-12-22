// Le chinois (mandarin) pour les petits : compter jusqu'à 10 et les couleurs.
// zh : ce que dit la voix chinoise ; py : le pinyin avec les tons ;
// approx : une prononciation approchée, lue par la voix française
//          seulement quand l'appareil n'a aucune voix chinoise.

export const ZH_NUMBERS = [
  { n: 1, zh: '一', py: 'yī', approx: 'i' },
  { n: 2, zh: '二', py: 'èr', approx: 'eur' },
  { n: 3, zh: '三', py: 'sān', approx: 'sane' },
  { n: 4, zh: '四', py: 'sì', approx: 'seu' },
  { n: 5, zh: '五', py: 'wǔ', approx: 'wou' },
  { n: 6, zh: '六', py: 'liù', approx: 'lio' },
  { n: 7, zh: '七', py: 'qī', approx: 'tchi' },
  { n: 8, zh: '八', py: 'bā', approx: 'ba' },
  { n: 9, zh: '九', py: 'jiǔ', approx: 'djio' },
  { n: 10, zh: '十', py: 'shí', approx: 'cheu' },
]

/**
 * De 11 à 20 : en chinois, on dit « dix-un », « dix-deux »… et « deux-dix » pour 20.
 * Facile à construire à partir des nombres de 1 à 10.
 */
export const ZH_TEENS = [
  ...ZH_NUMBERS.slice(0, 9).map((u) => ({
    n: 10 + u.n,
    zh: `十${u.zh}`,
    py: `shí ${u.py}`,
    approx: `cheu ${u.approx}`,
  })),
  { n: 20, zh: '二十', py: 'èr shí', approx: 'eur cheu' },
]

/**
 * Un nombre de 1 à 99 en chinois. Au-delà de 20, c'est toujours la même recette :
 * 35, c'est « trois-dix-cinq » (三十五), 40 c'est « quatre-dix » (四十).
 */
export function zhNumber(n) {
  if (n <= 10) return ZH_NUMBERS[n - 1]
  if (n <= 20) return ZH_TEENS[n - 11]
  const parts = [ZH_NUMBERS[Math.floor(n / 10) - 1], ZH_NUMBERS[9], n % 10 ? ZH_NUMBERS[(n % 10) - 1] : null].filter(Boolean)
  return {
    n,
    zh: parts.map((x) => x.zh).join(''),
    py: parts.map((x) => x.py).join(' '),
    approx: parts.map((x) => x.approx).join(' '),
  }
}

// key : la couleur de l'atelier (src/data/drawings.js) ; fr : le nom en français.
export const ZH_COLORS = [
  { key: 'rouge', fr: 'rouge', zh: '红色', py: 'hóng sè', approx: 'rong seu' },
  { key: 'jaune', fr: 'jaune', zh: '黄色', py: 'huáng sè', approx: 'rouang seu' },
  { key: 'bleu', fr: 'bleu', zh: '蓝色', py: 'lán sè', approx: 'lane seu' },
  { key: 'vert', fr: 'vert', zh: '绿色', py: 'lǜ sè', approx: 'lu seu' },
  { key: 'orange', fr: 'orange', zh: '橙色', py: 'chéng sè', approx: 'tcheng seu' },
  { key: 'violet', fr: 'violet', zh: '紫色', py: 'zǐ sè', approx: 'dzeu seu' },
  { key: 'rose', fr: 'rose', zh: '粉色', py: 'fěn sè', approx: 'feune seu' },
  { key: 'noir', fr: 'noir', zh: '黑色', py: 'hēi sè', approx: 'reï seu' },
  { key: 'blanc', fr: 'blanc', zh: '白色', py: 'bái sè', approx: 'baï seu' },
  { key: 'marron', fr: 'marron', zh: '棕色', py: 'zōng sè', approx: 'dzong seu' },
]

export const ZH_COLORS_BY_KEY = Object.fromEntries(ZH_COLORS.map((c) => [c.key, c]))

/** Des objets d'une seule couleur, bien connue (niveaux 5 et 7 d'« Écoute la couleur »). */
export const COLOR_THINGS = [
  { key: 'rouge', e: '🍓', s: 'La fraise est rouge' },
  { key: 'rouge', e: '🍎', s: 'La pomme est rouge' },
  { key: 'jaune', e: '🍌', s: 'La banane est jaune' },
  { key: 'jaune', e: '🐥', s: 'Le poussin est jaune' },
  { key: 'bleu', e: '🐳', s: 'La baleine est bleue' },
  { key: 'bleu', e: '🫐', s: 'Les myrtilles sont bleues' },
  { key: 'vert', e: '🐸', s: 'La grenouille est verte' },
  { key: 'vert', e: '🥦', s: 'Le brocoli est vert' },
  { key: 'orange', e: '🥕', s: 'La carotte est orange' },
  { key: 'orange', e: '🍊', s: 'La mandarine est orange' },
  { key: 'violet', e: '🍇', s: 'Le raisin est violet' },
  { key: 'violet', e: '🍆', s: "L'aubergine est violette" },
  { key: 'rose', e: '🐷', s: 'Le cochon est rose' },
  { key: 'rose', e: '🦩', s: 'Le flamant est rose' },
  { key: 'noir', e: '🎩', s: 'Le chapeau est noir' },
  { key: 'noir', e: '🎱', s: 'La boule est noire' },
  { key: 'blanc', e: '⛄', s: 'Le bonhomme de neige est blanc' },
  { key: 'blanc', e: '🥚', s: "L'œuf est blanc" },
  { key: 'marron', e: '🐻', s: "L'ours est marron" },
  { key: 'marron', e: '🌰', s: 'La châtaigne est marron' },
]

/** « Bonjour » et « bravo » en chinois, pour accueillir et féliciter. */
export const ZH_HELLO = { zh: '你好', py: 'nǐ hǎo', approx: 'ni rao' }
export const ZH_BRAVO = { zh: '真棒', py: 'zhēn bàng', approx: 'djeune bang' }
