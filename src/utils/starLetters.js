// Letras como constelações: traços entre estrelas (x de 0 a 2, y de 0 a 4), com as curvas em mais pontos.
const L = {
  A: [[0, 4, 0.45, 2.5, 1, 0, 1.55, 2.5, 2, 4], [0.45, 2.5, 1.55, 2.5]], B: [[0, 4, 0, 2, 0, 0, 1.2, 0.2, 1.5, 1.1, 0, 2, 1.5, 2.2, 1.9, 3.1, 1.3, 3.9, 0, 4]], C: [[2, 0.7, 1.1, 0, 0.2, 0.9, 0, 2.2, 0.4, 3.5, 1.3, 4, 2, 3.4]], D: [[0, 4, 0, 0, 1.2, 0.3, 1.9, 1.5, 1.8, 2.9, 1, 3.8, 0, 4]],
  E: [[1.9, 0, 0, 0, 0, 2, 0, 4, 1.9, 4], [0, 2, 1.4, 1.9]], F: [[1.9, 0, 0, 0, 0, 2, 0, 4], [0, 2, 1.4, 1.9]], G: [[2, 0.75, 1.15, 0, 0.25, 0.8, 0, 2.1, 0.35, 3.4, 1.25, 4, 2, 3.3, 2, 2.2, 1.15, 2.25]], H: [[0, 0, 0, 2, 0, 4], [1.9, 0, 1.9, 2, 1.9, 4], [0, 2, 1.9, 2]],
  I: [[1, 0, 1, 2, 1, 4]], J: [[1.6, 0, 1.6, 3, 0.9, 4, 0, 3.3]], K: [[0, 0, 0, 2.2, 0, 4], [1.8, 0, 0, 2.2, 1.9, 4]], L: [[0, 0, 0, 2, 0, 4, 1.8, 4]], M: [[0, 4, 0.15, 0, 1, 2.3, 1.85, 0, 2, 4]], N: [[0, 4, 0, 0, 1.9, 4, 1.9, 0]],
  O: [[1, 0, 0.15, 0.9, 0, 2.4, 0.9, 4, 1.8, 3.1, 1.95, 1.5, 1, 0]], P: [[0, 4, 0, 2.2, 0, 0, 1.4, 0.1, 1.9, 1.1, 1.3, 2.1, 0, 2.2]], Q: [[1, 0, 0.15, 0.9, 0, 2.4, 0.9, 4, 1.8, 3.1, 1.95, 1.5, 1, 0], [1.2, 2.9, 2.2, 4.2]], R: [[0, 4, 0, 2.1, 0, 0, 1.35, 0.1, 1.85, 1, 1.3, 1.95, 0, 2.1], [0.75, 2.05, 1.3, 3, 2.05, 4]],
  S: [[1.9, 0.6, 1, 0, 0.1, 0.8, 0.6, 1.8, 1.6, 2.3, 1.9, 3.2, 1, 4, 0, 3.4]], T: [[0, 0, 1, 0, 2, 0], [1, 0, 1, 2, 1, 4]], U: [[0, 0, 0, 2.6, 0.9, 4, 1.8, 2.8, 1.9, 0]], V: [[0, 0, 0.55, 2.2, 1, 4, 1.5, 2.2, 2, 0]], W: [[0, 0, 0.45, 4, 1, 1.7, 1.55, 4, 2, 0]], X: [[0, 0, 1, 2, 2, 4], [2, 0, 1, 2, 0, 4]], Y: [[0, 0, 1, 2, 2, 0], [1, 2, 1, 4]], Z: [[0, 0, 1.9, 0, 0, 4, 2, 4]],
}
const HEART = [[1.1, 3.6, 0.35, 2.7, 0.1, 1.9, 0.6, 1.35, 1.1, 1.95, 1.6, 1.35, 2.1, 1.9, 1.85, 2.7, 1.1, 3.6]]
export const cleanInitials = value => String(value ?? '').normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)
// Duas iniciais ganham um coração no meio. Cada traço é encurtado para não encostar na estrela.
export function constellation(text) {
  const letters = cleanInitials(text).split(''), parts = letters.length === 2 ? [L[letters[0]], HEART, L[letters[1]]] : letters.map(letter => L[letter])
  const step = letters.length === 2 ? 2.75 : 3.1, lines = [], stars = new Map()
  parts.forEach((strokes, index) => strokes.forEach(flat => {
    const points = []
    for (let i = 0; i < flat.length; i += 2) points.push([flat[i] + index * step, flat[i + 1]])
    points.forEach((point, i) => { const id = point.map(v => v.toFixed(2)).join(); if (!stars.has(id)) stars.set(id, { x: point[0], y: point[1], big: i === 0 || i === points.length - 1 || (i * 5 + index) % 4 === 0, heart: strokes === HEART }) })
    for (let i = 1; i < points.length; i++) {
      const [[x1, y1], [x2, y2]] = [points[i - 1], points[i]], length = Math.hypot(x2 - x1, y2 - y1), gap = Math.min(0.17, length * 0.2) / length
      lines.push({ x1: x1 + (x2 - x1) * gap, y1: y1 + (y2 - y1) * gap, x2: x2 - (x2 - x1) * gap, y2: y2 - (y2 - y1) * gap, heart: strokes === HEART })
    }
  }))
  return { lines, stars: [...stars.values()], width: parts.length ? (parts.length - 1) * step + 2.05 : 0 }
}
