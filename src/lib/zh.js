// Faire dire un mot chinois : par la voix enregistrée, sinon par la voix chinoise de l'appareil si elle existe,
// sinon par sa voix française avec une prononciation approchée.
import { hasChineseVoice, say, speechAvailable } from './speech.js'
import { store } from './store.js'

export const ZH_RATE = 0.7

export function sayZh(item, { interrupt = true } = {}) {
  if (!item) return Promise.resolve(false)
  const byDevice = () =>
    hasChineseVoice()
      ? say(item.zh, { lang: 'zh', rate: ZH_RATE, interrupt, recorded: false })
      : say(item.approx, { rate: 0.8, interrupt, recorded: false })
  return say(item.zh, { lang: 'zh', interrupt, byDevice })
}

/** Une phrase en français, puis le mot chinois juste après (si la phrase n'a pas été coupée). */
export async function sayFrZh(fr, item, opts = {}) {
  if (fr) {
    const ended = await say(fr, opts)
    if (!ended) return false
  }
  return sayZh(item, { interrupt: !fr && opts.interrupt !== false })
}

/** Vrai quand les parents ont choisi la voix de l'appareil et que la chinoise manque : la prononciation n'est alors qu'approchée. */
export const zhApproximate = () => !store.state.settings.recordedVoice && speechAvailable() && !hasChineseVoice()
