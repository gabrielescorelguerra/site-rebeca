import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { paletteOf } from '../../data/voucherStyles'
import { reduceMotion } from '../../utils/motion'
import Modal from '../natal/Modal'
import VoucherArt from '../natal/VoucherArt'

const when = date => { const d = new Date(date); return Number.isFinite(d.getTime()) && d > Date.now() - 864e5 ? `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : '' }

// O cartão do convite; usado aberto na cena e como prévia em Configurações.
export function InviteCard({ look, call, onAccept }) {
  const p = paletteOf(look.inviteTone), date = call?.date && when(call.date)
  return <article className="ho-invite" style={{ '--deep': p.deep, '--main': p.main, '--soft': p.soft }}>
    <VoucherArt template={look.art} palette={p} aria-hidden="true" />
    <div><h2>{look.title.trim() || call?.title || 'Nossa próxima call'}</h2>{look.text.trim() && <p className="ho-invite-text">{look.text}</p>}{date && <p className="ho-invite-date">{date}</p>}
      {onAccept && <button type="button" onClick={onAccept}>Ver a call <ArrowUpRight size={16} aria-hidden="true" /></button>}</div>
  </article>
}

const clamp = value => Math.min(1, Math.max(0, value))
const span = (t, from, to) => clamp((t - from) / (to - from))
const inOut = p => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)
const out = p => 1 - (1 - p) ** 3
const TOTAL = 3150
// Amostra o movimento inteiro em função do tempo (ms), para todas as peças andarem juntas e sem emendas.
const frames = draw => Array.from({ length: 96 }, (_, i) => draw((i / 95) * TOTAL))

// O envelope sai da mão do mensageiro, voa crescendo até o centro, abre, e a carta desliza de dentro e cresce.
function play({ card, back, front, flapIn, flapOut, seal, shade }, origin) {
  const w = back.offsetWidth, h = back.offsetHeight, cw = card.offsetWidth, ch = card.offsetHeight, box = back.getBoundingClientRect()
  const from = origin ? { x: origin.x - box.x - w / 2, y: origin.y - box.y - h / 2, s: origin.width / w, light: origin.light } : { x: 0, y: 140, s: 0.3, light: 1 }
  const s = (w * 0.88) / cw, tall = ch * s, seen = Math.min(tall, h - 16), lift = Math.max(tall - seen, h * 0.45), hidden = tall - seen
  const envelope = t => {
    const p = inOut(span(t, 0, 980)), land = Math.sin(Math.PI * span(t, 900, 1180)), slide = inOut(span(t, 1480, 2250)), fall = span(t, 2120, 2780) ** 2, arc = Math.sin(Math.PI * p)
    return { x: from.x * (1 - p), y: from.y * (1 - p) - arc * 90 + (lift / 2) * slide + fall * (h * 2.6), s: (from.s + (1 - from.s) * p) * (1 + land * 0.045), r: arc * -13 + fall * 5, o: 1 - span(t, 2600, 2780), light: from.light + (1 - from.light) * p }
  }
  const move = t => { const e = envelope(t); return { transform: `translate(${e.x}px, ${e.y}px) rotate(${e.r}deg) scale(${e.s})`, opacity: e.o, filter: e.light < 0.995 ? `brightness(${e.light})` : 'none' } }
  const paper = t => {
    const slide = inOut(span(t, 1480, 2250)), grow = inOut(span(t, 2130, TOTAL)), inside = -h / 2 + 8 + tall / 2 + (lift / 2) * slide - lift * slide
    const cut = hidden * (1 - slide) / s
    return { transform: `translate(0px, ${inside * (1 - grow)}px) rotate(${Math.sin(Math.PI * grow) * -2.5}deg) scale(${s + (1 - s) * grow})`, opacity: t < 1120 ? 0 : 1, clipPath: `inset(-90px -90px ${cut > 0.5 ? cut : -90 * grow}px -90px)` }
  }
  const turn = t => 180 * inOut(span(t, 1130, 1600)), flap = (t, visible) => ({ transform: `perspective(900px) rotateX(${turn(t)}deg)`, opacity: visible ? 1 : 0 })
  const run = (node, draw) => node.animate(frames(draw), { duration: TOTAL, fill: 'both' })
  return [run(card, paper), run(back, move), run(front, move), run(flapOut, t => flap(t, turn(t) < 90)), run(flapIn, t => flap(t, turn(t) >= 90)),
    run(seal, t => { const p = out(span(t, 1040, 1300)); return { transform: `scale(${1 + p * 0.55}) rotate(${p * 14}deg)`, opacity: 1 - p } }), run(shade, t => ({ opacity: span(t, 1500, 1800) * (1 - span(t, 2200, 2500)) }))]
}

export default function Invite({ look, call, origin, onAccept, onClose }) {
  const root = useRef(null), running = useRef([])
  const [playing, setPlaying] = useState(() => !reduceMotion())
  const p = paletteOf(look.inviteTone), line = { stroke: '#4d3640', strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' }
  useLayoutEffect(() => {
    if (!playing) return undefined
    const all = play(Object.fromEntries([...root.current.querySelectorAll('[data-part]')].map(node => [node.dataset.part, node])), origin)
    running.current = all
    all[0].onfinish = () => setPlaying(false)
    return () => all.forEach(item => item.cancel())
  }, [playing, origin])
  // tocar no meio do caminho pula direto para a carta aberta
  return <Modal label="Convite da call" onClose={onClose}><div ref={root} className={`ho-mail ${playing ? 'is-playing' : ''}`} onClickCapture={event => { if (playing) { event.preventDefault(); event.stopPropagation(); running.current.forEach(item => item.finish()) } }}>
    {playing && <div data-part="back" className="ho-mail-env" aria-hidden="true"><svg data-part="flapIn" className="ho-mail-flap" viewBox="0 0 300 120"><path d="M2 2H298L158 110Q150 116 142 110Z" fill={p.soft} {...line} /></svg><svg viewBox="0 0 300 200"><rect x="2" y="2" width="296" height="196" rx="8" fill={p.main} {...line} /></svg></div>}
    <div data-part="card" className="ho-mail-card"><InviteCard look={look} call={call} onAccept={onAccept} /></div>
    {playing && <div data-part="front" className="ho-mail-env is-front" aria-hidden="true"><svg viewBox="0 0 300 200"><path data-part="shade" d="M14 10L150 112 286 10V30L150 132 14 30Z" fill="#4d3640" opacity="0" style={{ filter: 'blur(5px)' }} /><path d="M2 8L142 108Q150 114 158 108L298 8V190Q298 198 290 198H10Q2 198 2 190Z" fill="#fff8ee" {...line} /><path d="M6 194L120 92M294 194L180 92" fill="none" {...line} opacity=".75" /></svg><svg data-part="flapOut" className="ho-mail-flap" viewBox="0 0 300 120"><path d="M10 2H290Q300 3 293 10L158 110Q150 116 142 110L7 10Q0 3 10 2Z" fill="#fff8ee" {...line} /></svg><svg data-part="seal" className="ho-mail-seal" viewBox="-24 -26 48 50"><path d="M0 22C-34 0-30-24-14-24C-6-24-2-18 0-12C2-18 6-24 14-24C30-24 34 0 0 22Z" fill={p.main} {...line} /></svg></div>}
  </div></Modal>
}
