import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Heart, LogOut, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { logout, useAccess } from './lib/access'
import { DEFAULT_CONFIG, claimVale, listVales, loadNatalConfig, openVale } from './data/natal'
import { milonga } from './utils/milonga'
import { downloadBlob, fileName, voucherBlob } from './utils/voucherImage'
import PampaScene from './components/natal/PampaScene'
import VoucherCard from './components/natal/VoucherCard'
import './styles/natal.css'

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const wait = ms => new Promise(resolve => window.setTimeout(resolve, reduceMotion() ? 0 : ms))

// Janela sobre a cena: fecha com Esc, tocando fora ou no ×, e devolve o foco a quem abriu.
function Modal({ label, onClose, children }) {
  const box = useRef(null)
  const [leaving, setLeaving] = useState(false)
  const close = useCallback(() => { setLeaving(true); window.setTimeout(onClose, reduceMotion() ? 0 : 320) }, [onClose])
  useEffect(() => {
    const before = document.activeElement
    box.current?.focus()
    const onKey = event => { if (event.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); before?.focus?.() }
  }, [close])
  return <div className={`nt-modal ${leaving ? 'is-leaving' : ''}`} onClick={close}>
    <button type="button" className="nt-close" aria-label="Fechar" onClick={close}><X size={20} aria-hidden="true" /></button>
    <div ref={box} className="nt-modal-box" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} onClick={event => event.stopPropagation()}>{children}</div>
  </div>
}

// O envelope abre, a carta sobe e vira a folha para ler.
function Letter({ letter, onClose }) {
  const [reading, setReading] = useState(reduceMotion)
  useEffect(() => { if (reading) return undefined; const timer = window.setTimeout(() => setReading(true), 1750); return () => window.clearTimeout(timer) }, [reading])
  return <Modal label={letter.title || 'Cartinha'} onClose={onClose}>
    {reading ? <article className="nt-paper">
      {letter.title && <h2>{letter.title}</h2>}
      <p className="nt-paper-body">{letter.body}</p>
      {letter.signature && <p className="nt-paper-sign">{letter.signature}</p>}
    </article> : <div className="nt-envelope" aria-hidden="true"><span className="nt-env-back" /><span className="nt-env-paper">{letter.title}</span><svg className="nt-env-front" viewBox="0 0 300 200"><path d="M2 2L150 112 298 2V192Q298 198 292 198H8Q2 198 2 192Z" fill="#fff8ee" stroke="#6d4a55" strokeWidth="2" /><path d="M4 196L122 91M296 196L178 91" stroke="#6d4a55" strokeWidth="1.6" /></svg><svg className="nt-env-flap" viewBox="0 0 300 120"><path d="M2 2H298L158 110Q150 116 142 110Z" fill="#f6e3dc" stroke="#6d4a55" strokeWidth="2" strokeLinejoin="round" /></svg><svg className="nt-env-seal" viewBox="0 0 44 44"><path d="M22 2C27 1 31 5 35 7S42 13 42 19 43 28 39 33 32 41 26 41 15 43 10 39 2 32 2 26 1 15 5 10 16 3 22 2Z" fill="#b9657c" stroke="#6d4a55" strokeWidth="1.6" /><path d="M22 33C10 25 11 15 17 15 20 15 21 17 22 19 23 17 24 15 27 15 33 15 34 25 22 33Z" fill="#f6d3d8" /></svg></div>}
  </Modal>
}

function Voucher({ vale, number, dry, onClose, onClaimed }) {
  const card = useRef(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const done = Boolean(vale.downloadedAt) && !dry
  const download = async () => {
    if (done || busy) return
    setBusy(true); setMessage('')
    try {
      // primeiro a imagem fica pronta; só então o vale é gasto
      const blob = await voucherBlob(card.current, vale, number)
      if (!dry) { const claimed = await claimVale(vale.id); onClaimed(claimed || { ...vale, downloadedAt: new Date().toISOString() }); if (!claimed) return }
      downloadBlob(blob, fileName(vale.title))
    } catch (err) { console.error(err); setMessage('Não deu certo. O vale continua seu, tente de novo.') } finally { setBusy(false) }
  }
  return <Modal label={vale.title} onClose={onClose}>
    <div className={`nt-voucher is-${vale.format} ${done ? 'is-done' : ''}`}><VoucherCard ref={card} vale={vale} number={number} />{done && <span className="nt-stamp">resgatado</span>}</div>
    {!done && <button type="button" className="nt-claim" disabled={busy} onClick={download}>{busy ? 'Preparando…' : 'Baixar'}<small>só uma vez</small></button>}
    <p role="status" className="nt-message">{message}</p>
  </Modal>
}

export default function Natal() {
  const { admin, authenticated, testing } = useAccess()
  const navigate = useNavigate()
  const [config, setConfig] = useState(null)
  const [vales, setVales] = useState([])
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const [shown, setShown] = useState(null)
  const [popping, setPopping] = useState(null)
  const dry = admin || testing // admin e modo de teste nunca gastam os vales dela

  useEffect(() => {
    if (!authenticated) { navigate('/autenticacao', { replace: true }); return undefined }
    let alive = true
    Promise.all([loadNatalConfig(), listVales()])
      .then(([cfg, list]) => { if (alive) { setConfig(cfg); setVales(list) } })
      .catch(err => { console.error(err); if (alive) { setConfig({ ...DEFAULT_CONFIG, failed: true }); setError('Não foi possível carregar agora.') } })
    return () => { alive = false }
  }, [authenticated, navigate])
  // Desativada: quem não é admin volta para o início, sem saber que existe.
  const hidden = config && !config.enabled && !admin
  const ready = Boolean(config) && !hidden
  useEffect(() => { if (hidden) navigate('/', { replace: true }) }, [hidden, navigate])
  // Vindo da página inicial a música já está tocando; num endereço aberto direto, começa no primeiro toque.
  useEffect(() => {
    if (!ready) return undefined
    let alive = true
    const first = () => { milonga.play() }
    const off = () => ['pointerup', 'keydown'].forEach(name => window.removeEventListener(name, first))
    milonga.play().then(ok => { if (!ok && alive) ['pointerup', 'keydown'].forEach(name => window.addEventListener(name, first, { once: true })) })
    const onVisible = () => { if (document.hidden) milonga.pause(); else milonga.play() }
    document.addEventListener('visibilitychange', onVisible)
    return () => { alive = false; off(); document.removeEventListener('visibilitychange', onVisible); milonga.stop() }
  }, [ready])

  const closeLetter = useCallback(() => setReading(false), [])
  const closeVoucher = useCallback(() => setShown(null), [])
  const openLetter = useCallback(() => setReading(true), [])
  const openGift = async vale => {
    if (popping) return
    if (vale.openedAt) { setShown(vale.id); return }
    setPopping(vale.id)
    await wait(1150)
    let next = { ...vale, openedAt: new Date().toISOString() }
    if (!dry) { try { next = (await openVale(vale.id)) || next } catch (err) { console.error(err) } }
    setVales(list => list.map(item => (item.id === vale.id ? next : item)))
    setPopping(null); setShown(vale.id)
  }
  if (!ready) return <main className="nt-shell" aria-busy="true" />
  const current = vales.find(item => item.id === shown)
  const written = Boolean(config.letter.body.trim())
  const letter = written ? config.letter : { ...config.letter, body: 'A cartinha ainda está em branco.' }

  return <main className="nt-shell is-ready">
    <PampaScene config={config} skyMode={config.sky} vales={vales} popping={popping} hasLetter={written || (admin && !config.failed)} onLetter={openLetter} onGift={openGift} />
    <header className="links-header nt-header">
      <Link className="text-button" to={admin ? '/configuracoes?aba=natal' : '/'} viewTransition><ArrowLeft size={16} />Voltar</Link>
      <span>rebeca <Heart size={16} fill="currentColor" aria-hidden="true" /><button type="button" className="text-button" onClick={logout}><LogOut size={14} aria-hidden="true" />sair</button></span>
    </header>
    {config.title.trim() && <h1 className="nt-title">{config.title}</h1>}
    {error && <p className="nt-error" role="alert">{error}</p>}
    {reading && <Letter letter={letter} onClose={closeLetter} />}
    {current && <Voucher vale={current} number={vales.indexOf(current) + 1} dry={dry} onClose={closeVoucher} onClaimed={next => setVales(list => list.map(item => (item.id === next.id ? next : item)))} />}
  </main>
}
