import { beforeEach, expect, it, vi } from 'vitest'

const tts = vi.hoisted(() => ({
  getSupportedVoices: vi.fn(),
  addListener: vi.fn(),
  speak: vi.fn(),
  stop: vi.fn(),
}))
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => 'android' },
  registerPlugin: (name) => name === 'TextToSpeech' && tts,
}))

beforeEach(() => {
  vi.resetModules()
  vi.resetAllMocks()
  tts.getSupportedVoices.mockResolvedValue({ voices: [
    { name: 'Mandarin', voiceURI: 'zh', lang: 'zh-CN', localService: true },
    { name: 'Google', voiceURI: 'fr-network', lang: 'fr-FR', localService: false },
    { name: 'Français', voiceURI: 'fr-local', lang: 'fr-FR', localService: true },
    { name: 'English', voiceURI: 'en-local', lang: 'en-GB', localService: true },
  ] })
  tts.speak.mockResolvedValue()
  tts.stop.mockResolvedValue()
})

it('lit sans Web Speech et conserve les indices Android après le tri des voix', async () => {
  const { say, hasChineseVoice } = await import('../src/lib/speech.js')
  await vi.waitFor(() => expect(hasChineseVoice()).toBe(true))
  expect(await say('Bonjour', { rate: 0.8 })).toBe(true)
  expect(tts.speak).toHaveBeenCalledWith(expect.objectContaining({ text: 'Bonjour', lang: 'fr-FR', voice: 2, rate: 0.8 }))
  expect(await say('Find a dog.', { lang: 'en' })).toBe(true)
  expect(tts.speak).toHaveBeenLastCalledWith(expect.objectContaining({ text: 'Find a dog.', lang: 'en-GB', voice: 3 }))
  const { sayZh } = await import('../src/lib/zh.js')
  expect(await sayZh({ zh: '你好', approx: 'ni hao' })).toBe(true)
  expect(tts.speak).toHaveBeenLastCalledWith(expect.objectContaining({ text: '你好', lang: 'zh-CN', voice: 0 }))
})

it('annule aussi les phrases en attente au changement d’écran', async () => {
  const { say, stopSpeech } = await import('../src/lib/speech.js')
  tts.speak.mockImplementationOnce(() => new Promise(() => {}))
  const first = say('Bonjour')
  const second = say('Suite', { interrupt: false })
  await vi.waitFor(() => expect(tts.speak).toHaveBeenCalledTimes(1))
  stopSpeech()
  expect(await Promise.all([first, second])).toEqual([false, false])
  expect(tts.stop).toHaveBeenCalledOnce()
  expect(await say('Bienvenue')).toBe(true)
})

it('attend le démarrage du moteur et signale un échec de lecture', async () => {
  tts.getSupportedVoices.mockResolvedValueOnce({ voices: [] })
  tts.speak.mockRejectedValueOnce(new Error('Langue absente'))
  const { say } = await import('../src/lib/speech.js')
  expect(await say('Bonjour')).toBe(false)
  expect(tts.getSupportedVoices).toHaveBeenCalledTimes(2)
})

it('ne coupe pas une phrase qui attend la fin d’une longue phrase', async () => {
  vi.useFakeTimers()
  try {
    const { say } = await import('../src/lib/speech.js')
    let endFirst
    tts.speak.mockImplementationOnce(() => new Promise((resolve) => (endFirst = resolve)))
    const first = say('Une très longue phrase qui dure bien plus de huit secondes à dire.')
    const second = say('Suite', { interrupt: false })
    await vi.advanceTimersByTimeAsync(8000)
    expect(tts.speak).toHaveBeenCalledTimes(1)
    endFirst()
    await vi.advanceTimersByTimeAsync(0)
    expect(tts.speak).toHaveBeenLastCalledWith(expect.objectContaining({ text: 'Suite' }))
    expect(await Promise.all([first, second])).toEqual([true, true])
  } finally {
    vi.useRealTimers()
  }
})

it('passe à la phrase suivante si le moteur ne répond plus', async () => {
  vi.useFakeTimers()
  try {
    const { say } = await import('../src/lib/speech.js')
    tts.speak.mockImplementationOnce(() => new Promise(() => {}))
    const first = say('Bonjour')
    const second = say('Suite', { interrupt: false })
    await vi.advanceTimersByTimeAsync(10000)
    expect(tts.stop).toHaveBeenCalledOnce()
    expect(await Promise.all([first, second])).toEqual([false, true])
  } finally {
    vi.useRealTimers()
  }
})

it('retrouve les voix d’un moteur lent sans bloquer la première phrase', async () => {
  vi.useFakeTimers()
  try {
    const { voices } = await tts.getSupportedVoices()
    tts.getSupportedVoices.mockResolvedValue({ voices: [] })
    const { say, hasChineseVoice } = await import('../src/lib/speech.js')
    const first = say('Bonjour')
    await vi.advanceTimersByTimeAsync(5000)
    expect(await first).toBe(true)
    expect(hasChineseVoice()).toBe(false)
    tts.getSupportedVoices.mockResolvedValue({ voices })
    await vi.advanceTimersByTimeAsync(2000)
    expect(hasChineseVoice()).toBe(true)
  } finally {
    vi.useRealTimers()
  }
})
