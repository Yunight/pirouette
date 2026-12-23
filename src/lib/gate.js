// Ce code local sépare les réglages des jeux. Il est commun aux profils de l’appareil
// et reste hors des sauvegardes de progression. L’accès se referme à chaque sortie.
const KEY = 'pirouette:parents-code'
let unlocked = false

export const validParentsCode = (code) => typeof code === 'string' && /^[0-9]{4}$/.test(code)
export const currentRecoveryYear = (year) => year === String(new Date().getFullYear())
export const parentsUnlocked = () => unlocked
export const lockParents = () => { unlocked = false }

function savedCode() {
  const code = localStorage.getItem(KEY)
  return code !== null && validParentsCode(code) ? code : null
}

export const hasParentsCode = () => savedCode() !== null

export function enterParents(code) {
  unlocked = validParentsCode(code) && code === savedCode()
  return unlocked
}

export function setParentsCode(code, recoveryYear) {
  if (!validParentsCode(code)) return false
  if (hasParentsCode() && !currentRecoveryYear(recoveryYear)) return false
  localStorage.setItem(KEY, code)
  unlocked = true
  return true
}
