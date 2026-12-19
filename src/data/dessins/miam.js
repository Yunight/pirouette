// Miam : les fruits, les légumes et les gourmandises.
import { DECO, FIXED, cloudFixed, dotEyes, flower, fluffy, smile, star, sun } from '../drawing-kit.js'

/** Une nappe à carreaux en bas du dessin. */
const tablecloth = (color, y = 164) => [
  ['rect', { x: 0, y, width: 200, height: 200 - y }, color, { l: [16, y + 18] }],
  ['path', { d: `M0 ${y + 12} H200 M40 ${y} V200 M80 ${y} V200 M120 ${y} V200 M160 ${y} V200` }, null, DECO],
]

/** Une banane couchée (dx, dy : décalage). */
const banana = (dx, dy) => [
  'path',
  { d: `M${40 + dx} ${60 + dy} Q${40 + dx} ${150 + dy} ${140 + dx} ${160 + dy} Q${158 + dx} ${160 + dy} ${164 + dx} ${150 + dy} Q${84 + dx} ${136 + dy} ${58 + dx} ${58 + dy} Z` },
  'jaune',
  { l: [62 + dx, 120 + dy] },
]

/** Des petits traits en V sur l'ananas. */
const pineappleMarks = () => {
  let d = ''
  for (let y = 96; y <= 166; y += 16) {
    const half = 40 * Math.sqrt(Math.max(0, 1 - ((y - 130) / 56) ** 2)) - 8
    for (let x = 100 - half; x <= 100 + half - 10; x += 16) d += `M${x.toFixed(0)} ${y} l5 5 l5 -5 `
  }
  return ['path', { d: d.trim() }, null, DECO]
}

export const MIAM = [
  {
    id: 'pomme',
    name: 'la pomme',
    bg: '#fff0f0',
    shapes: [
      ...tablecloth('bleu', 168),
      ['path', { d: 'M100 56 Q72 36 48 56 Q28 80 40 118 Q52 156 80 164 Q92 168 100 160 Q108 168 120 164 Q148 156 160 118 Q172 80 152 56 Q128 36 100 56 Z' }, 'rouge', { l: [80, 120] }],
      ['ellipse', { cx: 66, cy: 84, rx: 7, ry: 14, transform: 'rotate(20 66 84)' }, 'blanc', FIXED],
      ['path', { d: 'M98 58 Q96 40 106 28 L112 32 Q104 42 104 58 Z' }, 'marron', { l: [102, 46] }],
      ['path', { d: 'M108 40 Q130 18 154 30 Q132 52 108 40 Z' }, 'vert', { l: [130, 36] }],
    ],
  },
  {
    id: 'poire',
    name: 'la poire',
    bg: '#f4fbe6',
    shapes: [
      ...tablecloth('rose', 160),
      ['ellipse', { cx: 100, cy: 178, rx: 72, ry: 14 }, 'blanc', { l: [40, 178] }],
      ['path', { d: 'M100 46 Q84 46 84 68 Q84 90 68 106 Q48 126 56 152 Q66 178 100 178 Q134 178 144 152 Q152 126 132 106 Q116 90 116 68 Q116 46 100 46 Z' }, 'jaune', { l: [100, 140] }],
      ['path', { d: 'M98 48 Q96 32 104 22 L110 26 Q104 34 104 48 Z' }, 'marron', { l: [102, 36] }],
      ['path', { d: 'M106 34 Q124 14 146 24 Q126 46 106 34 Z' }, 'vert', { l: [126, 30] }],
    ],
  },
  {
    id: 'fraise',
    name: 'la fraise',
    bg: '#fff0f3',
    shapes: [
      ['ellipse', { cx: 100, cy: 182, rx: 72, ry: 13 }, 'bleu', { l: [40, 182] }],
      ...flower(36, 40, 12, 'blanc'),
      ...flower(166, 56, 10, 'blanc'),
      ['path', { d: 'M100 60 Q60 50 48 76 Q40 100 60 130 Q80 164 100 178 Q120 164 140 130 Q160 100 152 76 Q140 50 100 60 Z' }, 'rouge', { l: [100, 140] }],
      ['path', { d: 'M76 90 l2 5 M100 86 v5 M124 90 l-2 5 M64 110 l2 5 M88 108 l1 5 M112 108 l-1 5 M136 110 l-2 5 M78 130 l2 5 M100 128 v5 M122 130 l-2 5 M92 152 l1 5 M108 152 l-1 5' }, null, DECO],
      ['path', { d: 'M100 62 L76 46 L90 44 L80 28 L96 38 L100 22 L104 38 L120 28 L110 44 L124 46 Z' }, 'vert', { l: [100, 48] }],
      ['path', { d: 'M100 24 Q102 12 110 8' }, null, DECO],
    ],
  },
  {
    id: 'banane',
    name: 'les bananes',
    bg: '#fffbe0',
    shapes: [
      ['path', { d: 'M0 70 Q60 20 120 40 Q80 60 0 110 Z' }, 'vert', { l: [30, 80] }],
      ['path', { d: 'M200 60 Q150 10 90 30 Q140 50 200 100 Z' }, 'vert', { l: [170, 70] }],
      banana(30, -24),
      banana(14, -12),
      banana(0, 0),
      ['path', { d: 'M62 34 L76 28 L90 38 L86 46 Z' }, 'marron', { l: [76, 37] }],
      ['path', { d: 'M24 140 Q100 220 176 140 Z' }, 'bleu', { l: [100, 164] }],
      ['path', { d: 'M40 160 Q100 196 160 160' }, null, DECO],
    ],
  },
  {
    id: 'cerises',
    name: 'les cerises',
    bg: '#fff0f0',
    shapes: [
      ...tablecloth('bleu', 172),
      ['path', { d: 'M70 140 Q76 84 112 40 M134 140 Q124 90 112 40' }, null, DECO],
      ['path', { d: 'M112 40 Q140 18 164 32 Q142 54 112 40 Z' }, 'vert', { l: [140, 36] }],
      ['path', { d: 'M112 40 Q90 14 66 22 Q84 48 112 40 Z' }, 'vert', { l: [86, 30] }],
      ['circle', { cx: 68, cy: 146, r: 28 }, 'rouge', { l: [66, 154] }],
      ['circle', { cx: 136, cy: 146, r: 28 }, 'rouge', { l: [138, 154] }],
      ['ellipse', { cx: 58, cy: 134, rx: 5, ry: 8, transform: 'rotate(30 58 134)' }, 'blanc', FIXED],
      ['ellipse', { cx: 126, cy: 134, rx: 5, ry: 8, transform: 'rotate(30 126 134)' }, 'blanc', FIXED],
    ],
  },
  {
    id: 'pasteque',
    name: 'la pastèque',
    bg: '#e3f2ff',
    shapes: [
      sun(166, 34, 18),
      cloudFixed(20, 44, 0.9),
      ...tablecloth('bleu', 170),
      ['path', { d: 'M20 80 A80 80 0 0 0 180 80 Z' }, 'vert', { l: [100, 155] }],
      ['path', { d: 'M28 80 A72 72 0 0 0 172 80 Z' }, 'blanc', { l: [100, 147] }],
      ['path', { d: 'M36 80 A64 64 0 0 0 164 80 Z' }, 'rouge', { l: [100, 104] }],
      ['ellipse', { cx: 70, cy: 96, rx: 3, ry: 5 }, 'noir', FIXED],
      ['ellipse', { cx: 130, cy: 96, rx: 3, ry: 5 }, 'noir', FIXED],
      ['ellipse', { cx: 84, cy: 120, rx: 3, ry: 5 }, 'noir', FIXED],
      ['ellipse', { cx: 116, cy: 120, rx: 3, ry: 5 }, 'noir', FIXED],
      ['ellipse', { cx: 100, cy: 92, rx: 3, ry: 5 }, 'noir', FIXED],
      ['ellipse', { cx: 56, cy: 112, rx: 3, ry: 5 }, 'noir', FIXED],
      ['ellipse', { cx: 144, cy: 112, rx: 3, ry: 5 }, 'noir', FIXED],
    ],
  },
  {
    id: 'ananas',
    name: "l'ananas",
    bg: '#fff8e1',
    shapes: [
      ...tablecloth('rose', 176),
      ['path', { d: 'M100 80 L72 30 L90 50 L100 8 L110 50 L128 30 Z' }, 'vert', { l: [100, 50] }],
      ['ellipse', { cx: 100, cy: 130, rx: 42, ry: 56 }, 'orange', { l: [100, 172] }],
      pineappleMarks(),
      ...dotEyes(88, 112, 122, 4.5),
      smile(100, 134, 8),
      ['ellipse', { cx: 78, cy: 134, rx: 6, ry: 4 }, 'rose'],
      ['ellipse', { cx: 122, cy: 134, rx: 6, ry: 4 }, 'rose'],
    ],
  },
  {
    id: 'carotte',
    name: 'les carottes',
    bg: '#e3f2ff',
    shapes: [
      sun(166, 30, 18),
      cloudFixed(20, 40, 0.8),
      ['path', { d: 'M50 112 Q36 80 44 66 Q52 84 54 104 Q58 78 70 70 Q66 92 58 112 Z' }, 'vert', { l: [52, 96] }],
      ['path', { d: 'M100 112 Q86 76 94 60 Q102 80 104 102 Q108 74 122 66 Q116 90 108 112 Z' }, 'vert', { l: [102, 92] }],
      ['path', { d: 'M150 112 Q136 80 144 66 Q152 84 154 104 Q158 78 170 70 Q166 92 158 112 Z' }, 'vert', { l: [152, 96] }],
      ['path', { d: 'M0 118 Q100 106 200 118 V200 H0 Z' }, 'marron', { l: [24, 184] }],
      ['polygon', { points: '38,114 66,114 52,178' }, 'orange', { l: [52, 134] }],
      ['polygon', { points: '86,114 116,114 101,190' }, 'orange', { l: [101, 136] }],
      ['polygon', { points: '138,114 166,114 152,174' }, 'orange', { l: [152, 134] }],
      ['path', { d: 'M46 132 h6 M56 150 h-6 M94 134 h7 M108 154 h-7 M146 132 h6 M156 148 h-6' }, null, DECO],
    ],
  },
  {
    id: 'cupcake',
    name: 'le petit gâteau',
    bg: '#fdeaff',
    shapes: [
      ...tablecloth('bleu', 176),
      ['polygon', { points: '56,118 144,118 132,186 68,186' }, 'rose', { l: [100, 160] }],
      ['path', { d: 'M76 120 L80 186 M100 120 V186 M124 120 L120 186' }, null, DECO],
      ['path', { d: 'M46 124 Q38 100 62 96 Q60 70 88 70 Q96 44 114 64 Q142 62 138 92 Q162 96 154 124 Z' }, 'blanc', { l: [100, 104] }],
      ['path', { d: 'M104 44 Q108 30 118 26' }, null, DECO],
      ['circle', { cx: 104, cy: 50, r: 12 }, 'rouge'],
      ['rect', { x: 70, y: 98, width: 8, height: 3, rx: 1.5, transform: 'rotate(30 74 99)' }, 'bleu', FIXED],
      ['rect', { x: 120, y: 90, width: 8, height: 3, rx: 1.5, transform: 'rotate(-30 124 91)' }, 'vert', FIXED],
      ['rect', { x: 128, y: 110, width: 8, height: 3, rx: 1.5, transform: 'rotate(20 132 111)' }, 'jaune', FIXED],
      ['rect', { x: 88, y: 80, width: 8, height: 3, rx: 1.5, transform: 'rotate(-20 92 81)' }, 'jaune', FIXED],
      ['rect', { x: 60, y: 112, width: 8, height: 3, rx: 1.5, transform: 'rotate(-40 64 113)' }, 'vert', FIXED],
      star(30, 40, 10),
      star(172, 34, 8),
    ],
  },
  {
    id: 'sucette',
    name: 'la sucette',
    bg: '#fff0f5',
    shapes: [
      star(30, 36, 11),
      star(170, 30, 9),
      star(166, 156, 10),
      star(34, 150, 8),
      ['rect', { x: 96, y: 110, width: 8, height: 84, rx: 3 }, 'blanc'],
      ['circle', { cx: 100, cy: 68, r: 52 }, 'rose', { l: [100, 24] }],
      ['circle', { cx: 100, cy: 68, r: 38 }, 'jaune', { l: [100, 38] }],
      ['circle', { cx: 100, cy: 68, r: 24 }, 'bleu', { l: [100, 52] }],
      ['circle', { cx: 100, cy: 68, r: 10 }, 'rouge'],
      ['path', { d: 'M100 136 L78 124 L78 148 Z M100 136 L122 124 L122 148 Z' }, 'vert', { l: [86, 136] }],
    ],
  },
  {
    id: 'pizza',
    name: 'la pizza',
    bg: '#fff4e0',
    shapes: [
      ['circle', { cx: 100, cy: 100, r: 88 }, 'orange', { l: [100, 20] }],
      ['circle', { cx: 100, cy: 100, r: 74 }, 'rouge', { l: [100, 33] }],
      ['path', { d: fluffy(100, 100, 64, 64, 14) }, 'jaune', { l: [100, 140] }],
      ['path', { d: 'M100 12 V188 M12 100 H188 M38 38 L162 162 M162 38 L38 162' }, null, DECO],
      ['circle', { cx: 74, cy: 70, r: 11 }, 'rouge'],
      ['circle', { cx: 132, cy: 76, r: 11 }, 'rouge'],
      ['circle', { cx: 120, cy: 128, r: 11 }, 'rouge'],
      ['circle', { cx: 70, cy: 124, r: 11 }, 'rouge'],
      ['ellipse', { cx: 100, cy: 64, rx: 9, ry: 5, transform: 'rotate(-30 100 64)' }, 'vert'],
      ['ellipse', { cx: 140, cy: 104, rx: 9, ry: 5, transform: 'rotate(30 140 104)' }, 'vert'],
      ['ellipse', { cx: 90, cy: 140, rx: 9, ry: 5, transform: 'rotate(-30 90 140)' }, 'vert'],
      ['circle', { cx: 56, cy: 96, r: 6 }, 'noir', FIXED],
      ['circle', { cx: 104, cy: 108, r: 6 }, 'noir', FIXED],
      ['circle', { cx: 144, cy: 136, r: 6 }, 'noir', FIXED],
    ],
  },
  {
    id: 'donut',
    name: 'le beignet',
    bg: '#e3f2ff',
    shapes: [
      ['rect', { x: 0, y: 0, width: 200, height: 200 }, 'jaune', { l: [14, 14] }],
      ['circle', { cx: 100, cy: 104, r: 92 }, 'bleu', { l: [16, 104] }],
      ['path', { d: 'M30 104 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0 Z M78 104 a22 22 0 1 1 44 0 a22 22 0 1 1 -44 0 Z', 'fill-rule': 'evenodd' }, 'orange', { l: [100, 164] }],
      ['path', { d: `${fluffy(100, 100, 58, 56, 12)} M72 104 a28 28 0 1 1 56 0 a28 28 0 1 1 -56 0 Z`, 'fill-rule': 'evenodd' }, 'rose', { l: [100, 58] }],
      ['rect', { x: 70, y: 70, width: 10, height: 4, rx: 2, transform: 'rotate(30 75 72)' }, 'jaune', FIXED],
      ['rect', { x: 120, y: 66, width: 10, height: 4, rx: 2, transform: 'rotate(-30 125 68)' }, 'vert', FIXED],
      ['rect', { x: 140, y: 110, width: 10, height: 4, rx: 2, transform: 'rotate(60 145 112)' }, 'blanc', FIXED],
      ['rect', { x: 60, y: 124, width: 10, height: 4, rx: 2, transform: 'rotate(-60 65 126)' }, 'jaune', FIXED],
      ['rect', { x: 96, y: 140, width: 10, height: 4, rx: 2, transform: 'rotate(10 101 142)' }, 'vert', FIXED],
      ['rect', { x: 128, y: 138, width: 10, height: 4, rx: 2, transform: 'rotate(-40 133 140)' }, 'jaune', FIXED],
      ['rect', { x: 58, y: 94, width: 10, height: 4, rx: 2, transform: 'rotate(80 63 96)' }, 'blanc', FIXED],
    ],
  },
]
