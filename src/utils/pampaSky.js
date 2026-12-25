// O céu dos pampas ao longo do dia (verão no Rio Grande do Sul: o sol se põe perto das 20h20).
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * Math.min(1, Math.max(0, t))).toString(16).padStart(2, '0')).join('')}` }

const NIGHT = { top: '#111633', mid: '#272857', low: '#68497b', far: '#39335f', middle: '#2f2f52', near: '#273049', ground: '#25343d', ink: '#171529', text: '#fbeeee', soft: '#dcc5cd', stars: 1, night: 1 }
const DAWN = { top: '#a9b5cf', mid: '#e7c4cb', low: '#fbe3cf', far: '#c9b2bd', middle: '#b9b7a4', near: '#a7b18f', ground: '#97a67f', ink: '#6d4a55', text: '#7f4757', soft: '#86616b', stars: 0.12, night: 0.18 }
const DAY = { top: '#cfdfe6', mid: '#e9ecea', low: '#fbf3ea', far: '#c3cdbf', middle: '#b5c3a2', near: '#a5b88b', ground: '#98ad7c', ink: '#6d4a55', text: '#965365', soft: '#88666f', stars: 0, night: 0 }
const SUNSET = { top: '#d8a3b2', mid: '#f0bfb9', low: '#fbdcb4', far: '#c795a1', middle: '#b58d86', near: '#9f8f72', ground: '#8c8a65', ink: '#6b3f4d', text: '#7c3a4c', soft: '#81505c', stars: 0, night: 0.12 }
const EMBER = { top: '#a2768f', mid: '#dd9a9e', low: '#ffc48f', far: '#a97489', middle: '#966f78', near: '#837668', ground: '#737757', ink: '#58334a', text: '#fff1ee', soft: '#f3d8d6', stars: 0.05, night: 0.3 }
const DUSK = { top: '#554c78', mid: '#9d6a8b', low: '#eba08f', far: '#7c5e7c', middle: '#6b586c', near: '#5e5b5d', ground: '#525a4f', ink: '#3f2d48', text: '#fff1ee', soft: '#f3d8d6', stars: 0.4, night: 0.55 }
const LATE = { top: '#262a55', mid: '#554274', low: '#a3677f', far: '#523f69', middle: '#443c59', near: '#3c4252', ground: '#364346', ink: '#262038', text: '#fbeeee', soft: '#dcc5cd', stars: 0.8, night: 0.82 }
const COLORS = ['top', 'mid', 'low', 'far', 'middle', 'near', 'ground', 'ink', 'soft'], NUMBERS = ['stars', 'night']
const pack = sky => [...COLORS.flatMap(key => hex(sky[key])), ...NUMBERS.map(key => sky[key])]
const KEYS = [[0, NIGHT], [4.4, NIGHT], [5.6, DAWN], [7.5, DAY], [17.2, DAY], [19.3, SUNSET], [20.05, EMBER], [20.6, DUSK], [21.15, LATE], [21.8, NIGHT], [24, NIGHT]].map(([at, sky]) => ({ at, sky, v: pack(sky) }))
// inclinação em cada chave (monótona): a cor passa por elas em curva, sem quinas nem saltos
KEYS.forEach((key, i) => {
  const before = KEYS[i - 1], after = KEYS[i + 1]
  key.m = key.v.map((v, n) => { if (!before || !after) return 0; const l = (v - before.v[n]) / (key.at - before.at), r = (after.v[n] - v) / (after.at - key.at); return l * r <= 0 ? 0 : (2 * l * r) / (l + r) })
})
const two = v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')

export function skyAt(hour) {
  const h = ((hour % 24) + 24) % 24, i = Math.max(1, KEYS.findIndex(key => key.at >= h)), a = KEYS[i - 1], b = KEYS[i], d = b.at - a.at, t = (h - a.at) / d
  const v = a.v.map((from, n) => (2 * t ** 3 - 3 * t * t + 1) * from + (t ** 3 - 2 * t * t + t) * d * a.m[n] + (3 * t * t - 2 * t ** 3) * b.v[n] + (t ** 3 - t * t) * d * b.m[n])
  const sky = { text: (t < 0.5 ? a : b).sky.text, sun: (h - 5.3) / 15.1 }
  COLORS.forEach((key, n) => { sky[key] = `#${two(v[n * 3])}${two(v[n * 3 + 1])}${two(v[n * 3 + 2])}` })
  NUMBERS.forEach((key, n) => { sky[key] = Math.min(1, Math.max(0, v[COLORS.length * 3 + n])) })
  return sky
}
export const SKIES = [
  { key: 'anoitecer', label: 'Anoitecer', hint: 'O sol se põe em um minuto' },
  { key: 'noite', label: 'Noite', hint: 'Sempre estrelada' },
  { key: 'real', label: 'Hora real', hint: 'Segue o relógio dela' },
]
const evening = seconds => { const p = Math.min(1, Math.max(0, (seconds - 3) / 58)); return 19.15 + 2.75 * p * p * (3 - 2 * p) * 0.55 + 2.75 * p * 0.45 }
export const hourFor = (mode, seconds, date = new Date()) => (typeof mode === 'number' ? mode : mode === 'noite' ? 22.5 : mode === 'real' ? date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600 : evening(seconds))
