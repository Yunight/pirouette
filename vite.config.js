import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { offline } from './scripts/offline-plugin.mjs'

export default defineConfig({
  // Chemins relatifs : l'appli fonctionne aussi depuis un sous-dossier ou un hébergement statique.
  base: './',
  plugins: [tailwindcss(), offline()],
  test: {
    environment: 'node',
  },
})
