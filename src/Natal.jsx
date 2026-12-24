import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAccess } from './lib/access'
import { DEFAULT_CONFIG, claimVale, listVales, loadNatalConfig, openVale, toneOf } from './data/natal'
import { downloadBlob, voucherBlob } from './utils/voucherImage'
import './styles/natal.css'

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const wait = ms => new Promise(resolve => window.setTimeout(resolve, reduceMotion() ? 0 : ms))
const dayLabel = value => new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
// Flocos com tamanho, posição e velocidade variados (fórmulas fixas, sem aleatório a cada render).
const FLAKES = Array.from({ length: 70 }, (_, i) => ({ left: (i * 37) % 100, size: 2 + ((i * 7) % 5), delay: -((i * 13) % 20), duration: 9 + ((i * 11) % 12), drift: ((i * 17) % 40) - 20, opacity: 0.35 + ((i * 29) % 60) / 100 }))
const BULBS = ['#f1b8c4', '#f4d58d', '#fff3e3', '#d48a9d', '#bfe0d0']

function Snow() {
  return <div className="nt-snow" aria-hidden="true">{FLAKES.map((f, i) => <span key={i} style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDelay: `${f.delay}s`, animationDuration: `${f.duration}s`, '--drift': `${f.drift}px`, opacity: f.opacity }} />)}</div>
}

// Varal de luzinhas no alto da página.
function Lights() {
  const bulbs = Array.from({ length: 22 }, (_, i) => { const t = i / 21; return { x: t * 1000, y: 18 + Math.sin(t * Math.PI * 3) * -10 + 26 * 4 * t * (1 - t) } })
  return <svg className="nt-lights" viewBox="0 0 1000 90" preserveAspectRatio="none" aria-hidden="true">
    <path d={`M0 18 ${bulbs.map(b => `L${b.x} ${b.y}`).join(' ')}`} fill="none" stroke="#2c4a40" strokeWidth="2" />
    {bulbs.map((b, i) => <g key={i} transform={`translate(${b.x} ${b.y})`}><rect x="-3" y="0" width="6" height="6" rx="1" fill="#3d5a4f" /><ellipse className="nt-bulb" style={{ animationDelay: `${(i % 5) * 0.4}s`, '--c': BULBS[i % BULBS.length] }} cx="0" cy="14" rx="6" ry="9" fill={BULBS[i % BULBS.length]} /></g>)}
  </svg>
}

function Tree() {
  const lights = [[100, 70], [80, 110], [125, 120], [65, 160], [110, 165], [140, 175], [55, 210], [95, 215], [150, 222], [75, 250], [125, 255]]
  return <svg className="nt-tree" viewBox="0 0 200 300" aria-hidden="true">
    <path d="M100 18 L150 95 H128 L170 165 H142 L188 245 H12 L58 165 H30 L72 95 H50 Z" fill="#244a3e" />
    <path d="M100 18 L150 95 H128 L170 165 H142 L188 245 H100 Z" fill="#1d3f35" />
    <path d="M62 120 C 90 132 120 128 142 112 M48 190 C 85 205 125 202 160 182" fill="none" stroke="#e9c46a" strokeWidth="2" strokeDasharray="2 5" strokeLinecap="round" opacity=".8" />
    <rect x="88" y="245" width="24" height="32" fill="#5b3a2e" />
    {lights.map(([x, y], i) => <circle key={i} className="nt-bulb" style={{ animationDelay: `${(i % 4) * 0.5}s`, '--c': BULBS[i % BULBS.length] }} cx={x} cy={y} r="4.5" fill={BULBS[i % BULBS.length]} />)}
    <path className="nt-star" d="M100 2 L105 13 L117 14 L108 22 L111 34 L100 27 L89 34 L92 22 L83 14 L95 13 Z" fill="#f4d58d" />
  </svg>
}

// A cartinha: um envelope com lacre; ao tocar, a aba abre, a carta sobe e vira uma folha para ler.
function Letter({ letter, preview }) {
  const [state, setState] = useState('closed')
  const open = async () => { if (state !== 'closed') return; setState('opening'); await wait(900); setState('open') }
  const close = async () => { setState('closing'); await wait(400); setState('closed') }
  if (!letter.body.trim() && !preview) return null
  return <section className="nt-letter-area" aria-label="Cartinha">
    <button type="button" className={`nt-envelope is-${state}`} onClick={open} aria-label="Abrir a cartinha">
      <span className="nt-env-back" />
      <span className="nt-env-paper"><span>{letter.title || 'Para você'}</span></span>
      <span className="nt-env-front" />
      <span className="nt-env-flap" />
      <span className="nt-env-seal">♥</span>
    </button>
    <p className="nt-hint">{state === 'closed' ? 'tem uma cartinha para você — toque para abrir' : ' '}</p>
    {!letter.body.trim() && preview && <p className="nt-preview-note">Prévia: a cartinha ainda está em branco (escreva em Configurações). Ela não vê o envelope enquanto estiver vazia.</p>}
    {(state === 'open' || state === 'closing') && <div className={`nt-modal ${state === 'closing' ? 'is-leaving' : ''}`} role="dialog" aria-label={letter.title || 'Cartinha'} onClick={close}>
      <article className="nt-paper" onClick={event => event.stopPropagation()}>
        <h2>{letter.title || 'Para você'}</h2>
        <p className="nt-paper-body">{letter.body}</p>
        {letter.signature && <p className="nt-paper-sign">{letter.signature}</p>}
        <button type="button" className="nt-text-button" onClick={close}>guardar a cartinha</button>
      </article>
    </div>}
  </section>
}

function GiftBox({ vale, index, state, onClick }) {
  const tone = toneOf(vale.tone)
  const opened = Boolean(vale.openedAt) || state === 'popping'
  return <button type="button" className={`nt-gift ${opened ? 'is-open' : ''} ${state ? `is-${state}` : ''}`} style={{ '--box': tone.box, '--ribbon': tone.ribbon, '--i': index }} onClick={onClick} aria-label={opened ? `Ver o vale: ${vale.title}` : 'Abrir este presente'}>
    <span className="nt-gift-lid"><span className="nt-bow" /></span>
    <span className="nt-gift-box" />
    <span className="nt-gift-tag">{opened ? vale.title : 'para você'}</span>
    {vale.downloadedAt && <span className="nt-gift-done">resgatado</span>}
  </button>
}

function Voucher({ vale, number, preview, onClose, onClaimed }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const tone = toneOf(vale.tone)
  const done = Boolean(vale.downloadedAt)
  const download = async () => {
    if (done && !preview) return
    setBusy(true); setMessage('')
    try {
      const blob = await voucherBlob(vale, { number })
      const name = `vale-${vale.title.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}.png`
      if (preview) { downloadBlob(blob, name); setMessage('Prévia: baixou sem gastar o vale dela.'); return }
      const claimed = await claimVale(vale.id)
      if (!claimed) { setMessage('Esse vale já foi resgatado.'); onClaimed({ ...vale, downloadedAt: vale.downloadedAt || new Date().toISOString() }); return }
      downloadBlob(blob, name)
      onClaimed(claimed)
    } catch (err) { console.error(err); setMessage('Não foi possível baixar agora. Tente de novo.') } finally { setBusy(false) }
  }
  return <div className="nt-modal" role="dialog" aria-label={vale.title} onClick={onClose}>
    <div className="nt-ticket" style={{ '--box': tone.box, '--ribbon': tone.ribbon }} onClick={event => event.stopPropagation()}>
      <div className="nt-ticket-stub"><small>VALE</small><b>{String(number).padStart(2, '0')}</b><em>Natal 2026</em></div>
      <div className="nt-ticket-body">
        <span className="nt-ticket-eyebrow">um presente para você</span>
        <h2>{vale.title}</h2>
        {vale.description && <p>{vale.description}</p>}
        <div className="nt-ticket-actions">
          <button type="button" className="nt-claim" disabled={busy || (done && !preview)} onClick={download}>{done && !preview ? 'Já resgatado' : busy ? 'Preparando…' : 'Baixar meu vale'}</button>
          <span className="nt-ticket-note">{done && !preview ? `Resgatado em ${dayLabel(vale.downloadedAt)}.` : 'Dá para baixar uma única vez — guarde bem.'}</span>
        </div>
        {message && <p className="nt-ticket-msg" role="status">{message}</p>}
        <button type="button" className="nt-text-button" onClick={onClose}>fechar</button>
      </div>
      {done && <span className="nt-stamp">resgatado</span>}
    </div>
  </div>
}

export default function Natal() {
  const { admin, authenticated, testing } = useAccess()
  const navigate = useNavigate()
  const [config, setConfig] = useState(null)
  const [vales, setVales] = useState([])
  const [error, setError] = useState('')
  const [shown, setShown] = useState(null)
  const [popping, setPopping] = useState(null)
  const preview = admin || testing

  useEffect(() => {
    if (!authenticated) { navigate('/autenticacao', { replace: true }); return }
    Promise.all([loadNatalConfig(), listVales()])
      .then(([cfg, list]) => { setConfig(cfg); setVales(list) })
      .catch(err => { console.error(err); setConfig(DEFAULT_CONFIG); setError('Não foi possível carregar a surpresa.') })
  }, [authenticated, navigate])
  // Enquanto estiver desativada, quem não é admin volta para o início (sem saber que existe).
  useEffect(() => { if (config && !config.enabled && !preview) navigate('/', { replace: true }) }, [config, preview, navigate])

  const openGift = async vale => {
    if (popping) return
    if (vale.openedAt) { setShown(vale.id); return }
    setPopping(vale.id)
    await wait(1150)
    let next = { ...vale, openedAt: new Date().toISOString() }
    if (!preview) { try { next = (await openVale(vale.id)) || next } catch (err) { console.error(err) } }
    setVales(list => list.map(item => (item.id === vale.id ? next : item)))
    setPopping(null); setShown(vale.id)
  }
  const current = vales.find(item => item.id === shown)

  return <main className="nt-shell">
    <Snow />
    <Lights />
    <header className="nt-header">
      <button type="button" className="nt-back" onClick={() => navigate('/', { viewTransition: true })}><ArrowLeft size={16} />Voltar</button>
      {preview && <span className="nt-badge">{config?.enabled ? 'Visível para ela' : 'Prévia · ela ainda não vê'}</span>}
    </header>
    {config && <>
      <section className="nt-hero">
        <p className="nt-eyebrow">25 de dezembro</p>
        <h1>Feliz Natal, <em>meu amor</em></h1>
      </section>
      {error && <p className="nt-error" role="alert">{error}</p>}
      <Letter letter={config.letter} preview={preview} />
      {vales.length > 0 && <section className="nt-tree-area" aria-label="Presentes">
        <Tree />
        <p className="nt-hint">{vales.some(v => !v.openedAt) ? 'embaixo da árvore tem presentes com o seu nome' : 'todos os presentes abertos'}</p>
        <div className="nt-gifts">{vales.map((vale, i) => <GiftBox key={vale.id} vale={vale} index={i} state={popping === vale.id ? 'popping' : ''} onClick={() => openGift(vale)} />)}</div>
      </section>}
    </>}
    {current && <Voucher vale={current} number={vales.indexOf(current) + 1} preview={preview} onClose={() => setShown(null)} onClaimed={next => setVales(list => list.map(item => (item.id === next.id ? next : item)))} />}
  </main>
}
