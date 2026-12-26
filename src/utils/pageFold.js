// Geometria de uma folha de papel que dobra. A folha vai da lombada (x = 0) até a borda livre (x = w);
// (x, y) é onde está o canto que alguém está puxando. A dobra é a mediatriz entre o canto e esse ponto:
// de um lado fica a frente da página, do outro aparece o verso.

const clip = (points, m, n, side) => {
  const out = []
  const dist = p => ((p.x - m.x) * n.x + (p.y - m.y) * n.y) * side
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length]
    const da = dist(a), db = dist(b)
    if (da >= 0) out.push(a)
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }) }
  })
  return out
}

export function foldAt({ w, h, x, y, corner = 'bottom' }) {
  const cy = corner === 'top' ? 0 : h
  let px = x, py = y
  // o papel não estica: o canto nunca se afasta da lombada mais do que o tamanho da folha
  const hold = (ay, r) => { const d = Math.hypot(px, py - ay); if (d > r) { px = (px * r) / d; py = ay + ((py - ay) * r) / d } }
  hold(h - cy, Math.hypot(w, h))
  hold(cy, w)
  const dx = px - w, dy = py - cy, dist = Math.hypot(dx, dy)
  if (dist < 0.5) return null
  const n = { x: dx / dist, y: dy / dist }
  const m = { x: (px + w) / 2, y: (py + cy) / 2 }
  const page = [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }]
  const reflect = p => { const k = 2 * ((p.x - m.x) * n.x + (p.y - m.y) * n.y); return { x: p.x - k * n.x, y: p.y - k * n.y } }
  return { n, m, dist, front: clip(page, m, n, 1), folded: clip(page, m, n, -1), reflect, x: px, y: py }
}

// Matriz CSS que leva o verso (deitado, já na posição final) até onde ele está agora.
// mirrored = folha da esquerda, que vira para a direita. shift = distância entre a lombada e o lugar do verso.
export function backMatrix(fold, w, { mirrored = false, shift = 0 } = {}) {
  const { n, reflect } = fold
  const a = 2 * n.x * n.x - 1, b = 2 * n.x * n.y, d = 1 - 2 * n.y * n.y
  const o = reflect({ x: mirrored ? 0 : w, y: 0 })
  return mirrored ? [a, -b, b, d, -o.x, o.y] : [a, b, -b, d, o.x + shift, o.y]
}
