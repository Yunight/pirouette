// Adaptation des événements du moteur Android à ceux utilisés par les jeux.
export function androidSpeech(tts) {
  let voices = []
  let current = null
  const pending = []

  // Android initialise le moteur de manière asynchrone au lancement.
  async function load() {
    for (let attempt = 0; attempt < 10; attempt++) {
      try {
        const result = await tts.getSupportedVoices()
        if (result.voices.length) {
          voices = result.voices.map((v, index) => ({ ...v, index }))
          return
        }
      } catch {
        // Le service peut encore être en cours de connexion.
      }
      await new Promise((resolve) => setTimeout(resolve, 150))
    }
  }
  const ready = load()
  tts.addListener('onRangeStart', ({ start }) => current?.onboundary({ charIndex: start, name: 'word' }))

  async function next() {
    await ready
    if (current || !pending.length) return
    const u = pending.shift()
    current = u
    u.onstart()
    try {
      await tts.speak({
        text: u.text, lang: u.lang, rate: u.rate, pitch: u.pitch,
        voice: u.voice?.index ?? -1,
      })
      if (current === u) u.onend()
    } catch {
      if (current === u) u.onerror({ error: 'synthesis-failed' })
    } finally {
      if (current === u) {
        current = null
        next()
      }
    }
  }

  return {
    getVoices: () => voices,
    addEventListener: (_, fn) => ready.then(fn),
    cancel() {
      // Le plugin ne termine pas les promesses des phrases interrompues.
      for (const u of pending.splice(0)) u.onerror({ error: 'canceled' })
      if (!current) return
      const previous = current
      current = null
      previous.onerror({ error: 'canceled' })
      tts.stop().catch(() => {})
    },
    expire(u) {
      if (current === u) {
        current = null
        tts.stop().catch(() => {})
        next()
      } else {
        const index = pending.indexOf(u)
        if (index >= 0) pending.splice(index, 1)
      }
      u.onerror({ error: 'synthesis-failed' })
    },
    speak(u) {
      pending.push(u)
      next()
    },
  }
}
