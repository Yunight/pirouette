// Icônes de l'interface : Phosphor (https://phosphoricons.com, licence MIT), version « pleine »
// ou « grasse », bien lisible pour un enfant. Elles passent par le plugin Iconify de Tailwind :
// seules les icônes écrites ci-dessous entrent dans le CSS, et elles prennent la couleur du texte.
// Les émojis restent pour les dessins (animaux, fruits, autocollants…) : ce sont des images, pas des boutons.

const ICONS = {
  back: 'icon-[ph--arrow-left-bold]',
  home: 'icon-[ph--house-fill]',
  sound: 'icon-[ph--speaker-high-fill]',
  replay: 'icon-[ph--arrow-counter-clockwise-bold]',
  games: 'icon-[ph--squares-four-fill]',
  undo: 'icon-[ph--arrow-u-up-left-bold]',
  eraser: 'icon-[ph--eraser-fill]',
  trash: 'icon-[ph--trash-fill]',
  check: 'icon-[ph--check-fat-fill]',
  gear: 'icon-[ph--gear-six-fill]',
  play: 'icon-[ph--play-fill]',
  stop: 'icon-[ph--stop-fill]',
  music: 'icon-[ph--music-notes-fill]',
  star: 'icon-[ph--star-fill]',
  sticker: 'icon-[ph--sticker-fill]',
  user: 'icon-[ph--user-circle-fill]',
  controller: 'icon-[ph--game-controller-fill]',
  steps: 'icon-[ph--steps-fill]',
  rocket: 'icon-[ph--rocket-launch-fill]',
  hand: 'icon-[ph--hand-pointing-fill]',
  target: 'icon-[ph--target-fill]',
  broom: 'icon-[ph--broom-fill]',
  bulb: 'icon-[ph--lightbulb-fill]',
  chat: 'icon-[ph--chat-circle-dots-fill]',
  tablet: 'icon-[ph--device-tablet-fill]',
  palette: 'icon-[ph--palette-fill]',
  plus: 'icon-[ph--plus-bold]',
  minus: 'icon-[ph--minus-bold]',
  flip: 'icon-[ph--arrows-left-right-bold]',
  lantern: 'icon-[ph--lamp-pendant-fill]',
}

/** Une icône décorative (le bouton qui la contient porte déjà un nom pour les lecteurs d'écran). */
export function icon(name, cls = '') {
  return `<span class="${ICONS[name]} ico ${cls}" aria-hidden="true"></span>`
}
