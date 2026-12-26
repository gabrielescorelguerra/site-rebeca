import { useRef, useState } from 'react'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// A fitinha é costurada no alto de cada página e dobra junto com ela.
// Esticada até embaixo = esta é a página marcada. Só a pontinha = a marca está em outra página (com o número) ou não há marca.
export default function Ribbon({ laid, away, onMark, onClear, onGo }) {
  const [pull, setPull] = useState(null)
  const gesture = useRef(null)
  const skip = useRef(false) // o clique que vem logo depois de puxar não conta
  const down = event => {
    if (event.button > 0) return
    event.stopPropagation()
    const page = event.currentTarget.closest('.bk-page-sheet')
    event.currentTarget.setPointerCapture?.(event.pointerId)
    gesture.current = { x: event.clientX, y: event.clientY, base: event.currentTarget.offsetHeight, max: page.offsetHeight - 24, moved: false }
  }
  const move = event => {
    const g = gesture.current
    if (!g) return
    const dx = event.clientX - g.x, dy = event.clientY - g.y
    if (!g.moved && Math.hypot(dx, dy) < 6) return
    g.moved = true
    g.length = clamp(g.base + dy, 26, g.max)
    setPull({ height: g.length, sway: clamp(-dx * 0.12, -9, 9) })
  }
  const up = () => {
    const g = gesture.current
    gesture.current = null
    setPull(null)
    if (!g?.moved) return
    skip.current = true
    window.setTimeout(() => { skip.current = false }, 0)
    // puxou o bastante para baixo = marca; empurrou para cima = tira
    if (!laid && g.length > g.base + 50) onMark()
    if (laid && g.length < g.base - 70) onClear()
  }
  const tap = () => { if (skip.current) return; if (laid) onClear(); else if (away) onGo(); else onMark() }
  const label = laid ? 'Página marcada. Toque para tirar o marcador' : away ? `Ir para a página marcada, ${away}. Puxe para baixo para marcar esta` : 'Marcar esta página'
  return <button type="button" className={`bk-ribbon ${laid ? 'is-laid' : ''} ${pull ? 'is-pulled' : ''}`} style={pull ? { height: pull.height, transform: `rotate(${pull.sway}deg)` } : undefined} aria-label={label} title={label} aria-pressed={laid} onClick={tap} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { gesture.current = null; setPull(null) }}>
    <span className="bk-ribbon-cloth">{!laid && away ? <b>{away}</b> : null}</span>
  </button>
}
