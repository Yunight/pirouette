import { renderWriting } from './ecriture.js'
// Les écrans « studio » : chaque activité de l'atelier et de la découverte du chinois a le sien.
import { store } from '../../lib/store.js'
import { renderColoring } from './coloriage.js'
import { renderPuzzle } from './puzzle.js'
import { renderMemory } from './memory.js'
import { renderDots } from './relie-points.js'
import { renderDrawing } from './dessin.js'
import { renderDecor } from './decor.js'
import { renderPiano } from './piano.js'
import { renderZhDiscovery } from './zh-decouverte.js'

export const STUDIO_VIEWS = {
  ecriture: renderWriting,
  coloriage: (app, game) => renderColoring(app, game, { mode: 'libre' }),
  'coloriage-magique': (app, game) => renderColoring(app, game, { mode: 'magique' }),
  'zh-coloriage': (app, game) => renderColoring(app, game, { mode: 'zh' }),
  puzzle: renderPuzzle,
  memory: renderMemory,
  'relie-points': renderDots,
  dessin: renderDrawing,
  rosace: renderDrawing,
  decor: renderDecor,
  piano: renderPiano,
  'zh-nombres': renderZhDiscovery,
  'zh-couleurs': renderZhDiscovery,
}

export function renderStudio(app, game) {
  const view = STUDIO_VIEWS[game.id]
  if (!view) {
    location.hash = `#/monde/${menuOf(game)}`
    return
  }
  store.touch(game.id)
  return view(app, game)
}
