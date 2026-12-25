import { paletteOf } from '../data/voucherStyles'
import { voucherLayout } from './voucherLayout'

// Transforma o vale que está na tela em PNG. O desenho vai como SVG; os textos são escritos no canvas,
// porque fontes dentro de um SVG não carregam de forma confiável em todos os celulares.
export async function voucherBlob(node, vale, number = 1) {
  const { W, H, texts } = voucherLayout(vale, paletteOf(vale.tone), number)
  await Promise.all(texts.map(t => document.fonts?.load(`${t.weight} ${t.size}px ${t.css}`, t.text).catch(() => {})))
  const copy = node.cloneNode(true)
  copy.querySelectorAll('[data-text]').forEach(el => el.remove())
  copy.removeAttribute('class'); copy.setAttribute('width', W); copy.setAttribute('height', H)
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }))
  try {
    const image = new Image(); image.src = url; await image.decode()
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H
    const c = canvas.getContext('2d'); c.drawImage(image, 0, 0, W, H)
    for (const t of voucherLayout(vale, paletteOf(vale.tone), number).texts) { c.font = `${t.weight} ${t.size}px ${t.css}`; c.fillStyle = t.color; c.textAlign = { start: 'left', middle: 'center', end: 'right' }[t.anchor]; c.fillText(t.text, t.x, t.y) }
    return await new Promise((done, fail) => canvas.toBlob(blob => (blob ? done(blob) : fail(new Error('Imagem vazia'))), 'image/png'))
  } finally { URL.revokeObjectURL(url) }
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob), a = document.createElement('a')
  a.href = url; a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 8000)
}
export const fileName = title => `${String(title).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'vale'}.png`
