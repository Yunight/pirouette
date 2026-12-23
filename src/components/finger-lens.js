export function fingerLens(board) {
  // Hors du conteneur animé pour conserver les coordonnées du doigt dans la fenêtre.
  const lens = document.createElementNS(board.namespaceURI, 'svg')
  lens.setAttribute('class', 'pen-lens')
  lens.setAttribute('aria-hidden', 'true')
  lens.innerHTML = '<use href="#pen-layer"/><circle r="3" fill="#6244bd" stroke="white" stroke-width="1"/>'
  const cursor = lens.querySelector('circle')
  // Le côté choisi vaut pour tout le trait : la loupe ne saute pas pendant que l'enfant trace.
  let side = null
  // Mesurés une fois par trait : la feuille ne bouge pas sous le doigt, et mesurer à chaque
  // mouvement oblige la tablette à refaire toute la mise en page.
  let scale = 1
  let paper = null
  const observer = new MutationObserver(() => {
    if (!board.isConnected) hide()
  })
  function hide() {
    observer.disconnect()
    side = null
    paper = null
    lens.remove()
  }
  function show(e, point, target = point) {
    if (e.pointerType !== 'touch') return
    if (!paper) {
      scale = board.getScreenCTM().a
      paper = board.getBoundingClientRect()
    }
    const size = Math.min(148, innerWidth * 0.4, innerHeight * 0.4)
    const span = Math.min(74, size / (scale * 1.4))
    lens.setAttribute('viewBox', [target.x - span / 2, target.y - span / 2, span, span].join(' '))
    cursor.setAttribute('cx', point.x)
    cursor.setAttribute('cy', point.y)
    // Le haut de la feuille reste presque toujours vide, d'où la marge de 10 %.
    side ??= paper.top + paper.height * 0.1 >= size + 44 ? 'above' : 'left'
    if (side === 'above' && e.clientY < size + 24) side = 'left'
    // À gauche, la loupe couvre ce qui est déjà tracé et laisse voir la suite.
    if (side === 'left' && e.clientX < size + 40) side = 'right'
    if (side === 'right' && e.clientX > innerWidth - size - 40) side = 'left'
    const x = { above: e.clientX - size / 2, left: e.clientX - size - 42, right: e.clientX + 42 }[side]
    const y = side === 'above' ? e.clientY - size - 40 : e.clientY - size / 2
    const clamp = (v, max) => Math.max(4, Math.min(v, max - size - 4))
    lens.style.width = lens.style.height = size + 'px'
    lens.style.transform = 'translate(' + clamp(x, innerWidth) + 'px,' + clamp(y, innerHeight) + 'px)'
    if (!lens.isConnected) {
      document.body.append(lens)
      observer.observe(document.getElementById('app'), { childList: true, subtree: true })
    }
  }
  return { show, hide }
}
