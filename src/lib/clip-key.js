// À part de clips.js pour que scripts/voix/morceaux.mjs puisse s'en servir sans navigateur.
/** « Bravo ! » et « bravo, » désignent le même morceau. */
export const clipKey = (text) =>
  text
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/\s*[.!?…:,]+(\s+|$)/g, ', ')
    .replace(/[,\s]+$/, '')
    .trim()
