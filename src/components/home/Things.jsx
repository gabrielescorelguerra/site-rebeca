import { useRef } from 'react'
import { mix } from '../../utils/pampaSky'
import { tap } from '../natal/useStage'

const lines = (ink, night) => ({ c: color => mix(color, '#2c2846', night * 0.32), l: { stroke: ink, strokeWidth: 1.900, strokeLinecap: 'round', strokeLinejoin: 'round' } })

// Um objeto da cena que se pode tocar: brilha e se mexe de vez em quando; o nome só aparece ao passar o mouse, focar ou tocar.
export function Spot({ name, label, on, sent, onOpen, box, glint, delay = 0, nameY = 30, children }) {
  return <g className={`np-tap ho-spot ${on ? 'is-on' : ''} ${sent ? 'is-sent' : ''}`} style={{ '--wait': `${delay}s` }} {...tap(onOpen)} aria-label={label}>
    <g className="ho-nudge">{children}</g>
    {!on && <g className="np-glint ho-glint" transform={`translate(${glint[0]} ${glint[1]})`}><path d="M0-15Q1.500-1.500 15 0Q1.500 1.500 0 15Q-1.500 1.500-15 0Q-1.500-1.500 0-15Z" fill="#fff6d8" /></g>}
    <text className="ho-name" y={nameY} textAnchor="middle">{name}</text>
    <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} fill="transparent" />
  </g>
}

// Caderno aberto na grama, com lápis; ao tocar, as páginas viram.
export function Notebook({ ink, night }) {
  const { c, l } = lines(ink, night), paper = c('#fffaf2')
  return <g>
    <ellipse cy="4" rx="66" ry="8" fill="#1b1730" opacity=".18" />
    <path d="M-64-2L-50-42Q-24-52 0-42Q24-52 50-42L64-2Q32-12 0-1Q-32-12-64-2Z" fill={c('#a8566b')} {...l} />
    <path d="M-57-6L-45-42Q-23-51 0-41V-6Q-29-16-57-6Z" fill={paper} {...l} /><path d="M57-6L45-42Q23-51 0-41V-6Q29-16 57-6Z" fill={paper} {...l} />
    <path d="M-40-35Q-24-40-9-35M-43-27Q-26-32-9-27M-46-19Q-28-24-9-19" fill="none" stroke={c('#c9b3ba')} strokeWidth="2.200" strokeLinecap="round" />
    <path d="M26-14C14-23 16-34 23-34C27-34 28-31 28-29C30-32 32-34 36-33C42-30 38-20 26-14Z" fill={c('#d98a9b')} {...l} strokeWidth="1.500" />
    <path className="ho-page" d="M0-6V-41Q23-51 45-42L57-6Q29-16 0-6Z" fill={paper} {...l} /><path className="ho-page is-late" d="M0-6V-41Q23-51 45-42L57-6Q29-16 0-6Z" fill={paper} {...l} />
    <g transform="translate(70 0) rotate(-62)"><path d="M0-4H38L48 0L38 4H0Z" fill={c('#ecc67d')} {...l} /><path d="M38-4L48 0L38 4Z" fill={paper} {...l} /><path d="M0-4H-6V4H0Z" fill={c('#d98a9b')} {...l} /></g>
  </g>
}

// Radinho de pilha; ao tocar, saem notas.
export function Radio({ ink, night }) {
  const { c, l } = lines(ink, night)
  return <g>
    <ellipse cy="3" rx="52" ry="7" fill="#1b1730" opacity=".18" />
    <path d="M28-56L52-104" {...l} strokeWidth="3" /><circle cx="53" cy="-106" r="4" fill={c('#ecc67d')} {...l} /><path d="M-32-56C-32-76 24-76 24-56" fill="none" stroke={ink} strokeWidth="7" /><path d="M-32-56C-32-76 24-76 24-56" fill="none" stroke={c('#a87a62')} strokeWidth="3.600" />
    <rect x="-47" y="-58" width="94" height="58" rx="11" fill={c('#d18a9c')} {...l} /><path d="M-46-20V-11Q-46 0-36 0H36Q46 0 46-11V-20Z" fill={c('#a8566b')} opacity=".35" />
    <circle cx="-20" cy="-29" r="19" fill={c('#fff3e4')} {...l} /><circle className="ho-cone" cx="-20" cy="-29" r="11" fill={c('#b99aa3')} {...l} /><circle cx="-20" cy="-29" r="3.500" fill={c('#6b4f58')} />
    <rect x="7" y="-49" width="32" height="17" rx="4" fill={mix('#fff0c4', '#ffd98f', night)} {...l} /><path d="M12-38V-42M18-38V-44M24-38V-42M30-38V-44" stroke={c('#a87a62')} strokeWidth="1.600" /><path d="M21-34V-47" stroke={c('#c4596f')} strokeWidth="2.200" />
    <circle cx="14" cy="-18" r="6.500" fill={c('#fff3e4')} {...l} /><circle cx="32" cy="-18" r="6.500" fill={c('#fff3e4')} {...l} /><path d="M14-18L17-22M32-18L29-22" {...l} />
    {[[-30, 0], [4, 1], [34, 2]].map(([x, i]) => <g key={x} className="ho-note" style={{ animationDelay: `${i * 0.18}s` }}><path transform={`translate(${x} -74)`} d="M-3 6V-16L12-20V2" fill="none" stroke={mix('#a8566b', '#ffd7df', night)} strokeWidth="3.400" strokeLinejoin="round" /><g fill={mix('#a8566b', '#ffd7df', night)}><circle cx={x - 7} cy="-68" r="5" /><circle cx={x + 8} cy="-72" r="5" /></g></g>)}
  </g>
}

// No modo de arrumar, qualquer elemento pode ser arrastado (ou movido pelas setas). O tamanho acompanha a distância.
export function Handle({ item, label, onMove, onDrop, children }) {
  const last = useRef(null), [w, h] = item.size
  const at = event => { const svg = event.currentTarget.ownerSVGElement, point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [point.x, point.y] }
  const end = () => { if (last.current) { last.current = null; onDrop() } }
  const keys = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }
  return <g className="ho-handle" role="button" tabIndex={0} aria-label={`Mover ${label}`}
    onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); last.current = at(event) }}
    onPointerMove={event => { if (!last.current) return; const next = at(event); onMove(next[0] - last.current[0], next[1] - last.current[1]); last.current = next }}
    onPointerUp={end} onPointerCancel={end} onKeyDown={event => { const step = keys[event.key]; if (step) { event.preventDefault(); onMove(...step); onDrop() } }}>
    <rect x={-w / 2 - 6} y={item.kind === 'ceu' ? -h / 2 - 6 : -h - 6} width={w + 12} height={h + 16} rx="14" />{children}
  </g>
}
