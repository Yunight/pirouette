import { concept } from '../lib/review.js'
// La prochaine question d'une partie : jamais celle qu'on vient de faire.
const TRIES = 30

/**
 * Tire une question que l'enfant n'a pas vue récemment (ctx.recent : les 4 dernières, la plus récente d'abord).
 * Si le niveau a moins de 5 questions différentes, on repose celle qui date le plus.
 * Les jeux peuvent varier leurs tirages eux-mêmes ; ici, c'est la garantie commune à tous.
 */
export function nextQuestion(game, level, ctx, target = null) {
  const keyOf = (q) => q.key ?? q.answer
  let fallback
  let chosen
  let age = -1
  for (let i = 0; i < TRIES; i++) {
    const q = game.makeQuestion(level, ctx)
    const seen = ctx.recent.indexOf(keyOf(q))
    if (seen === -1) {
      if (target != null && concept(game.id, q) !== target) {
        fallback ??= q
        continue
      }
      fallback = null
      chosen = q
      break
    }
    if (seen > age) {
      chosen = q
      age = seen
    }
  }
  chosen = fallback ?? chosen
  ctx.recent = [keyOf(chosen), ...ctx.recent].slice(0, 4)
  return chosen
}
