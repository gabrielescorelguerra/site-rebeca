// Letras como constelações: linhas entre estrelas numa grade de 2 x 4.
const L = { A: '04 02 10 22 24|03 23', B: '04 00 11 02 13 04', C: '20 10 01 03 14 24', D: '04 00 10 21 23 14 04', E: '20 00 04 24|02 12', F: '20 00 04|02 12', G: '20 10 01 03 14 23 22 12', H: '00 04|20 24|02 22', I: '10 14', J: '20 23 14 03', K: '00 04|20 02 24', L: '00 04 24', M: '04 00 12 20 24', N: '04 00 24 20', O: '10 01 03 14 23 21 10', P: '04 00 20 22 02', Q: '10 01 03 14 23 21 10|13 24', R: '04 00 20 22 02 24', S: '20 00 02 22 24 04', T: '00 20|10 14', U: '00 03 14 23 20', V: '00 14 20', W: '00 04 12 24 20', X: '00 24|20 04', Y: '00 12 20|12 14', Z: '00 20 04 24' }
export const cleanInitials = value => String(value ?? '').normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)
export function constellation(text) {
  const lines = [], stars = new Map()
  cleanInitials(text).split('').forEach((letter, index) => {
    for (const part of L[letter].split('|')) {
      const points = part.split(' ').map(([x, y]) => [Number(x) + index * 3.4 + ((Number(y) * 7 + Number(x) * 5) % 3) * 0.08, Number(y) + ((Number(x) * 3 + Number(y)) % 3) * 0.09])
      points.forEach(point => stars.set(point.join(), point)); lines.push(points)
    }
  })
  const count = cleanInitials(text).length
  return { lines, stars: [...stars.values()], width: Math.max(0, count * 3.4 - 1.4) }
}
