import { fontOf } from '../data/voucherStyles'

// Medidas de um vale. O mesmo cálculo serve para a prévia na tela e para a imagem baixada.
const HAND = "'Caveat Caderno', cursive"
let pen = null
const measure = (value, size, css, weight) => { pen ||= document.createElement('canvas').getContext('2d'); pen.font = `${weight} ${size}px ${css}`; return pen.measureText(value).width }
function wrap(value, width, size, css, weight) {
  const lines = []
  for (const paragraph of String(value).split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/).filter(Boolean)) { const next = line ? `${line} ${word}` : word; if (line && measure(next, size, css, weight) > width) { lines.push(line); line = word } else line = next }
    if (line) lines.push(line)
  }
  return lines
}
function fit(value, width, sizes, maxLines, css, weight) {
  for (const size of sizes) { const lines = wrap(value, width, size, css, weight); if (lines.length <= maxLines && lines.every(line => measure(line, size, css, weight) <= width)) return { size, lines } }
  const size = sizes.at(-1), lines = wrap(value, width, size, css, weight)
  return { size, lines: lines.length > maxLines ? [...lines.slice(0, maxLines - 1), `${lines[maxLines - 1]}…`] : lines }
}
const between = (from, to, step) => { const out = []; for (let v = from; v >= to; v -= step) out.push(v); return out }

export function voucherLayout(vale, palette, number = 1) {
  const font = fontOf(vale.font), tall = vale.format === 'cartao', center = tall
  const W = tall ? 1080 : 1600, H = tall ? 1440 : 860
  const art = tall ? { x: 70, y: 70, w: 940, h: 720 } : { x: 60, y: 60, w: 700, h: 740 }
  const area = tall ? { x: 150, w: 780, top: 850, bottom: 1350 } : { x: 850, w: 610, top: 130, bottom: 740 }
  const at = center ? area.x + area.w / 2 : area.x, anchor = center ? 'middle' : 'start', texts = []
  const title = fit(vale.title || ' ', area.w, between(Math.round((tall ? 100 : 96) * font.scale), Math.round(46 * font.scale), 4), 3, font.css, font.weight)
  const body = vale.description.trim() ? fit(vale.description, area.w, between(52, 38, 2), 4, HAND, 500) : { size: 0, lines: [] }
  const hasPeople = vale.from.trim() || vale.to.trim(), foot = area.bottom - 14
  const lead = title.size * (font.key === 'classica' ? 1.02 : font.key === 'maquina' ? 1.2 : 0.96), height = lead * title.lines.length + (body.lines.length ? 26 + body.lines.length * body.size * 1.1 : 0)
  const floor = foot - (hasPeople || vale.note.trim() ? 92 : 0)
  let y = area.top + Math.max(0, (floor - area.top - height) * (tall ? 0.42 : 0.46)) + title.size * 0.78
  for (const line of title.lines) { texts.push({ text: line, x: at, y, size: title.size, css: font.css, weight: font.weight, color: palette.deep, anchor }); y += lead }
  y += 26 + body.size * 0.62 - title.size * 0.2
  for (const line of body.lines) { texts.push({ text: line, x: at, y, size: body.size, css: HAND, weight: 500, color: '#4d3640', anchor }); y += body.size * 1.1 }
  const small = (value, x, align, color = palette.deep) => value.trim() && texts.push({ text: value, x, y: foot, size: 40, css: HAND, weight: 600, color, anchor: align, soft: true })
  const people = [vale.from.trim() && `de ${vale.from.trim()}`, vale.to.trim() && `para ${vale.to.trim()}`].filter(Boolean).join('  ')
  if (center) small([people, vale.note.trim()].filter(Boolean).join('  ·  '), at, 'middle')
  else { small(people, area.x, 'start'); if (vale.note.trim()) texts.push({ text: vale.note.trim(), x: area.x, y: foot - 48, size: 34, css: HAND, weight: 500, color: '#8a737b', anchor: 'start' }) }
  if (!center) texts.push({ text: String(number).padStart(2, '0'), x: area.x + area.w, y: foot, size: 44, css: HAND, weight: 600, color: palette.main, anchor: 'end', soft: true })
  return { W, H, art, tall, texts, rule: hasPeople || vale.note.trim() ? { x1: area.x, x2: area.x + area.w, y: foot - (vale.note.trim() && !center ? 98 : 60) } : null }
}
