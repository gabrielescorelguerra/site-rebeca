// O céu dos pampas ao longo do dia (verão no Rio Grande do Sul: o sol se põe perto das 20h20).
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * Math.min(1, Math.max(0, t))).toString(16).padStart(2, '0')).join('')}` }

const NIGHT = { top: '#111633', mid: '#272857', low: '#68497b', far: '#39335f', middle: '#2f2f52', near: '#273049', ground: '#25343d', ink: '#171529', text: '#fbeeee', soft: '#dcc5cd', stars: 1, night: 1 }
const DAWN = { top: '#a9b5cf', mid: '#e7c4cb', low: '#fbe3cf', far: '#c9b2bd', middle: '#b9b7a4', near: '#a7b18f', ground: '#97a67f', ink: '#6d4a55', text: '#7f4757', soft: '#86616b', stars: 0.12, night: 0.18 }
const DAY = { top: '#cfdfe6', mid: '#e9ecea', low: '#fbf3ea', far: '#c3cdbf', middle: '#b5c3a2', near: '#a5b88b', ground: '#98ad7c', ink: '#6d4a55', text: '#965365', soft: '#88666f', stars: 0, night: 0 }
const SUNSET = { top: '#d8a3b2', mid: '#f0bfb9', low: '#fbdcb4', far: '#c795a1', middle: '#b58d86', near: '#9f8f72', ground: '#8c8a65', ink: '#6b3f4d', text: '#7c3a4c', soft: '#81505c', stars: 0, night: 0.12 }
const DUSK = { top: '#5d5079', mid: '#a56f8c', low: '#eaa596', far: '#866580', middle: '#74606c', near: '#66625d', ground: '#585f50', ink: '#3f2d48', text: '#fff1ee', soft: '#f3d8d6', stars: 0.45, night: 0.55 }
const KEYS = [[0, NIGHT], [4.6, NIGHT], [5.6, DAWN], [7.5, DAY], [17, DAY], [19.4, SUNSET], [20.5, DUSK], [21.4, NIGHT], [24, NIGHT]]

export function skyAt(hour) {
  const h = ((hour % 24) + 24) % 24
  const i = Math.max(1, KEYS.findIndex(([at]) => at >= h))
  const [h0, a] = KEYS[i - 1], [h1, b] = KEYS[i]
  const t = (h - h0) / (h1 - h0 || 1)
  const sky = Object.fromEntries(Object.keys(a).map(key => [key, typeof a[key] === 'number' ? a[key] + (b[key] - a[key]) * t : mix(a[key], b[key], t)]))
  // sol das 5h20 às 20h30, num arco; some atrás das coxilhas
  // o texto troca de escuro para claro de uma vez (no meio-termo ele sumiria contra o céu)
  return { ...sky, text: (t < 0.5 ? a : b).text, sun: (h - 5.3) / 15.2 }
}
export const SKIES = [
  { key: 'anoitecer', label: 'Anoitece na frente dela', hint: 'Começa no pôr do sol e, em menos de um minuto, vira noite estrelada.' },
  { key: 'noite', label: 'Noite estrelada', hint: 'Sempre noite.' },
  { key: 'real', label: 'Tempo real', hint: 'Acompanha o relógio dela. De dia não há estrelas nem iniciais.' },
]
export const hourFor = (mode, seconds, date = new Date()) => (mode === 'noite' ? 22.5 : mode === 'real' ? date.getHours() + date.getMinutes() / 60 : 19.3 + 2.2 * Math.min(1, Math.max(0, (seconds - 8) / 42)))
