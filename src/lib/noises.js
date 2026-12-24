// Les vrais bruits du Loto sonore : un petit fichier par bruit, chargé au premier toucher.
import { playClip } from './clips.js'
import { audioContext } from './sound.js'

const urls = import.meta.glob('../data/bruits/*.mp3', { eager: true, import: 'default', query: '?url' })
const sounds = new Map()

/** Joue un bruit, coupé dès que Pirouette parle. Renvoie false tout de suite s'il ne peut pas être joué. */
export async function playNoise(id) {
  const ctx = audioContext()
  if (!ctx) return false
  try {
    if (!sounds.has(id)) {
      const r = await fetch(urls[`../data/bruits/${id}.mp3`])
      if (!r.ok) throw new Error(`bruit : ${r.status}`)
      sounds.set(id, await ctx.decodeAudioData(await r.arrayBuffer()))
    }
    if (ctx.state !== 'running') return false
    playClip(sounds.get(id))
    return true
  } catch (e) {
    console.warn(e)
    return false
  }
}
