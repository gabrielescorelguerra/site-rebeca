import { mix } from './pampaSky'

// Céu estrelado e capim ao vento, desenhados em canvas (centenas de estrelas e fios sem pesar no celular).
// Unidades da cena: 900 de altura.
const seeded = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const bell = random => (random() + random() + random() + random() - 2) / 2
const alpha = (hex, a) => `rgba(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join()},${a})`

// ---------- céu ----------
export function buildSky(w, scale, quiet) {
  const random = seeded(11), milky = document.createElement('canvas')
  milky.width = Math.ceil(w * scale); milky.height = Math.ceil(640 * scale)
  const c = milky.getContext('2d'); c.scale(scale, scale)
  // Via Láctea: uma faixa inclinada de nuvens de luz, poeira de estrelas e um rasgo escuro no meio
  const tilt = Math.min(0.62, 520 / w), along = u => [w * u, 330 - (u - 0.5) * w * tilt]
  const cloud = (x, y, r, color, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(color, a)); g.addColorStop(1, alpha(color, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) }
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 60 + w * 0.09; i++) { const [x, y] = along(random() * 1.3 - 0.15); cloud(x + bell(random) * 60, y + bell(random) * 95, 40 + random() * 95, ['#7a6cc0', '#b87fae', '#5f86c8', '#d9a3ad'][i % 4], 0.045) }
  for (let i = 0; i < 20 + w * 0.028; i++) { const [x, y] = along(random() * 1.2 - 0.1); cloud(x, y + bell(random) * 34, 16 + random() * 34, '#f3d3d8', 0.05) }
  c.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 46; i++) { const u = random() * 1.1 - 0.05, [x, y] = along(u); cloud(x, y + Math.sin(u * 19) * 18 + bell(random) * 16, 12 + random() * 30, '#000000', 0.16) }
  c.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 420 + w * 0.75; i++) { const [x, y] = along(random() * 1.2 - 0.1); c.fillStyle = `rgba(255,${238 + random() * 17},${232 + random() * 23},${0.12 + random() * 0.5})`; c.beginPath(); c.arc(x, y + bell(random) * 130, 0.25 + random() * 0.55, 0, 7); c.fill() }
  const colors = ['#ffffff', '#fff1de', '#ffe0d6', '#dfe8ff', '#cfdcff']
  const stars = Array.from({ length: Math.round(170 + w * 0.17) }, () => {
    const x = random() * w, y = random() ** 1.25 * 590, big = random() ** 7
    // só estrelas miúdas atrás do cabeçalho, do título e das iniciais
    const behind = y < 78 || (Math.abs(x - w / 2) < Math.min(w * 0.48, 340) && y < 205) || (x > quiet.x - 30 && x < quiet.x + quiet.w + 30 && y > quiet.y - 30 && y < quiet.y + quiet.h + 30)
    return { x, y, r: 0.45 + random() * 0.55 + (behind ? 0 : big * 2.1), color: colors[Math.floor(random() * 5)], speed: 0.5 + random() * 1.9, phase: random() * 7 }
  })
  return { milky, stars, w }
}
function sparkle(c, x, y, r, color, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r * 6); g.addColorStop(0, alpha(color, 0.5 * a)); g.addColorStop(1, alpha(color, 0))
  c.fillStyle = g; c.fillRect(x - r * 6, y - r * 6, r * 12, r * 12)
  c.fillStyle = alpha(color, a * 0.8); const l = r * 5.5, n = r * 0.32
  c.beginPath(); c.moveTo(x, y - l); c.quadraticCurveTo(x + n, y - n, x + l, y); c.quadraticCurveTo(x + n, y + n, x, y + l); c.quadraticCurveTo(x - n, y + n, x - l, y); c.quadraticCurveTo(x - n, y - n, x, y - l); c.fill()
}
export function drawSky(c, scene, sky, t, narrow) {
  const { w, stars, milky } = scene
  const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, sky.top); g.addColorStop(0.55, sky.mid); g.addColorStop(1, sky.low)
  c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, w, 660)
  if (sky.stars < 0.02) return
  c.globalAlpha = sky.stars ** 1.6; c.drawImage(milky, 0, 0, w, 640); c.globalAlpha = 1
  for (const s of stars) {
    const a = sky.stars * (0.62 + 0.38 * Math.sin(t * s.speed + s.phase)) * Math.min(1, (610 - s.y) / 130)
    if (s.r > 1.75) sparkle(c, s.x, s.y, s.r * 0.8, s.color, a)
    c.fillStyle = alpha(s.color, a); c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill()
  }
  // Cruzeiro do Sul e as duas guias
  const cx = w * (narrow ? 0.17 : 0.17), cy = narrow ? 300 : 215
  for (const [x, y, r] of [[0, -46, 2], [9, 46, 2.5], [-34, 6, 2.3], [27, -9, 1.8], [15, 15, 0.9], [-74, 46, 2.3], [-104, 58, 2.6]]) if (cx + x > 6) sparkle(c, cx + x, cy + y, r * 0.8, '#eef1ff', sky.stars * (0.85 + 0.15 * Math.sin(t + x))), c.fillStyle = alpha('#ffffff', sky.stars), c.beginPath(), c.arc(cx + x, cy + y, r, 0, 7), c.fill()
  // estrela cadente de tempos em tempos
  const every = 8.5, turn = Math.floor(t / every), p = (t % every) / 1.15
  if (p < 1 && turn > 0 && sky.stars > 0.6) {
    const random = seeded(turn * 91), x = w * (0.25 + random() * 0.6) - p * 240, y = 60 + random() * 190 + p * 105, fade = Math.sin(p * Math.PI) * sky.stars
    const trail = c.createLinearGradient(x, y, x + 130, y - 57); trail.addColorStop(0, `rgba(255,250,240,${fade})`); trail.addColorStop(1, 'rgba(255,240,240,0)')
    c.strokeStyle = trail; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 130, y - 57); c.stroke(); sparkle(c, x, y, 1.6, '#fffaf0', fade)
  }
}

// ---------- sol, nuvens e coxilhas ----------
const ridge = (w, base, amp, phase) => { const path = new Path2D(); path.moveTo(-20, 902); for (let x = -20; x <= w + 30; x += 12) path.lineTo(x, base - amp * (Math.sin(x / 260 + phase) + 0.55 * Math.sin(x / 121 + phase * 2.3) + 1)); path.lineTo(w + 30, 902); path.closePath(); return path }
const lone = () => new Path2D('M-3 12L-2-24H3L4 12ZM-40-26C-46-40-30-50-22-46C-16-60 12-62 18-48C34-52 46-38 38-27C24-18-26-18-40-26Z')
export function buildLand(w, narrow) {
  const random = seeded(23)
  return {
    w, hills: [ridge(w, 548, 26, 0.6), ridge(w, 588, 24, 2.4), ridge(w, 628, 17, 4.1), ridge(w, 742, 15, 1.2)], tree: lone(), at: narrow ? [0.76, 548, 0.62] : [0.585, 566, 0.9],
    clouds: Array.from({ length: narrow ? 5 : 9 }, (_, i) => ({ x: random() * w, y: 250 + random() * 215, w: 110 + random() * 210, h: 5 + random() * 9, a: 0.3 + random() * 0.4, speed: 1.6 + (i % 3) * 0.9 })),
  }
}
const glow = (c, x, y, rx, ry, color, a) => { if (a <= 0.004) return; c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, alpha(color, a)); g.addColorStop(0.4, alpha(color, a * 0.45)); g.addColorStop(1, alpha(color, 0)); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore() }
export function drawLand(c, land, sky, t) {
  const { w } = land, up = sky.sun > -0.12 && sky.sun < 1.14
  const x = w * (0.12 + sky.sun * 0.68), y = 556 - Math.sin(sky.sun * Math.PI) * 430
  if (up) {
    // perto do horizonte o sol cresce, avermelha e espalha luz; depois de sumir, o clarão ainda demora
    const low = Math.max(0, Math.min(1, 1 - Math.abs(556 - y) / 190)), left = Math.min(1, Math.max(0, (1.14 - sky.sun) / 0.14)) * Math.min(1, Math.max(0, (sky.sun + 0.12) / 0.12))
    const warm = mix('#fff4da', '#ff9f74', low * 0.85)
    glow(c, x, Math.min(y, 552), Math.max(420, w * 0.42), 210, '#ffb184', low * left * 0.6)
    glow(c, x, y, 190 + low * 70, 190 + low * 60, warm, 0.75 * left)
    c.fillStyle = mix('#fff8e6', '#ffd3a2', low); c.globalAlpha = left; c.beginPath(); c.arc(x, y, 32 + low * 9, 0, 7); c.fill(); c.globalAlpha = 1
  }
  const lit = 1 - sky.night, tint = mix(mix(sky.low, '#ffffff', 0.35 * lit), sky.mid, sky.night * 0.5)
  for (const cloud of land.clouds) { const span = w + 500, cx = ((cloud.x + t * cloud.speed) % span) - 250; glow(c, cx, cloud.y, cloud.w, cloud.h * 1.7, tint, cloud.a * (0.25 + 0.75 * lit)); glow(c, cx + cloud.w * 0.3, cloud.y + cloud.h * 0.8, cloud.w * 0.7, cloud.h, tint, cloud.a * (0.2 + 0.8 * lit)) }
  c.fillStyle = sky.far; c.fill(land.hills[0])
  const haze = c.createLinearGradient(0, 470, 0, 590); haze.addColorStop(0, alpha(sky.low, 0)); haze.addColorStop(0.6, alpha(sky.low, 0.24)); haze.addColorStop(1, alpha(sky.low, 0)); c.fillStyle = haze; c.fillRect(0, 470, w, 120)
  c.fillStyle = sky.middle; c.fill(land.hills[1])
  c.save(); c.translate(w * land.at[0], land.at[1]); c.scale(land.at[2], land.at[2]); c.fillStyle = mix(sky.middle, mix('#4c5a4a', '#191a33', sky.night), 0.55); c.fill(land.tree); c.restore()
  c.fillStyle = sky.near; c.fill(land.hills[2]); c.fillStyle = sky.ground; c.fill(land.hills[3])
}

// ---------- capim ----------
export function buildGrass(w, front) {
  const random = seeded(front ? 5 : 3), blades = []
  const count = Math.round(front ? w * 0.36 : 260 + w * 1.05)
  for (let i = 0; i < count; i++) {
    const depth = front ? 1 : random() ** 0.8, y = front ? 902 + random() * 10 : 612 + depth * 296
    blades.push({ x: random() * (w + 40) - 20, y, h: front ? (26 + random() * 46) * (w < 860 ? 0.68 : 1) : (7 + depth * 21) * (0.65 + random() * 0.7), lean: (random() - 0.5) * 0.7, tone: Math.floor(random() * 4), phase: random() * 6, seed: random() < (front ? 0.07 : 0.035) })
  }
  return { w, front, blades: blades.sort((a, b) => a.y - b.y) }
}
// Rajadas atravessam o campo da esquerda para a direita; cada fio ainda treme um pouco por conta própria.
export const gust = (x, y, t) => { const wave = Math.sin(t * 0.95 - x * 0.0052 + y * 0.004) * 0.6 + Math.sin(t * 0.43 - x * 0.0021 + 1.4) * 0.4; return Math.max(0, wave) ** 1.6 }
export function drawGrass(c, scene, sky, t) {
  const night = sky.night, tones = [['#5d6b45', '#0f1a22', 0.42], ['#5d7350', '#56705a', 0.4], ['#c3cf97', '#5d7a86', 0.32], ['#e6e2ae', '#8296b0', 0.36]].map(([day, dark, k]) => mix(sky.ground, mix(day, dark, night), k))
  const paths = tones.map(() => new Path2D()), heads = new Path2D()
  for (const b of scene.blades) {
    const wind = gust(b.x, b.y, t), bend = b.lean + 0.16 + wind * 1.05 + Math.sin(t * 3.1 + b.phase) * (0.05 + wind * 0.09)
    const tipX = b.x + Math.sin(bend) * b.h, tipY = b.y - Math.cos(bend) * b.h, half = scene.front ? 1.9 : 0.75 + b.h * 0.028
    const path = paths[Math.min(3, b.tone + (wind > 0.55 && b.tone < 3 ? 1 : 0))]
    path.moveTo(b.x - half, b.y); path.quadraticCurveTo(b.x - half + Math.sin(bend * 0.3) * b.h * 0.5, b.y - b.h * 0.58, tipX, tipY); path.quadraticCurveTo(b.x + half + Math.sin(bend * 0.3) * b.h * 0.5, b.y - b.h * 0.5, b.x + half, b.y)
    if (b.seed) { heads.moveTo(tipX, tipY); heads.ellipse(tipX, tipY - 1, scene.front ? 2.7 : 1.7, scene.front ? 6.5 : 3.6, bend, 0, 7) }
  }
  tones.forEach((tone, i) => { c.fillStyle = tone; c.fill(paths[i]) })
  c.fillStyle = mix('#e9c9a0', '#6d6a92', night * 0.75); c.fill(heads)
}
