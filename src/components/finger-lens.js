export function fingerLens(board) {
  // Hors du conteneur animé pour conserver les coordonnées du doigt dans la fenêtre.
  const lens = document.createElementNS(board.namespaceURI, 'svg')
  lens.setAttribute('class', 'pen-lens')
  lens.setAttribute('aria-hidden', 'true')
  lens.innerHTML = '<use href="#pen-layer"/><circle r="3" fill="#6244bd" stroke="white" stroke-width="1"/>'
  const cursor = lens.querySelector('circle')
  const observer = new MutationObserver(() => {
    if (!board.isConnected) hide()
  })
  function hide() {
    observer.disconnect()
    lens.remove()
  }
  function show(e, point, target = point) {
    if (e.pointerType !== 'touch') return
    const scale = board.getScreenCTM().a
    const size = Math.min(148, innerWidth * 0.4, innerHeight * 0.4)
    const span = Math.min(74, size / (scale * 1.4))
    lens.setAttribute('viewBox', [target.x - span / 2, target.y - span / 2, span, span].join(' '))
    cursor.setAttribute('cx', point.x)
    cursor.setAttribute('cy', point.y)
    const above = e.clientY >= size + 44
    const x = above ? e.clientX - size / 2 : e.clientX + (e.clientX < innerWidth / 2 ? 42 : -size - 42)
    const y = above ? e.clientY - size - 40 : e.clientY - size / 2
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
