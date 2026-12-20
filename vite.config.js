import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { offline } from './scripts/offline-plugin.mjs'
import { fluentEmoji } from './scripts/emoji-plugin.mjs'

export default defineConfig({
  // Chemins relatifs : l'appli fonctionne aussi depuis un sous-dossier ou un hébergement statique.
  base: './',
  plugins: [tailwindcss(), fluentEmoji(), offline()],
  test: {
    environment: 'node',
  },
})
