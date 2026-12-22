import { it, expect } from 'vitest'
import { board } from '../src/games/gs/robot.js'

it('chaque terrain possède un trajet possible sans traverser un obstacle', () => {
  for (let l = 1; l <= 10; l++)
    for (let i = 0; i < 30; i++) {
      const { size, start, end, route, walls } = board(l)
      let pos = start
      for (const step of route) {
        const prev = pos
        pos += { '⬆️': -size, '⬇️': size, '⬅️': -1, '➡️': 1 }[step]
        expect(pos).toBeGreaterThanOrEqual(0)
        expect(pos).toBeLessThan(size * size)
        expect(Math.abs((pos % size) - (prev % size))).toBeLessThanOrEqual(1)
        expect(walls).not.toContain(pos)
      }
      expect(pos).toBe(end)
    }
})
