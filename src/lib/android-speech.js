// Adaptation des événements du moteur Android à ceux utilisés par les jeux.
export function androidSpeech(tts) {
  let voices = []
  let current = null
  const pending = []

  // Android initialise le moteur de manière asynchrone au lancement, parfois lentement :
  // on cherche les voix souvent au début, puis toutes les deux secondes pendant deux minutes.
  async function load() {
    for (let attempt = 0; attempt < 70; attempt++) {
      try {
        const result = await tts.getSupportedVoices()
        if (result.voices.length) {
          voices = result.voices.map((v, index) => ({ ...v, index }))
          return
        }
      } catch {
        // Le service peut encore être en cours de connexion.
      }
      await new Promise((resolve) => setTimeout(resolve, attempt < 10 ? 150 : 2000))
    }
  }
  const ready = load()
  // Sans voix trouvée après trois secondes, on tente quand même de parler.
  const started = Promise.race([ready, new Promise((resolve) => setTimeout(resolve, 3000))])
  tts.addListener('onRangeStart', ({ start }) => current?.onboundary({ charIndex: start, name: 'word' }))

  async function next() {
    await started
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
      for (const u of pending.splice(0)) u.onerror({ error: 'canceled' })
      if (!current) return
      const previous = current
      current = null
      previous.onerror({ error: 'canceled' })
      tts.stop().catch(() => {})
    },
    // Le délai ne court qu'à partir de onstart : la phrase est donc toujours celle en cours.
    expire(u) {
      if (current !== u) return
      current = null
      tts.stop().catch(() => {})
      u.onerror({ error: 'synthesis-failed' })
      next()
    },
    speak(u) {
      pending.push(u)
      next()
    },
  }
}
