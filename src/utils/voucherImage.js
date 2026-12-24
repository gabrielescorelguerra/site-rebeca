import { toneOf } from '../data/natal'

// Desenha o vale como uma imagem (PNG) para ela guardar: um ingresso de papel creme com canhoto colorido.
const W = 1600, H = 900

async function loadHand() {
  try {
    if (![...document.fonts].some(face => face.family.replace(/["']/g, '') === 'Caveat Caderno')) {
      const face = new FontFace('Caveat Caderno', "url('/fonts/caveat-latin.woff2') format('woff2')", { weight: '400 700' })
      document.fonts.add(await face.load())
    }
    await document.fonts.load("600 64px 'Caveat Caderno'")
    return "'Caveat Caderno', cursive"
  } catch { return 'cursive' }
}

function wrap(ctx, text, maxWidth) {
  const lines = []
  let line = ''
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word } else line = next
  }
  if (line) lines.push(line)
  return lines
}

export async function voucherBlob(vale, { number = 1, from = 'Amor', to = 'Rebeca' } = {}) {
  const hand = await loadHand()
  const tone = toneOf(vale.tone)
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')

  // fundo: entardecer com coxilhas
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#d8a3b2'); sky.addColorStop(1, '#fbdcb4')
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H)
  for (const [base, amp, phase, color] of [[640, 40, 0.6, '#c795a1'], [730, 34, 2.4, '#b58d86'], [800, 24, 4.1, '#9f8f72']]) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H)
    for (let px = 0; px <= W; px += 20) ctx.lineTo(px, base - amp * (Math.sin(px / 260 + phase) + 1))
    ctx.lineTo(W, H); ctx.fill()
  }

  // o ingresso
  const x = 110, y = 120, w = W - 220, h = H - 240, stub = 330
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18
  ctx.fillStyle = '#fffdfb'
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 26); ctx.fill()
  ctx.restore()
  // canhoto colorido
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 26); ctx.clip()
  ctx.fillStyle = tone.box; ctx.fillRect(x, y, stub, h)
  ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 12; i++) ctx.fillRect(x + i * 30 - 40, y, 12, h)
  ctx.restore()
  // picote
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#dda7ae'
  ctx.beginPath(); ctx.arc(x + stub, y, 26, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#a48f78'; ctx.beginPath(); ctx.arc(x + stub, y + h, 26, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgba(80,60,60,.35)'; ctx.setLineDash([10, 12]); ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(x + stub, y + 40); ctx.lineTo(x + stub, y + h - 40); ctx.stroke(); ctx.setLineDash([])

  // canhoto: "VALE" e número
  ctx.fillStyle = tone.ribbon
  ctx.textAlign = 'center'
  ctx.font = '54px Georgia, serif'; ctx.fillText('vale', x + stub / 2, y + 120)
  ctx.font = `700 150px ${hand}`; ctx.fillText(String(number).padStart(2, '0'), x + stub / 2, y + 300)
  ctx.font = `44px ${hand}`; ctx.fillText('Natal 2026', x + stub / 2, y + h - 80)

  // corpo
  const bx = x + stub + 80, bw = w - stub - 160
  ctx.textAlign = 'left'
  ctx.fillStyle = '#965365'; ctx.font = `76px Georgia, serif`
  const titleLines = wrap(ctx, vale.title, bw).slice(0, 2)
  titleLines.forEach((line, i) => ctx.fillText(line, bx, y + 160 + i * 84))
  ctx.fillStyle = '#3b3346'; ctx.font = `500 50px ${hand}`
  const top = y + 160 + titleLines.length * 84 + 10
  wrap(ctx, vale.description, bw).slice(0, 3).forEach((line, i) => ctx.fillText(line, bx, top + i * 58))
  // rodapé
  ctx.strokeStyle = '#e6d6cf'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, y + h - 120); ctx.lineTo(bx + bw, y + h - 120); ctx.stroke()
  ctx.fillStyle = '#8a7a82'; ctx.font = `46px ${hand}`
  ctx.fillText(`de: ${from}`, bx, y + h - 60)
  ctx.fillText(`para: ${to}`, bx + bw / 2, y + h - 60)
  ctx.font = `36px ${hand}`; ctx.textAlign = 'right'
  ctx.fillText('válido uma vez, sem prazo', bx + bw, y + 60)

  // lacre
  ctx.save(); ctx.translate(x + w - 100, y + h - 175); ctx.rotate(-0.2)
  const grad = ctx.createRadialGradient(-12, -14, 4, 0, 0, 62); grad.addColorStop(0, '#c0657d'); grad.addColorStop(1, '#6f3245')
  ctx.fillStyle = grad; ctx.beginPath()
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = 58 + (i % 2 ? 5 : -3); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) }
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#e8a3b4'; ctx.font = `700 56px ${hand}`; ctx.textAlign = 'center'; ctx.fillText('♥', 0, 18)
  ctx.restore()

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}
