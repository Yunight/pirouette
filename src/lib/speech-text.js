// Le texte tel que la voix doit le lire. À part de speech.js pour servir aussi à scripts/voix/, sans navigateur.

// Les émojis seraient lus en toutes lettres (« visage souriant ») : on les retire.
// biome-ignore lint/suspicious/noMisleadingCharacterClass: chaque caractère est retiré séparément, exprès.
const EMOJI = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{FE0F}\u{200D}\u{20E3}]/gu

/**
 * Des mots que la voix française lit mal : on les réécrit comme ils se disent.
 * « Pokémon » se dit comme « anémone », pas « pokémon » comme « bonbon ».
 * Pas de « -onne » : certaines voix le lisent « -onnet ».
 */
const SAY_AS = [[/pokémons?\b/gi, 'Pokémone']]

/**
 * « plus » se dit « plusse » quand il ajoute : « 2 plus 3 », « 3 de plus », « le plus de pommes »,
 * « c'est plus que 5 ». Il se dit « plu » devant un adjectif (« le plus grand », « plus lourde que »)
 * et dans « il n'y a plus ». La voix dit toujours « plu » : on lui écrit « plusse » quand il le faut.
 */
export function sayPlus(text) {
  return text.replace(/\bplus\b/gi, (word, i, s) => {
    const before = s.slice(0, i)
    const after = s.slice(i + word.length)
    const plusse = `${word[0]}lusse`
    // « il n'y a plus que 3 », « on ne voit plus » : la négation garde « plu ».
    if (/\bn['’]\S*(\s+\S+){0,2}\s*$/i.test(before) || /\bne\s+(\S+\s+){0,2}$/i.test(before)) return word
    // 2 plus 3, 4 pommes plus une pomme, 5 plus combien ?
    if (/^\s*(\d|un\b|une\b|combien\b|zéro\b|deux\b|trois\b|quatre\b|cinq\b|six\b|sept\b|huit\b|neuf\b|dix\b)/i.test(after)) return plusse
    // 3 de plus, combien de morceaux de plus (mais « de plus en plus »).
    if (/\bde\s+$/i.test(before) && !/^\s+en\b/i.test(after)) return plusse
    // le plus de pommes, c'est le plus !
    if (/\ble\s+$/i.test(before) && /^\s*(de\b|d['’]|[!?.,;:|)]|$)/i.test(after)) return plusse
    // c'est plus que 5, plus qu'avant
    if (/^\s+qu(e\b|['’])/i.test(after)) return plusse
    // en plus !
    if (/\ben\s+$/i.test(before) && !/\bplus\s+en\s+$/i.test(before) && /^\s*([!?.,;:|]|$)/.test(after)) return plusse
    return word
  })
}

export function cleanForSpeech(text) {
  let out = String(text ?? '').replace(EMOJI, '')
  for (const [re, said] of SAY_AS) out = out.replace(re, said)
  out = sayPlus(out)
  return out.replace(/\s+/g, ' ').trim()
}

/**
 * Marque d'un petit silence dans une phrase : « Par quelle lettre commence le mot | tortue ? ».
 * L'enfant a le temps d'écouter la question avant le mot important. Sert aussi de « blanc »
 * à la place d'une lettre ou d'un nombre caché (« a, bé, |, dé »).
 */
export const PAUSE = '|'
export const PAUSE_MS = 600

/** Les morceaux d'une phrase, entre les silences (un morceau vide = un silence de plus). */
export function splitPauses(text) {
  const parts = String(text ?? '')
    .split(PAUSE)
    .map((p) => (cleanForSpeech(p) ? p.replace(/^[\s,;:.]+/, '').trim() : ''))
  while (parts.length > 1 && !parts.at(-1)) parts.pop()
  return parts
}
