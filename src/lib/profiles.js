// Le profil d'origine conserve toutes ses clés. Chaque onglet garde son profil
// jusqu'au prochain choix explicite pour éviter d'écrire chez un autre enfant.
const ACTIVE = 'pirouette:active'
const IDS = 'pirouette:profiles'
export function profileIds() {
  try {
    const ids = JSON.parse(globalThis.localStorage?.getItem(IDS) ?? '[]')
    return ['', ...ids.filter((id) => typeof id === 'string' && /^[a-z0-9-]+$/.test(id))]
  } catch {
    return ['']
  }
}
function initial() {
  try {
    const id = globalThis.localStorage?.getItem(ACTIVE)
    return profileIds().includes(id) ? id : ''
  } catch {
    return ''
  }
}
export const activeId = initial()
export const scoped = (key, id = activeId) => (id ? key + ':' + id : key)
export function addProfile(name, avatar) {
  const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
  const ids = profileIds().slice(1)
  localStorage.setItem(scoped('pirouette:v1', id), JSON.stringify({ profile: { name, avatar, skipped: true } }))
  try {
    localStorage.setItem(IDS, JSON.stringify([...ids, id]))
  } catch (e) {
    localStorage.removeItem(scoped('pirouette:v1', id))
    throw e
  }
  return id
}
export function selectProfile(id) {
  if (!profileIds().includes(id)) return
  localStorage.setItem(ACTIVE, id)
  history.replaceState(null, '', '#/')
  location.reload()
}
export function profileName(id) {
  try {
    return JSON.parse(localStorage.getItem(scoped('pirouette:v1', id)))?.profile?.name || 'Premier profil'
  } catch {
    return 'Profil indisponible'
  }
}
