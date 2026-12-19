// Les dessins de l'atelier : coloriage, coloriage magique et puzzle.
// Chaque dessin tient dans un carré de 200 × 200. Une forme =
//   [balise SVG, attributs, couleur prévue, options]
// options : fixed (déjà coloriée, on ne la touche pas), deco (simple trait),
//           l: [x, y] (où écrire le numéro du coloriage magique).
// Les dessins sont rangés en familles (src/data/dessins/), choisies par des onglets.

import { DECO, FIXED, arcBand, cloud, cream, petals, pts, sea, starPoints } from './drawing-kit.js'
import { FERME } from './dessins/ferme.js'
import { SAUVAGES } from './dessins/sauvages.js'
import { MER } from './dessins/mer.js'
import { VEHICULES } from './dessins/vehicules.js'
import { NATURE } from './dessins/nature.js'
import { MIAM } from './dessins/miam.js'
import { FETES } from './dessins/fetes.js'
import { JOUETS } from './dessins/jouets.js'

export const COLORS = {
  rouge: { hex: '#ff5d5d', name: 'rouge' },
  orange: { hex: '#ff9f43', name: 'orange' },
  jaune: { hex: '#ffd43b', name: 'jaune' },
  vert: { hex: '#51cf66', name: 'vert' },
  bleu: { hex: '#4dabf7', name: 'bleu' },
  violet: { hex: '#9775fa', name: 'violet' },
  rose: { hex: '#f783ac', name: 'rose' },
  marron: { hex: '#b07a4f', name: 'marron' },
  noir: { hex: '#3b2a4a', name: 'noir' },
  blanc: { hex: '#ffffff', name: 'blanc' },
}

/** Les pots de peinture du coloriage libre, dans l'ordre de l'arc-en-ciel. */
export const PALETTE = ['rouge', 'orange', 'jaune', 'vert', 'bleu', 'violet', 'rose', 'marron', 'noir', 'blanc']


/** Les premiers dessins de l'atelier ; leur famille est donnée plus bas (FIRST_FAMILY). */
const FIRST_DRAWINGS = [
  {
    id: 'chouette',
    name: 'la chouette',
    bg: '#e3f2ff',
    shapes: [
      ['path', { d: 'M8 168 Q100 156 192 170 L192 184 Q100 172 8 182 Z' }, 'marron', { l: [60, 171] }],
      ['ellipse', { cx: 30, cy: 164, rx: 16, ry: 8, transform: 'rotate(-18 30 164)' }, 'vert'],
      ['ellipse', { cx: 172, cy: 166, rx: 16, ry: 8, transform: 'rotate(18 172 166)' }, 'vert'],
      ['polygon', { points: '56,66 62,18 94,52' }, 'violet'],
      ['polygon', { points: '144,66 138,18 106,52' }, 'violet'],
      ['ellipse', { cx: 100, cy: 104, rx: 58, ry: 64 }, 'violet', { l: [100, 60] }],
      ['path', { d: 'M46 90 Q24 132 60 162 Q64 124 56 94 Z' }, 'bleu', { l: [48, 128] }],
      ['path', { d: 'M154 90 Q176 132 140 162 Q136 124 144 94 Z' }, 'bleu', { l: [152, 128] }],
      ['ellipse', { cx: 100, cy: 130, rx: 36, ry: 34 }, 'jaune', { l: [100, 150] }],
      ['path', { d: 'M84 126 q8 8 16 0 M100 126 q8 8 16 0 M92 142 q8 8 16 0' }, null, DECO],
      ['circle', { cx: 78, cy: 86, r: 20 }, 'blanc', FIXED],
      ['circle', { cx: 122, cy: 86, r: 20 }, 'blanc', FIXED],
      ['circle', { cx: 81, cy: 88, r: 9 }, 'noir', FIXED],
      ['circle', { cx: 119, cy: 88, r: 9 }, 'noir', FIXED],
      ['polygon', { points: '90,102 110,102 100,118' }, 'orange'],
      ['ellipse', { cx: 84, cy: 168, rx: 11, ry: 7 }, 'orange'],
      ['ellipse', { cx: 116, cy: 168, rx: 11, ry: 7 }, 'orange'],
    ],
  },
  {
    id: 'poisson',
    name: 'le poisson',
    bg: '#d8f3ff',
    shapes: [
      ['path', { d: 'M16 198 Q4 172 18 148 Q32 172 28 198 Z' }, 'vert', { l: [20, 182] }],
      ['path', { d: 'M172 198 Q162 174 178 152 Q190 176 184 198 Z' }, 'vert', { l: [178, 184] }],
      ['polygon', { points: '146,100 194,58 182,100 194,142' }, 'jaune', { l: [178, 100] }],
      ['path', { d: 'M62 68 Q92 20 130 66 Z' }, 'jaune', { l: [96, 52] }],
      ['path', { d: 'M80 132 Q98 170 122 134 Z' }, 'jaune', { l: [100, 148] }],
      ['ellipse', { cx: 92, cy: 100, rx: 62, ry: 42 }, 'orange', { l: [76, 120] }],
      ['path', { d: 'M100 60 Q114 100 100 140 L116 138 Q130 100 116 62 Z' }, 'rouge', { l: [112, 100] }],
      ['path', { d: 'M128 66 Q140 100 128 134 L140 126 Q150 100 140 74 Z' }, 'rouge', { l: [138, 100] }],
      ['circle', { cx: 58, cy: 90, r: 12 }, 'blanc', FIXED],
      ['circle', { cx: 60, cy: 91, r: 5.5 }, 'noir', FIXED],
      ['path', { d: 'M34 108 q8 6 14 0' }, null, DECO],
      ['circle', { cx: 40, cy: 46, r: 10 }, 'bleu'],
      ['circle', { cx: 22, cy: 24, r: 8 }, 'bleu'],
      ['circle', { cx: 56, cy: 18, r: 8 }, 'bleu'],
    ],
  },
  {
    id: 'maison',
    name: 'la maison',
    bg: '#e3f2ff',
    shapes: [
      ['circle', { cx: 166, cy: 34, r: 22 }, 'jaune'],
      ['path', { d: 'M22 52 a12 12 0 0 1 20 -12 a15 15 0 0 1 27 2 a11 11 0 0 1 6 20 h-46 a9 9 0 0 1 -7 -10 Z' }, 'blanc', FIXED],
      ['rect', { x: 0, y: 164, width: 200, height: 36 }, 'vert', { l: [24, 184] }],
      ['rect', { x: 124, y: 44, width: 20, height: 42 }, 'marron', { l: [134, 56] }],
      ['rect', { x: 40, y: 94, width: 120, height: 82 }, 'rose', { l: [68, 156] }],
      ['polygon', { points: '24,100 100,38 176,100' }, 'rouge', { l: [100, 80] }],
      ['rect', { x: 86, y: 124, width: 28, height: 52, rx: 4 }, 'marron'],
      ['rect', { x: 50, y: 110, width: 26, height: 26, rx: 3 }, 'bleu'],
      ['rect', { x: 124, y: 110, width: 26, height: 26, rx: 3 }, 'bleu'],
      ['path', { d: 'M63 110 v26 M50 123 h26 M137 110 v26 M124 123 h26' }, null, DECO],
      ['circle', { cx: 108, cy: 152, r: 2.5 }, 'noir', FIXED],
      ['polygon', { points: '88,176 112,176 126,200 74,200' }, 'jaune', { l: [100, 190] }],
    ],
  },
  {
    id: 'papillon',
    name: 'le papillon',
    bg: '#eafbe7',
    shapes: [
      ['path', { d: 'M96 96 Q42 16 20 60 Q12 104 96 110 Z' }, 'bleu', { l: [36, 92] }],
      ['path', { d: 'M104 96 Q158 16 180 60 Q188 104 104 110 Z' }, 'bleu', { l: [164, 92] }],
      ['path', { d: 'M96 112 Q38 112 42 150 Q56 184 98 132 Z' }, 'violet', { l: [82, 124] }],
      ['path', { d: 'M104 112 Q162 112 158 150 Q144 184 102 132 Z' }, 'violet', { l: [118, 124] }],
      ['circle', { cx: 56, cy: 70, r: 14 }, 'jaune'],
      ['circle', { cx: 144, cy: 70, r: 14 }, 'jaune'],
      ['circle', { cx: 62, cy: 146, r: 10 }, 'rose'],
      ['circle', { cx: 138, cy: 146, r: 10 }, 'rose'],
      ['path', { d: 'M95 50 Q86 26 74 22 M105 50 Q114 26 126 22' }, null, DECO],
      ['circle', { cx: 74, cy: 22, r: 4 }, 'noir', FIXED],
      ['circle', { cx: 126, cy: 22, r: 4 }, 'noir', FIXED],
      ['ellipse', { cx: 100, cy: 112, rx: 10, ry: 44 }, 'marron'],
      ['circle', { cx: 100, cy: 60, r: 13 }, 'marron'],
    ],
  },
  {
    id: 'fusee',
    name: 'la fusée',
    bg: '#e9e4ff',
    shapes: [
      ['circle', { cx: 40, cy: 50, r: 20 }, 'vert'],
      ['ellipse', { cx: 40, cy: 50, rx: 30, ry: 7, transform: 'rotate(-20 40 50)', fill: 'none' }, null, DECO],
      ['polygon', { points: pts(starPoints(162, 40, 14)) }, 'jaune'],
      ['polygon', { points: pts(starPoints(160, 150, 12)) }, 'jaune'],
      ['polygon', { points: pts(starPoints(34, 146, 12)) }, 'jaune'],
      ['path', { d: 'M80 148 Q100 202 120 148 Z' }, 'orange', { l: [100, 182] }],
      ['path', { d: 'M89 148 Q100 180 111 148 Z' }, 'jaune', { l: [100, 158] }],
      ['polygon', { points: '74,110 44,162 78,150' }, 'rouge', { l: [64, 146] }],
      ['polygon', { points: '126,110 156,162 122,150' }, 'rouge', { l: [136, 146] }],
      ['path', { d: 'M74 150 L74 74 Q100 8 126 74 L126 150 Z' }, 'violet', { l: [100, 120] }],
      ['path', { d: 'M100 16 Q86 38 80 58 L120 58 Q114 38 100 16 Z' }, 'rouge', { l: [100, 46] }],
      ['circle', { cx: 100, cy: 92, r: 17 }, 'jaune', { l: [100, 79] }],
      ['circle', { cx: 100, cy: 92, r: 10 }, 'bleu'],
      ['rect', { x: 74, y: 130, width: 52, height: 11 }, 'jaune'],
    ],
  },
  {
    id: 'fleur',
    name: 'la fleur',
    bg: '#fff4d6',
    shapes: [
      ['rect', { x: 96, y: 90, width: 8, height: 58 }, 'vert', { l: [100, 100] }],
      ['path', { d: 'M98 128 Q68 102 54 124 Q76 144 98 128 Z' }, 'vert', { l: [74, 124] }],
      ['path', { d: 'M102 128 Q132 102 146 124 Q124 144 102 128 Z' }, 'vert', { l: [126, 124] }],
      ...[0, 60, 120, 180, 240, 300].map((a) => {
        const rad = (a * Math.PI) / 180
        const l = [100 + 28 * Math.sin(rad), 68 - 28 * Math.cos(rad)]
        return ['ellipse', { cx: 100, cy: 40, rx: 15, ry: 21, transform: `rotate(${a} 100 68)` }, 'rose', { l }]
      }),
      ['circle', { cx: 100, cy: 68, r: 17 }, 'jaune'],
      ['polygon', { points: '70,152 130,152 121,194 79,194' }, 'marron', { l: [100, 176] }],
      ['rect', { x: 64, y: 142, width: 72, height: 14, rx: 4 }, 'orange'],
    ],
  },
  {
    id: 'glace',
    name: 'la glace',
    bg: '#ffe9f1',
    shapes: [
      ['polygon', { points: '68,112 132,112 100,192' }, 'orange', { l: [100, 136] }],
      ['path', { d: 'M76 124 L124 124 M84 144 L116 144 M92 164 L108 164' }, null, DECO],
      ['circle', { cx: 100, cy: 100, r: 32 }, 'rose', { l: [100, 112] }],
      ['circle', { cx: 100, cy: 58, r: 28 }, 'marron', { l: [100, 62] }],
      ['path', { d: 'M100 28 Q104 14 116 10' }, null, DECO],
      ['circle', { cx: 100, cy: 30, r: 10 }, 'rouge'],
    ],
  },
  {
    id: 'chat',
    name: 'le chat',
    bg: '#fff1e0',
    shapes: [
      ['path', { d: 'M140 164 Q194 160 184 112 Q180 96 168 102 Q178 132 132 146 Z' }, 'orange', { l: [176, 124] }],
      ['ellipse', { cx: 100, cy: 146, rx: 48, ry: 40 }, 'orange', { l: [70, 132] }],
      ['ellipse', { cx: 100, cy: 152, rx: 24, ry: 26 }, 'jaune'],
      ['polygon', { points: '62,70 68,26 98,50' }, 'orange', { l: [77, 46] }],
      ['polygon', { points: '138,70 132,26 102,50' }, 'orange', { l: [123, 46] }],
      ['circle', { cx: 100, cy: 84, r: 40 }, 'orange', { l: [100, 62] }],
      ['path', { d: 'M74 52 L75 38 L87 48 M126 52 L125 38 L113 48' }, null, DECO],
      ['ellipse', { cx: 84, cy: 82, rx: 8, ry: 10 }, 'vert', FIXED],
      ['ellipse', { cx: 116, cy: 82, rx: 8, ry: 10 }, 'vert', FIXED],
      ['ellipse', { cx: 84, cy: 83, rx: 2.5, ry: 6 }, 'noir', FIXED],
      ['ellipse', { cx: 116, cy: 83, rx: 2.5, ry: 6 }, 'noir', FIXED],
      ['polygon', { points: '93,97 107,97 100,105' }, 'rose'],
      ['path', { d: 'M100 105 q-6 8 -13 3 M100 105 q6 8 13 3 M62 98 h-26 M64 106 l-24 7 M138 98 h26 M136 106 l24 7' }, null, DECO],
      ['ellipse', { cx: 78, cy: 184, rx: 15, ry: 8 }, 'orange'],
      ['ellipse', { cx: 122, cy: 184, rx: 15, ry: 8 }, 'orange'],
      ['circle', { cx: 34, cy: 172, r: 18 }, 'bleu'],
      ['path', { d: 'M20 164 Q34 172 48 162 M18 176 Q34 184 50 174 M30 154 Q28 172 36 190' }, null, DECO],
    ],
  },
  {
    id: 'voiture',
    name: 'la voiture',
    bg: '#e3f2ff',
    shapes: [
      ['circle', { cx: 166, cy: 34, r: 20 }, 'jaune'],
      ['path', { d: cloud(24, 52, 1) }, 'blanc', FIXED],
      ['rect', { x: 0, y: 170, width: 200, height: 30 }, 'vert', { l: [24, 186] }],
      ['path', { d: 'M18 146 L18 118 Q20 104 38 102 L60 100 L80 70 Q86 62 98 62 L132 62 Q144 62 152 74 L166 98 Q184 102 184 120 L184 146 Z' }, 'rouge', { l: [38, 126] }],
      ['polygon', { points: '86,98 97,74 116,74 116,98' }, 'bleu'],
      ['polygon', { points: '124,98 124,74 139,74 153,98' }, 'bleu'],
      ['path', { d: 'M120 102 v40 M128 112 h8' }, null, DECO],
      ['circle', { cx: 175, cy: 116, r: 6 }, 'jaune'],
      ['circle', { cx: 58, cy: 148, r: 21 }, 'noir', { l: [58, 134] }],
      ['circle', { cx: 148, cy: 148, r: 21 }, 'noir', { l: [148, 134] }],
      ['circle', { cx: 58, cy: 148, r: 8 }, 'jaune'],
      ['circle', { cx: 148, cy: 148, r: 8 }, 'jaune'],
    ],
  },
  {
    id: 'arc-en-ciel',
    name: "l'arc-en-ciel",
    bg: '#dff1ff',
    shapes: [
      ['path', { d: 'M0 170 Q100 150 200 170 V200 H0 Z' }, 'vert', { l: [100, 182] }],
      ...['rouge', 'orange', 'jaune', 'vert', 'bleu', 'violet'].map((c, i) => {
        const r = 92 - i * 12
        return ['path', { d: arcBand(100, 160, r, 12) }, c, { l: [100, 160 - r + 6] }]
      }),
      ['path', { d: cloud(4, 166, 1.4) }, 'blanc', FIXED],
      ['path', { d: cloud(122, 166, 1.4) }, 'blanc', FIXED],
    ],
  },
  {
    id: 'champignon',
    name: 'le champignon',
    bg: '#eafbe7',
    shapes: [
      ['rect', { x: 0, y: 170, width: 200, height: 30 }, 'vert', { l: [176, 186] }],
      ['path', { d: 'M30 172 V150 M170 172 V146' }, null, DECO],
      ...petals(30, 142, 9, 'rose', 6),
      ['circle', { cx: 30, cy: 142, r: 5 }, 'jaune', FIXED],
      ...petals(170, 138, 9, 'violet', 6),
      ['circle', { cx: 170, cy: 138, r: 5 }, 'jaune', FIXED],
      ['path', { d: 'M76 110 Q70 160 68 178 L132 178 Q130 160 124 110 Z' }, 'jaune', { l: [100, 166] }],
      ['circle', { cx: 90, cy: 138, r: 3.5 }, 'noir', FIXED],
      ['circle', { cx: 110, cy: 138, r: 3.5 }, 'noir', FIXED],
      ['path', { d: 'M92 148 q8 7 16 0' }, null, DECO],
      ['path', { d: 'M18 116 Q22 38 100 32 Q178 38 182 116 Q100 130 18 116 Z' }, 'rouge', { l: [72, 106] }],
      ['circle', { cx: 60, cy: 80, r: 13 }, 'blanc', FIXED],
      ['circle', { cx: 106, cy: 58, r: 12 }, 'blanc', FIXED],
      ['circle', { cx: 148, cy: 86, r: 13 }, 'blanc', FIXED],
      ['circle', { cx: 108, cy: 98, r: 8 }, 'blanc', FIXED],
    ],
  },
  {
    id: 'tortue',
    name: 'la tortue',
    bg: '#d8f3ff',
    shapes: [
      ['circle', { cx: 32, cy: 36, r: 18 }, 'jaune'],
      ['rect', { x: 0, y: 172, width: 200, height: 28 }, 'vert', { l: [24, 186] }],
      ['ellipse', { cx: 62, cy: 162, rx: 14, ry: 16 }, 'vert', { l: [62, 168] }],
      ['ellipse', { cx: 138, cy: 162, rx: 14, ry: 16 }, 'vert', { l: [138, 168] }],
      ['polygon', { points: '30,138 10,150 32,152' }, 'vert'],
      ['path', { d: 'M26 152 Q28 68 100 64 Q172 68 174 152 Z' }, 'marron', { l: [100, 78] }],
      ['rect', { x: 22, y: 146, width: 156, height: 12, rx: 6 }, 'jaune'],
      ['ellipse', { cx: 100, cy: 118, rx: 22, ry: 18 }, 'orange'],
      ['ellipse', { cx: 56, cy: 128, rx: 14, ry: 13 }, 'orange'],
      ['ellipse', { cx: 144, cy: 128, rx: 14, ry: 13 }, 'orange'],
      ['ellipse', { cx: 74, cy: 94, rx: 12, ry: 10 }, 'jaune'],
      ['ellipse', { cx: 126, cy: 94, rx: 12, ry: 10 }, 'jaune'],
      ['circle', { cx: 174, cy: 124, r: 19 }, 'vert', { l: [178, 132] }],
      ['circle', { cx: 180, cy: 118, r: 3.5 }, 'noir', FIXED],
      ['path', { d: 'M176 130 q6 4 12 -2' }, null, DECO],
    ],
  },
  {
    id: 'coccinelle',
    name: 'la coccinelle',
    bg: '#fff4d6',
    shapes: [
      ['path', { d: 'M8 186 Q30 62 192 34 Q178 168 8 186 Z' }, 'vert', { l: [160, 70] }],
      ['path', { d: 'M14 180 Q100 110 186 40' }, null, DECO],
      ['path', { d: 'M56 104 l-18 -8 M52 124 l-20 2 M58 142 l-16 12 M144 104 l18 -8 M148 124 l20 2 M142 142 l16 12' }, null, DECO],
      ['ellipse', { cx: 100, cy: 122, rx: 50, ry: 44 }, 'rouge', { l: [78, 154] }],
      ['path', { d: 'M100 80 V166' }, null, DECO],
      ['circle', { cx: 100, cy: 70, r: 22 }, 'noir', { l: [100, 80] }],
      ['circle', { cx: 92, cy: 64, r: 5 }, 'blanc', FIXED],
      ['circle', { cx: 108, cy: 64, r: 5 }, 'blanc', FIXED],
      ['path', { d: 'M92 50 Q86 34 76 30 M108 50 Q114 34 124 30' }, null, DECO],
      ['circle', { cx: 76, cy: 30, r: 4 }, 'noir', FIXED],
      ['circle', { cx: 124, cy: 30, r: 4 }, 'noir', FIXED],
      ['circle', { cx: 78, cy: 108, r: 9 }, 'noir'],
      ['circle', { cx: 122, cy: 108, r: 9 }, 'noir'],
      ['circle', { cx: 74, cy: 136, r: 8 }, 'noir'],
      ['circle', { cx: 126, cy: 136, r: 8 }, 'noir'],
      ...petals(34, 40, 11, 'rose', 8),
      ['circle', { cx: 34, cy: 40, r: 7 }, 'jaune', FIXED],
    ],
  },
  {
    id: 'baleine',
    name: 'la baleine',
    bg: '#e3f2ff',
    shapes: [
      ['circle', { cx: 170, cy: 30, r: 18 }, 'jaune'],
      ['path', { d: sea(124, 9) }, 'bleu', { l: [26, 176] }],
      ['path', { d: 'M28 112 Q32 62 96 60 Q150 60 158 98 L186 72 Q194 94 184 110 Q192 126 186 144 L158 122 Q148 152 96 152 Q32 152 28 112 Z' }, 'violet', { l: [104, 86] }],
      ['path', { d: 'M34 120 Q60 148 110 146 Q140 142 152 126 Q100 138 34 120 Z' }, 'rose', { l: [104, 138] }],
      ['circle', { cx: 62, cy: 98, r: 5 }, 'noir', FIXED],
      ['path', { d: 'M38 118 q12 8 24 2 M84 58 Q80 34 66 26 M90 58 V20 M96 58 Q100 34 114 26' }, null, DECO],
      ['circle', { cx: 64, cy: 22, r: 6 }, 'bleu'],
      ['circle', { cx: 90, cy: 14, r: 6 }, 'bleu'],
      ['circle', { cx: 116, cy: 22, r: 6 }, 'bleu'],
      ['ellipse', { cx: 146, cy: 178, rx: 15, ry: 9 }, 'orange'],
      ['polygon', { points: '160,178 174,168 174,188' }, 'orange'],
      ['circle', { cx: 140, cy: 176, r: 2.2 }, 'noir', FIXED],
    ],
  },
  {
    id: 'pingouin',
    name: 'le pingouin',
    bg: '#e3f2ff',
    shapes: [
      ['path', { d: 'M0 168 L40 158 L90 166 L140 156 L200 164 V200 H0 Z' }, 'bleu', { l: [28, 184] }],
      ['path', { d: 'M54 98 Q28 128 42 152 Q58 132 62 106 Z' }, 'noir', { l: [48, 130] }],
      ['path', { d: 'M146 98 Q172 128 158 152 Q142 132 138 106 Z' }, 'noir', { l: [152, 130] }],
      ['ellipse', { cx: 100, cy: 110, rx: 48, ry: 62 }, 'noir', { l: [100, 156] }],
      ['ellipse', { cx: 100, cy: 124, rx: 30, ry: 38 }, 'blanc', FIXED],
      ['circle', { cx: 88, cy: 62, r: 7 }, 'blanc', FIXED],
      ['circle', { cx: 112, cy: 62, r: 7 }, 'blanc', FIXED],
      ['circle', { cx: 89, cy: 63, r: 3.5 }, 'noir', FIXED],
      ['circle', { cx: 111, cy: 63, r: 3.5 }, 'noir', FIXED],
      ['polygon', { points: '93,70 107,70 100,80' }, 'orange'],
      ['path', { d: 'M62 82 Q100 98 138 82 L140 94 Q100 110 60 94 Z' }, 'rouge', { l: [100, 96] }],
      ['polygon', { points: '116,98 132,94 140,128 124,130' }, 'rouge'],
      ['path', { d: 'M64 52 Q66 16 100 14 Q134 16 136 52 Z' }, 'bleu', { l: [100, 32] }],
      ['rect', { x: 60, y: 46, width: 80, height: 10, rx: 5 }, 'jaune'],
      ['circle', { cx: 100, cy: 12, r: 8 }, 'jaune'],
      ['ellipse', { cx: 84, cy: 172, rx: 14, ry: 7 }, 'orange'],
      ['ellipse', { cx: 116, cy: 172, rx: 14, ry: 7 }, 'orange'],
    ],
  },
  {
    id: 'lapin',
    name: 'le lapin',
    bg: '#eafbe7',
    shapes: [
      ['rect', { x: 0, y: 170, width: 200, height: 30 }, 'vert', { l: [24, 186] }],
      ['path', { d: 'M30 170 V146' }, null, DECO],
      ...petals(30, 138, 9, 'violet', 6),
      ['circle', { cx: 30, cy: 138, r: 5 }, 'jaune', FIXED],
      ['path', { d: 'M162 122 Q152 98 158 94 Q164 106 164 122 Q168 100 176 98 Q176 112 168 124 Z' }, 'vert', { l: [164, 110] }],
      ['polygon', { points: '150,122 178,122 164,180' }, 'orange', { l: [164, 138] }],
      ['ellipse', { cx: 74, cy: 40, rx: 10, ry: 30, transform: 'rotate(-12 74 40)' }, 'marron', { l: [72, 22] }],
      ['ellipse', { cx: 106, cy: 40, rx: 10, ry: 30, transform: 'rotate(12 106 40)' }, 'marron', { l: [108, 22] }],
      ['ellipse', { cx: 74, cy: 44, rx: 5, ry: 19, transform: 'rotate(-12 74 44)' }, 'rose'],
      ['ellipse', { cx: 106, cy: 44, rx: 5, ry: 19, transform: 'rotate(12 106 44)' }, 'rose'],
      ['circle', { cx: 126, cy: 150, r: 11 }, 'jaune'],
      ['ellipse', { cx: 90, cy: 140, rx: 40, ry: 36 }, 'marron', { l: [62, 128] }],
      ['ellipse', { cx: 90, cy: 148, rx: 22, ry: 22 }, 'jaune'],
      ['circle', { cx: 90, cy: 86, r: 30 }, 'marron', { l: [90, 68] }],
      ['circle', { cx: 80, cy: 82, r: 4 }, 'noir', FIXED],
      ['circle', { cx: 100, cy: 82, r: 4 }, 'noir', FIXED],
      ['polygon', { points: '85,92 95,92 90,98' }, 'rose', FIXED],
      ['path', { d: 'M90 98 q-5 6 -10 2 M90 98 q5 6 10 2 M72 94 h-18 M108 94 h18' }, null, DECO],
      ['ellipse', { cx: 66, cy: 174, rx: 16, ry: 8 }, 'marron'],
      ['ellipse', { cx: 114, cy: 174, rx: 16, ry: 8 }, 'marron'],
    ],
  },
  {
    id: 'gateau',
    name: 'le gâteau',
    bg: '#ffe9f1',
    shapes: [
      ['rect', { x: 0, y: 176, width: 200, height: 24 }, 'marron', { l: [20, 188] }],
      ['rect', { x: 28, y: 122, width: 144, height: 56, rx: 6 }, 'rose', { l: [56, 162] }],
      ['path', { d: cream(28, 122, 144, 12, 8) }, 'jaune', { l: [100, 127] }],
      ['rect', { x: 50, y: 80, width: 100, height: 44, rx: 6 }, 'violet', { l: [100, 108] }],
      ['path', { d: cream(50, 80, 100, 10, 5) }, 'jaune', { l: [100, 85] }],
      ['path', { d: 'M44 150 h112 M56 162 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6' }, null, DECO],
      ...[71, 100, 129].map((x) => ['rect', { x: x - 5, y: 46, width: 10, height: 34, rx: 2 }, 'bleu', { l: [x, 66] }]),
      ...[71, 100, 129].map((x) => ['path', { d: `M${x} 46 Q${x - 8} 34 ${x} 20 Q${x + 8} 34 ${x} 46 Z` }, 'orange', { l: [x, 37] }]),
    ],
  },
  {
    id: 'bateau',
    name: 'le bateau',
    bg: '#e3f2ff',
    shapes: [
      ['circle', { cx: 166, cy: 34, r: 18 }, 'jaune'],
      ['path', { d: 'M24 40 q8 -8 16 0 q8 -8 16 0 M60 24 q6 -6 12 0 q6 -6 12 0' }, null, DECO],
      ['path', { d: sea(150, 8) }, 'bleu', { l: [28, 184] }],
      ['rect', { x: 96, y: 28, width: 6, height: 104 }, 'marron', FIXED],
      ['polygon', { points: '102,26 124,32 102,38' }, 'rouge'],
      ['polygon', { points: '92,40 92,120 34,120' }, 'orange', { l: [76, 104] }],
      ['polygon', { points: '106,48 106,120 158,120' }, 'jaune', { l: [120, 108] }],
      ['path', { d: 'M22 126 L178 126 L152 166 L48 166 Z' }, 'rouge', { l: [100, 156] }],
      ['rect', { x: 40, y: 134, width: 120, height: 8 }, 'jaune'],
    ],
  },
  {
    id: 'dinosaure',
    name: 'le dinosaure',
    bg: '#fff4d6',
    shapes: [
      ['rect', { x: 0, y: 168, width: 200, height: 32 }, 'jaune', { l: [100, 186] }],
      ['rect', { x: 166, y: 92, width: 10, height: 80 }, 'marron'],
      ['ellipse', { cx: 154, cy: 88, rx: 18, ry: 6, transform: 'rotate(25 154 88)' }, 'vert'],
      ['ellipse', { cx: 188, cy: 88, rx: 18, ry: 6, transform: 'rotate(-25 188 88)' }, 'vert'],
      ['ellipse', { cx: 171, cy: 76, rx: 6, ry: 18 }, 'vert'],
      ['polygon', { points: '46,106 54,90 62,104' }, 'violet'],
      ['polygon', { points: '66,100 76,84 84,98' }, 'violet'],
      ['polygon', { points: '88,98 98,82 104,98' }, 'violet'],
      ['path', { d: 'M46 132 Q14 150 4 116 Q20 134 52 120 Z' }, 'vert', { l: [24, 134] }],
      ['rect', { x: 54, y: 136, width: 18, height: 36, rx: 7 }, 'vert', { l: [63, 160] }],
      ['rect', { x: 98, y: 136, width: 18, height: 36, rx: 7 }, 'vert', { l: [107, 160] }],
      ['ellipse', { cx: 84, cy: 126, rx: 46, ry: 30 }, 'vert', { l: [66, 130] }],
      ['path', { d: 'M104 110 Q118 72 126 38 L146 40 Q138 82 126 122 Z' }, 'vert', { l: [126, 80] }],
      ['ellipse', { cx: 142, cy: 34, rx: 20, ry: 13 }, 'vert', { l: [148, 38] }],
      ['circle', { cx: 144, cy: 29, r: 3 }, 'noir', FIXED],
      ['path', { d: 'M150 40 q5 3 9 -1' }, null, DECO],
      ['circle', { cx: 92, cy: 114, r: 7 }, 'orange'],
      ['circle', { cx: 108, cy: 132, r: 6 }, 'orange'],
      ['circle', { cx: 84, cy: 140, r: 5 }, 'orange'],
    ],
  },
  {
    id: 'robot',
    name: 'le robot',
    bg: '#e9e4ff',
    shapes: [
      ['path', { d: 'M100 34 V20' }, null, DECO],
      ['circle', { cx: 100, cy: 16, r: 7 }, 'rouge'],
      ['rect', { x: 54, y: 48, width: 10, height: 22, rx: 3 }, 'violet'],
      ['rect', { x: 136, y: 48, width: 10, height: 22, rx: 3 }, 'violet'],
      ['rect', { x: 62, y: 34, width: 76, height: 52, rx: 10 }, 'bleu', { l: [100, 43] }],
      ['circle', { cx: 83, cy: 56, r: 9 }, 'jaune'],
      ['circle', { cx: 117, cy: 56, r: 9 }, 'jaune'],
      ['circle', { cx: 83, cy: 56, r: 3.5 }, 'noir', FIXED],
      ['circle', { cx: 117, cy: 56, r: 3.5 }, 'noir', FIXED],
      ['rect', { x: 82, y: 70, width: 36, height: 9, rx: 3 }, 'rouge'],
      ['rect', { x: 92, y: 86, width: 16, height: 8 }, 'violet'],
      ['rect', { x: 34, y: 98, width: 16, height: 46, rx: 8 }, 'violet', { l: [42, 116] }],
      ['rect', { x: 150, y: 98, width: 16, height: 46, rx: 8 }, 'violet', { l: [158, 116] }],
      ['circle', { cx: 42, cy: 150, r: 9 }, 'jaune'],
      ['circle', { cx: 158, cy: 150, r: 9 }, 'jaune'],
      ['rect', { x: 70, y: 154, width: 18, height: 22, rx: 3 }, 'violet'],
      ['rect', { x: 112, y: 154, width: 18, height: 22, rx: 3 }, 'violet'],
      ['rect', { x: 52, y: 94, width: 96, height: 62, rx: 10 }, 'bleu', { l: [64, 146] }],
      ['rect', { x: 74, y: 102, width: 52, height: 40, rx: 6 }, 'jaune', { l: [100, 131] }],
      ['circle', { cx: 84, cy: 115, r: 6.5 }, 'rouge'],
      ['circle', { cx: 100, cy: 115, r: 6.5 }, 'vert'],
      ['circle', { cx: 116, cy: 115, r: 6.5 }, 'rouge'],
      ['rect', { x: 62, y: 174, width: 30, height: 12, rx: 6 }, 'bleu'],
      ['rect', { x: 108, y: 174, width: 30, height: 12, rx: 6 }, 'bleu'],
    ],
  },
  {
    id: 'sapin',
    name: 'le sapin',
    bg: '#e3f2ff',
    shapes: [
      ['path', { d: 'M0 172 Q100 152 200 172 V200 H0 Z' }, 'blanc', FIXED],
      ['rect', { x: 88, y: 158, width: 24, height: 26 }, 'marron'],
      ['polygon', { points: '100,86 178,164 22,164' }, 'vert', { l: [100, 150] }],
      ['polygon', { points: '100,50 164,122 36,122' }, 'vert', { l: [100, 112] }],
      ['polygon', { points: '100,22 150,84 50,84' }, 'vert', { l: [100, 66] }],
      ['path', { d: 'M66 104 Q100 120 138 100 M50 146 Q100 162 152 142' }, null, DECO],
      ['circle', { cx: 80, cy: 74, r: 6 }, 'rouge'],
      ['circle', { cx: 122, cy: 98, r: 6 }, 'bleu'],
      ['circle', { cx: 74, cy: 128, r: 7 }, 'violet'],
      ['circle', { cx: 130, cy: 136, r: 7 }, 'rouge'],
      ['circle', { cx: 104, cy: 132, r: 6 }, 'bleu'],
      ['rect', { x: 138, y: 160, width: 34, height: 26, rx: 3 }, 'rouge', { l: [146, 178] }],
      ['path', { d: 'M155 160 v26 M138 172 h34 M155 160 q-10 -12 -14 -2 M155 160 q10 -12 14 -2' }, null, DECO],
      ['polygon', { points: pts(starPoints(100, 22, 17)) }, 'jaune'],
    ],
  },
  {
    id: 'escargot',
    name: "l'escargot",
    bg: '#eafbe7',
    shapes: [
      ['rect', { x: 0, y: 170, width: 200, height: 30 }, 'vert', { l: [176, 186] }],
      ['path', { d: 'M30 170 V128' }, null, DECO],
      ...petals(30, 118, 10, 'rose', 7),
      ['circle', { cx: 30, cy: 118, r: 6 }, 'jaune', FIXED],
      ['path', { d: 'M156 92 L148 66 M168 92 L176 66' }, null, DECO],
      ['circle', { cx: 148, cy: 64, r: 4 }, 'noir', FIXED],
      ['circle', { cx: 176, cy: 64, r: 4 }, 'noir', FIXED],
      ['path', { d: 'M44 172 L44 160 Q44 148 58 148 L136 148 Q150 148 150 134 L150 104 Q150 88 162 88 Q178 88 178 104 L178 152 Q178 172 158 172 Z' }, 'jaune', { l: [62, 160] }],
      ['circle', { cx: 166, cy: 104, r: 3.5 }, 'noir', FIXED],
      ['path', { d: 'M160 116 q6 5 12 0' }, null, DECO],
      ['circle', { cx: 100, cy: 108, r: 44 }, 'orange', { l: [69, 77] }],
      ['circle', { cx: 100, cy: 108, r: 29 }, 'rouge', { l: [85, 93] }],
      ['circle', { cx: 100, cy: 108, r: 14 }, 'jaune'],
    ],
  },
  {
    id: 'chateau',
    name: 'le château',
    bg: '#e3f2ff',
    shapes: [
      ['path', { d: 'M40 18 V2 M160 18 V2' }, null, DECO],
      ['polygon', { points: '40,2 56,7 40,12' }, 'jaune'],
      ['polygon', { points: '160,2 176,7 160,12' }, 'jaune'],
      ['rect', { x: 0, y: 170, width: 200, height: 30 }, 'vert', { l: [16, 186] }],
      ['rect', { x: 20, y: 60, width: 40, height: 114 }, 'violet', { l: [40, 140] }],
      ['rect', { x: 140, y: 60, width: 40, height: 114 }, 'violet', { l: [160, 140] }],
      ['polygon', { points: '14,62 40,18 66,62' }, 'rouge'],
      ['polygon', { points: '134,62 160,18 186,62' }, 'rouge'],
      ['rect', { x: 56, y: 90, width: 88, height: 84 }, 'rose', { l: [74, 160] }],
      ['polygon', { points: '50,92 100,40 150,92' }, 'rouge', { l: [100, 84] }],
      ['circle', { cx: 100, cy: 66, r: 8 }, 'jaune'],
      ['rect', { x: 32, y: 86, width: 16, height: 22, rx: 8 }, 'jaune'],
      ['rect', { x: 152, y: 86, width: 16, height: 22, rx: 8 }, 'jaune'],
      ['rect', { x: 66, y: 104, width: 14, height: 20, rx: 7 }, 'jaune'],
      ['rect', { x: 120, y: 104, width: 14, height: 20, rx: 7 }, 'jaune'],
      ['path', { d: 'M82 174 V148 Q100 124 118 148 V174 Z' }, 'marron', { l: [100, 160] }],
      ['path', { d: 'M100 136 V174' }, null, DECO],
    ],
  },
  {
    id: 'pommier',
    name: 'le pommier',
    bg: '#e3f2ff',
    shapes: [
      ['circle', { cx: 172, cy: 28, r: 16 }, 'jaune'],
      ['rect', { x: 0, y: 170, width: 200, height: 30 }, 'vert', { l: [24, 186] }],
      ['path', { d: 'M86 176 L91 108 L109 108 L114 176 Z' }, 'marron', { l: [100, 158] }],
      ['circle', { cx: 60, cy: 96, r: 30 }, 'vert', { l: [42, 110] }],
      ['circle', { cx: 140, cy: 96, r: 30 }, 'vert', { l: [158, 110] }],
      ['circle', { cx: 100, cy: 70, r: 46 }, 'vert', { l: [100, 46] }],
      ['circle', { cx: 78, cy: 66, r: 8 }, 'rouge'],
      ['circle', { cx: 122, cy: 80, r: 8 }, 'rouge'],
      ['circle', { cx: 94, cy: 98, r: 8 }, 'rouge'],
      ['circle', { cx: 60, cy: 102, r: 7 }, 'rouge'],
      ['circle', { cx: 146, cy: 106, r: 7 }, 'rouge'],
      ['path', { d: 'M132 156 L172 156 L166 184 L138 184 Z' }, 'orange', { l: [152, 172] }],
      ['circle', { cx: 144, cy: 152, r: 7 }, 'rouge'],
      ['circle', { cx: 160, cy: 152, r: 7 }, 'rouge'],
    ],
  },
]

/** La famille de chacun des premiers dessins. */
const FIRST_FAMILY = {
  chat: 'ferme',
  lapin: 'ferme',
  escargot: 'ferme',
  coccinelle: 'ferme',
  papillon: 'ferme',
  chouette: 'sauvages',
  dinosaure: 'sauvages',
  pingouin: 'sauvages',
  tortue: 'sauvages',
  poisson: 'mer',
  baleine: 'mer',
  voiture: 'vehicules',
  fusee: 'vehicules',
  bateau: 'vehicules',
  fleur: 'nature',
  'arc-en-ciel': 'nature',
  champignon: 'nature',
  sapin: 'nature',
  pommier: 'nature',
  glace: 'miam',
  gateau: 'miam',
  chateau: 'fetes',
  maison: 'jouets',
  robot: 'jouets',
}

/**
 * Les familles de dessins, dans l'ordre des onglets de la galerie.
 * name : ce que dit la voix quand on touche l'onglet.
 */
export const DRAWING_FAMILIES = [
  { id: 'ferme', name: 'La ferme', emoji: '🐮', more: FERME },
  { id: 'sauvages', name: 'Les animaux sauvages', emoji: '🦁', more: SAUVAGES },
  { id: 'mer', name: 'La mer', emoji: '🐠', more: MER },
  { id: 'vehicules', name: 'Les véhicules', emoji: '🚗', more: VEHICULES },
  { id: 'nature', name: 'La nature', emoji: '🌻', more: NATURE },
  { id: 'miam', name: 'Miam !', emoji: '🍓', more: MIAM },
  { id: 'fetes', name: 'Contes et fêtes', emoji: '🎁', more: FETES },
  { id: 'jouets', name: 'Les jouets', emoji: '🧸', more: JOUETS },
].map(({ more, ...family }) => ({
  ...family,
  drawings: [...FIRST_DRAWINGS.filter((d) => FIRST_FAMILY[d.id] === family.id), ...more].map((d) => ({ ...d, family: family.id })),
}))

/** Tous les dessins, famille après famille. */
export const DRAWINGS = DRAWING_FAMILIES.flatMap((f) => f.drawings)

export const DRAWINGS_BY_ID = Object.fromEntries(DRAWINGS.map((d) => [d.id, d]))

/** Les dessins trop étroits pour faire un bon puzzle : beaucoup de pièces resteraient vides. */
const NARROW = new Set(['glace', 'guitare'])

/** Les dessins qui remplissent bien leur carré : de bons puzzles. */
export const PUZZLE_DRAWINGS = DRAWINGS.filter((d) => !NARROW.has(d.id))

/** Les zones qu'on peut colorier, avec leur numéro (leur rang dans le dessin). */
export function regionsOf(drawing) {
  return drawing.shapes
    .map(([tag, attrs, color, opts = {}], i) => ({ i, tag, attrs, color, ...opts }))
    .filter((s) => !s.deco && !s.fixed)
}

/** Où écrire le numéro d'une zone (coloriage magique). */
export function labelPoint(region) {
  if (region.l) return region.l
  const a = region.attrs
  if (region.tag === 'circle' || region.tag === 'ellipse') return rotatePoint([a.cx, a.cy], a.transform)
  if (region.tag === 'rect') return [a.x + a.width / 2, a.y + a.height / 2]
  if (region.tag === 'polygon') {
    const p = a.points.split(' ').map((s) => s.split(',').map(Number))
    return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]
  }
  return null
}

function rotatePoint([x, y], transform) {
  const m = /rotate\(([-\d.]+) ([-\d.]+) ([-\d.]+)\)/.exec(transform ?? '')
  if (!m) return [x, y]
  const [a, ox, oy] = m.slice(1).map(Number)
  const r = (a * Math.PI) / 180
  return [ox + (x - ox) * Math.cos(r) - (y - oy) * Math.sin(r), oy + (x - ox) * Math.sin(r) + (y - oy) * Math.cos(r)]
}

const attrString = (attrs) =>
  Object.entries(attrs)
    .map(([k, v]) => `${k}="${v}"`)
    .join(' ')

let svgIds = 0

/**
 * Le dessin en SVG.
 * fills : couleur de chaque zone (par numéro) ; sans couleur, la zone est blanche.
 * colored : tout est déjà colorié avec les couleurs prévues (pour le puzzle).
 * scenic : un fond en dégradé (ciel en haut, herbe en bas), pour que chaque pièce
 *          de puzzle, même sans dessin dessus, dise où elle va.
 * viewBox : pour ne montrer qu'un morceau (pièce de puzzle).
 */
export function drawingSvg(
  drawing,
  { fills = {}, colored = false, scenic = false, bg = null, viewBox = '0 0 200 200', extra = '', cls = '' } = {},
) {
  const shapes = drawing.shapes
    .map(([tag, attrs, color, opts = {}], i) => {
      if (opts.deco) return `<${tag} ${attrString({ fill: 'none', ...attrs })} class="deco" />`
      const key = opts.fixed || colored ? color : fills[i]
      const hex = key ? COLORS[key].hex : '#ffffff'
      return `<${tag} ${attrString(attrs)} fill="${hex}" ${opts.fixed ? 'class="fixed"' : `data-r="${i}"`} />`
    })
    .join('')
  let back = bg ?? (colored ? drawing.bg : '#ffffff')
  let defs = ''
  if (scenic) {
    const id = `sky${++svgIds}`
    defs = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#bfe6ff" /><stop offset="0.55" stop-color="#f4fbff" /><stop offset="1" stop-color="#c9f0b8" />
    </linearGradient></defs>`
    back = `url(#${id})`
  }
  return `<svg class="drawing ${cls}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${drawing.name}">${defs}
    <rect x="-10" y="-10" width="220" height="220" fill="${back}" data-bg />
    <g class="ink">${shapes}</g>${extra}</svg>`
}

// ---------- Relie les points ----------
// Silhouettes dans un carré de 100 × 100, à relier dans l'ordre puis à refermer.

export const DOT_FIGURES = [
  { id: 'maison', name: 'une maison', color: 'rouge', pts: [[20, 88], [20, 50], [50, 18], [80, 50], [80, 88]] },
  { id: 'couronne', name: 'une couronne', color: 'jaune', pts: [[15, 80], [15, 30], [32, 55], [50, 18], [68, 55], [85, 30], [85, 80]] },
  { id: 'bateau', name: 'un bateau', color: 'bleu', pts: [[12, 62], [46, 62], [46, 10], [82, 62], [90, 62], [76, 86], [24, 86]] },
  { id: 'glace', name: 'une glace', color: 'rose', pts: [[50, 94], [30, 52], [24, 40], [32, 22], [50, 12], [68, 22], [76, 40], [70, 52]] },
  { id: 'poisson', name: 'un poisson', color: 'orange', pts: [[10, 50], [28, 30], [52, 24], [72, 34], [90, 18], [90, 82], [72, 66], [52, 76], [28, 70]] },
  { id: 'etoile', name: 'une étoile', color: 'jaune', pts: starPoints(50, 52, 44, 19).map(([x, y]) => [Math.round(x), Math.round(y)]) },
  { id: 'fusee', name: 'une fusée', color: 'violet', pts: [[50, 4], [62, 22], [62, 60], [76, 78], [62, 78], [58, 90], [42, 90], [38, 78], [24, 78], [38, 60], [38, 22]] },
  { id: 'chat', name: 'un chat', color: 'orange', pts: [[18, 32], [28, 8], [42, 24], [58, 24], [72, 8], [82, 32], [86, 56], [74, 80], [50, 90], [26, 80], [14, 56]] },
  { id: 'coeur', name: 'un cœur', color: 'rouge', pts: [[50, 90], [30, 72], [15, 54], [10, 36], [16, 20], [32, 12], [50, 28], [68, 12], [84, 20], [90, 36], [85, 54], [70, 72]] },
  { id: 'sapin', name: 'un sapin', color: 'vert', pts: [[50, 6], [70, 32], [60, 32], [78, 56], [64, 56], [88, 80], [60, 80], [60, 95], [40, 95], [40, 80], [12, 80], [36, 56], [22, 56], [40, 32], [30, 32]] },
  { id: 'papillon', name: 'un papillon', color: 'bleu', pts: [[50, 34], [36, 14], [16, 12], [8, 30], [18, 48], [12, 66], [22, 86], [40, 80], [50, 64], [60, 80], [78, 86], [88, 66], [82, 48], [92, 30], [84, 12], [64, 14]] },
  {
    id: 'chateau',
    name: 'un château',
    color: 'violet',
    pts: [[10, 92], [10, 32], [22, 32], [22, 46], [40, 46], [40, 32], [60, 32], [60, 46], [78, 46], [78, 32], [90, 32], [90, 92], [60, 92], [60, 70], [40, 70], [40, 92]],
  },
  { id: 'cerf-volant', name: 'un cerf-volant', color: 'rouge', pts: [[50, 6], [82, 40], [50, 94], [18, 40]] },
  { id: 'diamant', name: 'un diamant', color: 'bleu', pts: [[30, 24], [70, 24], [90, 44], [50, 92], [10, 44]] },
  { id: 'tente', name: 'une tente', color: 'vert', pts: [[8, 86], [50, 12], [92, 86], [64, 86], [50, 58], [36, 86]] },
  { id: 'fleche', name: 'une flèche', color: 'orange', pts: [[8, 38], [52, 38], [52, 14], [92, 50], [52, 86], [52, 62], [8, 62]] },
  { id: 'voiture', name: 'une voiture', color: 'rouge', pts: [[6, 74], [6, 52], [24, 46], [36, 24], [66, 24], [78, 46], [94, 52], [94, 74]] },
  { id: 'cadeau', name: 'un cadeau', color: 'rose', pts: [[16, 92], [16, 42], [38, 42], [26, 16], [50, 32], [74, 16], [62, 42], [84, 42], [84, 92]] },
  { id: 'lune', name: 'une lune', color: 'jaune', pts: [[71, 14], [43, 9], [18, 23], [8, 50], [18, 77], [43, 91], [71, 86], [54, 72], [46, 50], [54, 28]] },
  { id: 'tulipe', name: 'une tulipe', color: 'rose', pts: [[50, 92], [30, 76], [22, 50], [18, 16], [34, 32], [50, 8], [66, 32], [82, 16], [78, 50], [70, 76]] },
  { id: 'pomme', name: 'une pomme', color: 'rouge', pts: [[50, 26], [66, 14], [84, 20], [94, 42], [88, 70], [72, 90], [50, 84], [28, 90], [12, 70], [6, 42], [16, 20], [34, 14]] },
  { id: 'lapin', name: 'un lapin', color: 'marron', pts: [[28, 94], [14, 72], [20, 52], [32, 44], [16, 6], [46, 32], [54, 32], [84, 6], [68, 44], [80, 52], [86, 72], [72, 94]] },
  {
    id: 'avion',
    name: 'un avion',
    color: 'bleu',
    pts: [[50, 4], [58, 16], [62, 34], [94, 52], [94, 66], [62, 58], [62, 80], [74, 88], [74, 96], [50, 94], [26, 96], [26, 88], [38, 80], [38, 58], [6, 66], [6, 52], [38, 34], [42, 16]],
  },
  {
    id: 'robot',
    name: 'un robot',
    color: 'bleu',
    pts: [[28, 24], [40, 24], [40, 8], [60, 8], [60, 24], [72, 24], [72, 44], [92, 44], [92, 72], [72, 72], [72, 96], [60, 96], [60, 80], [40, 80], [40, 96], [28, 96], [28, 72], [8, 72], [8, 44], [28, 44]],
  },
  {
    id: 'dinosaure',
    name: 'un dinosaure',
    color: 'vert',
    pts: [[4, 70], [22, 56], [42, 48], [60, 48], [66, 28], [64, 12], [76, 4], [94, 10], [90, 20], [78, 22], [78, 56], [84, 94], [70, 94], [64, 74], [44, 74], [40, 94], [26, 94], [26, 72]],
  },
  { id: 'eclair', name: 'un éclair', color: 'jaune', pts: [[56, 4], [18, 60], [44, 60], [36, 96], [84, 36], [58, 36], [76, 4]] },
  { id: 'drapeau', name: 'un drapeau', color: 'rouge', pts: [[20, 94], [20, 8], [80, 22], [30, 40], [30, 94]] },
  { id: 'chapeau', name: 'un chapeau', color: 'violet', pts: [[30, 70], [30, 16], [70, 16], [70, 70], [92, 70], [92, 84], [8, 84], [8, 70]] },
  { id: 'tasse', name: 'une tasse', color: 'marron', pts: [[16, 28], [72, 28], [72, 38], [90, 40], [92, 60], [72, 66], [66, 88], [22, 88]] },
  { id: 'cloche', name: 'une cloche', color: 'jaune', pts: [[50, 6], [66, 14], [72, 34], [74, 60], [90, 78], [10, 78], [26, 60], [28, 34], [34, 14]] },
  { id: 'crayon', name: 'un crayon', color: 'orange', pts: [[38, 6], [62, 6], [62, 74], [50, 96], [38, 74]] },
  { id: 'goutte', name: "une goutte d'eau", color: 'bleu', pts: [[50, 4], [66, 30], [78, 52], [76, 74], [62, 90], [38, 90], [24, 74], [22, 52], [34, 30]] },
  { id: 'champignon', name: 'un champignon', color: 'rouge', pts: [[50, 8], [74, 14], [90, 32], [94, 52], [64, 52], [66, 90], [34, 90], [36, 52], [6, 52], [10, 32], [26, 14]] },
  { id: 'sucette', name: 'une sucette', color: 'rose', pts: [[50, 4], [70, 10], [82, 28], [80, 48], [66, 62], [56, 96], [44, 96], [34, 62], [20, 48], [18, 28], [30, 10]] },
  { id: 'bonbon', name: 'un bonbon', color: 'rose', pts: [[6, 26], [30, 38], [40, 28], [60, 28], [70, 38], [94, 26], [94, 74], [70, 62], [60, 72], [40, 72], [30, 62], [6, 74]] },
  { id: 'feuille', name: 'une feuille', color: 'vert', pts: [[14, 90], [16, 58], [26, 36], [44, 20], [66, 10], [92, 8], [88, 34], [78, 58], [60, 76], [38, 86]] },
  { id: 'tortue', name: 'une tortue', color: 'vert', pts: [[6, 68], [16, 42], [36, 28], [60, 28], [78, 40], [94, 40], [96, 56], [82, 60], [80, 70], [68, 84], [56, 70], [40, 70], [28, 84], [18, 70]] },
  { id: 'baleine', name: 'une baleine', color: 'bleu', pts: [[6, 52], [16, 32], [40, 24], [64, 28], [80, 42], [90, 26], [98, 44], [92, 62], [76, 66], [60, 78], [32, 80], [12, 70]] },
  { id: 'oiseau', name: 'un oiseau', color: 'bleu', pts: [[8, 54], [28, 38], [44, 36], [56, 20], [70, 14], [84, 22], [96, 30], [84, 36], [80, 52], [66, 66], [44, 72], [24, 68]] },
  { id: 'nounours', name: 'un nounours', color: 'marron', pts: [[20, 30], [12, 16], [26, 6], [38, 14], [50, 12], [62, 14], [74, 6], [88, 16], [80, 30], [88, 48], [80, 66], [66, 78], [50, 84], [34, 78], [20, 66], [12, 48]] },
  { id: 'souris', name: 'une souris', color: 'violet', pts: [[50, 94], [30, 82], [22, 62], [10, 50], [6, 28], [18, 12], [34, 14], [42, 30], [58, 30], [66, 14], [82, 12], [94, 28], [90, 50], [78, 62], [70, 82]] },
  { id: 'hibou', name: 'un hibou', color: 'violet', pts: [[20, 12], [36, 26], [64, 26], [80, 12], [82, 40], [88, 62], [78, 84], [60, 94], [40, 94], [22, 84], [12, 62], [18, 40]] },
  { id: 'pingouin', name: 'un pingouin', color: 'noir', pts: [[50, 6], [66, 14], [72, 32], [88, 52], [74, 56], [76, 84], [88, 94], [12, 94], [24, 84], [26, 56], [12, 52], [28, 32], [34, 14]] },
  { id: 'ballon', name: 'un ballon', color: 'rouge', pts: [[50, 4], [70, 10], [82, 28], [80, 50], [66, 66], [60, 86], [40, 86], [34, 66], [20, 50], [18, 28], [30, 10]] },
  { id: 'camion', name: 'un camion', color: 'bleu', pts: [[4, 76], [4, 28], [60, 28], [60, 44], [80, 44], [96, 60], [96, 76]] },
  { id: 'train', name: 'un train', color: 'rouge', pts: [[4, 82], [4, 44], [16, 44], [16, 18], [44, 18], [44, 44], [62, 44], [62, 22], [86, 22], [86, 44], [96, 58], [96, 82]] },
  { id: 'tshirt', name: 'un tee-shirt', color: 'vert', pts: [[30, 8], [42, 16], [58, 16], [70, 8], [94, 28], [82, 46], [72, 40], [72, 92], [28, 92], [28, 40], [18, 46], [6, 28]] },
  { id: 'robe', name: 'une robe', color: 'rose', pts: [[36, 6], [64, 6], [62, 22], [70, 40], [92, 92], [8, 92], [30, 40], [38, 22]] },
  { id: 'gateau', name: 'un gâteau', color: 'rose', pts: [[8, 92], [8, 56], [28, 56], [28, 38], [40, 38], [40, 16], [60, 16], [60, 38], [72, 38], [72, 56], [92, 56], [92, 92]] },
  { id: 'sablier', name: 'un sablier', color: 'orange', pts: [[14, 4], [86, 4], [86, 16], [64, 50], [86, 84], [86, 96], [14, 96], [14, 84], [36, 50], [14, 16]] },
  {
    id: 'soleil',
    name: 'un soleil',
    color: 'jaune',
    pts: Array.from({ length: 16 }, (_, k) => {
      const r = k % 2 ? 30 : 46
      const a = (k * Math.PI) / 8 - Math.PI / 2
      return [Math.round(50 + r * Math.cos(a)), Math.round(50 + r * Math.sin(a))]
    }),
  },
  { id: 'nuage', name: 'un nuage', color: 'bleu', pts: [[14, 72], [6, 56], [14, 42], [30, 38], [36, 22], [52, 16], [68, 24], [74, 38], [88, 40], [96, 56], [88, 72]] },
  { id: 'montagne', name: 'une montagne', color: 'vert', pts: [[4, 90], [30, 40], [42, 54], [60, 12], [96, 90]] },
  { id: 'igloo', name: 'un igloo', color: 'bleu', pts: [[6, 84], [10, 58], [24, 36], [50, 24], [76, 36], [90, 58], [94, 84], [62, 84], [62, 64], [38, 64], [38, 84]] },
  { id: 'bonhomme', name: 'un bonhomme de neige', color: 'bleu', pts: [[50, 6], [62, 12], [66, 24], [62, 36], [74, 46], [82, 64], [74, 82], [50, 94], [26, 82], [18, 64], [26, 46], [38, 36], [34, 24], [38, 12]] },
  { id: 'poire', name: 'une poire', color: 'jaune', pts: [[50, 6], [60, 14], [62, 30], [76, 48], [82, 70], [70, 90], [50, 96], [30, 90], [18, 70], [24, 48], [38, 30], [40, 14]] },
  { id: 'banane', name: 'une banane', color: 'jaune', pts: [[8, 18], [20, 14], [24, 38], [40, 60], [64, 72], [90, 70], [94, 80], [72, 94], [44, 90], [22, 72], [10, 46]] },
  { id: 'carotte', name: 'une carotte', color: 'orange', pts: [[50, 96], [26, 40], [30, 12], [50, 30], [70, 12], [74, 40]] },
  { id: 'chien', name: 'un chien', color: 'marron', pts: [[22, 20], [38, 14], [62, 14], [78, 20], [92, 44], [86, 62], [76, 54], [74, 74], [62, 90], [38, 90], [26, 74], [24, 54], [14, 62], [8, 44]] },
  { id: 'renard', name: 'un renard', color: 'orange', pts: [[8, 10], [36, 30], [64, 30], [92, 10], [84, 46], [66, 74], [50, 90], [34, 74], [16, 46]] },
  { id: 'grenouille', name: 'une grenouille', color: 'vert', pts: [[14, 40], [16, 20], [32, 12], [44, 22], [56, 22], [68, 12], [84, 20], [86, 40], [94, 62], [80, 82], [50, 90], [20, 82], [6, 62]] },
  { id: 'coccinelle', name: 'une coccinelle', color: 'rouge', pts: [[50, 6], [64, 12], [66, 24], [80, 34], [90, 56], [82, 80], [60, 94], [40, 94], [18, 80], [10, 56], [20, 34], [34, 24], [36, 12]] },
]
