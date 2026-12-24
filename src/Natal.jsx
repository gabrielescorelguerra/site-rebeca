import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Heart, LogOut, Pause, Music } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { logout, useAccess } from './lib/access'
import { DEFAULT_CONFIG, STYLES, claimVale, listVales, loadNatalConfig, openVale, toneOf } from './data/natal'
import { SKIES } from './utils/pampaSky'
import { createPlayer, preloadMilonga } from './utils/milonga'
import { downloadBlob, voucherBlob } from './utils/voucherImage'
import PampaScene from './components/natal/PampaScene'
import TripScene from './components/natal/TripScene'
import './styles/natal.css'

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const wait = ms => new Promise(resolve => window.setTimeout(resolve, reduceMotion() ? 0 : ms))
const dayLabel = value => new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

// Janela sobre a cena: fecha com Esc, tocando fora ou no botão, e devolve o foco a quem abriu.
function Modal({ label, onClose, children }) {
  const box = useRef(null)
  useEffect(() => {
    const before = document.activeElement
    box.current?.focus()
    const onKey = event => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); before?.focus?.() }
  }, [onClose])
  return <div className="nt-modal" onClick={onClose}><div ref={box} className="nt-modal-box" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} onClick={event => event.stopPropagation()}>{children}</div></div>
}

// O envelope abre, a carta sobe e vira a folha para ler.
function Letter({ letter, onClose }) {
  const [reading, setReading] = useState(reduceMotion)
  useEffect(() => { if (reading) return undefined; const timer = window.setTimeout(() => setReading(true), 1500); return () => window.clearTimeout(timer) }, [reading])
  return <Modal label={letter.title || 'Cartinha'} onClose={onClose}>
    {reading ? <article className="nt-paper">
      <h2>{letter.title || 'Para você'}</h2>
      <p className="nt-paper-body">{letter.body}</p>
      {letter.signature && <p className="nt-paper-sign">{letter.signature}</p>}
      <button type="button" className="nt-text-button" onClick={onClose}>guardar a cartinha</button>
    </article> : <div className="nt-envelope" aria-hidden="true"><span className="nt-env-back" /><span className="nt-env-paper">{letter.title || 'Para você'}</span><svg className="nt-env-front" viewBox="0 0 300 200"><path d="M2 2L150 112 298 2V192Q298 198 292 198H8Q2 198 2 192Z" fill="#fff8ee" stroke="#6d4a55" strokeWidth="2" /><path d="M4 196L122 91M296 196L178 91" stroke="#6d4a55" strokeWidth="1.6" /></svg><svg className="nt-env-flap" viewBox="0 0 300 120"><path d="M2 2H298L158 110Q150 116 142 110Z" fill="#f6e3dc" stroke="#6d4a55" strokeWidth="2" strokeLinejoin="round" /></svg><span className="nt-env-seal">♥</span></div>}
  </Modal>
}

function Voucher({ vale, number, dry, admin, onClose, onClaimed }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const tone = toneOf(vale.tone)
  const done = Boolean(vale.downloadedAt)
  const download = async () => {
    if (done && !dry) return
    setBusy(true); setMessage('')
    try {
      const blob = await voucherBlob(vale, { number })
      if (!blob) throw new Error('Imagem vazia')
      const name = `${vale.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'vale'}.png`
      if (dry) { downloadBlob(blob, name); setMessage('Teste: baixou sem gastar o vale dela.'); return }
      const claimed = await claimVale(vale.id)
      if (!claimed) { setMessage('Esse vale já foi resgatado.'); onClaimed({ ...vale, downloadedAt: vale.downloadedAt || new Date().toISOString() }); return }
      downloadBlob(blob, name)
      onClaimed(claimed)
    } catch (err) { console.error(err); setMessage('Não foi possível baixar agora. O vale continua seu: tente de novo.') } finally { setBusy(false) }
  }
  return <Modal label={vale.title} onClose={onClose}>
    <div className="nt-ticket" style={{ '--box': tone.box, '--ribbon': tone.ribbon }}>
      <div className="nt-ticket-stub"><small>vale</small><b>{String(number).padStart(2, '0')}</b><em>Natal 2026</em></div>
      <div className="nt-ticket-body">
        <h2>{vale.title}</h2>
        {vale.description && <p>{vale.description}</p>}
        <div className="nt-ticket-actions">
          <button type="button" className="nt-claim" disabled={busy || (done && !dry)} onClick={download}>{done && !dry ? 'Já resgatado' : busy ? 'Preparando…' : 'Baixar meu vale'}</button>
          <span className="nt-ticket-note">{done ? `Resgatado em ${dayLabel(vale.downloadedAt)}` : 'Só dá para baixar uma vez. Guarde bem!'}</span>
        </div>
        <p role="status" className="nt-ticket-msg">{message || (admin && done ? 'Ela já baixou este vale.' : '')}</p>
        <button type="button" className="nt-text-button" onClick={onClose}>fechar</button>
      </div>
      {done && <span className="nt-stamp" aria-hidden="true">resgatado</span>}
    </div>
  </Modal>
}

export default function Natal() {
  const { admin, authenticated, testing } = useAccess()
  const navigate = useNavigate()
  const [config, setConfig] = useState(null)
  const [vales, setVales] = useState([])
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const [letterRead, setLetterRead] = useState(false)
  const [shown, setShown] = useState(null)
  const [popping, setPopping] = useState(null)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [trial, setTrial] = useState({})
  const music = useRef(null)
  const dry = admin || testing // admin e modo de teste nunca gastam os vales dela

  useEffect(() => {
    if (!authenticated) { navigate('/autenticacao', { replace: true }); return undefined }
    let alive = true
    Promise.all([loadNatalConfig(), listVales()])
      .then(([cfg, list]) => { if (alive) { setConfig(cfg); setVales(list) } })
      .catch(err => { console.error(err); if (alive) { setConfig({ ...DEFAULT_CONFIG, failed: true }); setError('Não foi possível carregar a surpresa.') } })
    return () => { alive = false }
  }, [authenticated, navigate])
  // Desativada: quem não é admin volta para o início, sem saber que existe.
  const hidden = config && !config.enabled && !admin
  useEffect(() => { if (hidden) navigate('/', { replace: true }) }, [hidden, navigate])
  // baixa a música enquanto ela lê a abertura, para tocar na hora do toque
  useEffect(() => { const player = createPlayer(preloadMilonga()); music.current = player; return () => { player.stop(); music.current = null } }, [])
  useEffect(() => {
    const onVisible = () => { if (!music.current || !playing) return; if (document.hidden) music.current.pause(); else music.current.play().catch(() => setPlaying(false)) }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [playing])

  const play = () => { setPlaying(true); music.current?.play().catch(err => { console.error(err); setPlaying(false) }) }
  const toggleMusic = () => { if (playing) { music.current?.pause(); setPlaying(false) } else play() }
  const start = () => { setStarted(true); play() }
  const closeLetter = useCallback(() => { setReading(false); setLetterRead(true) }, [])
  const closeVoucher = useCallback(() => setShown(null), [])
  const openLetter = useCallback(() => setReading(true), [])
  const openGift = async vale => {
    if (popping) return
    if (vale.openedAt) { setShown(vale.id); return }
    setPopping(vale.id)
    await wait(1050)
    let next = { ...vale, openedAt: new Date().toISOString() }
    if (!dry) { try { next = (await openVale(vale.id)) || next } catch (err) { console.error(err) } }
    setVales(list => list.map(item => (item.id === vale.id ? next : item)))
    setPopping(null); setShown(vale.id)
  }
  if (!config || hidden) return <main className="nt-shell is-waiting" aria-busy="true" />
  const style = trial.style || config.style, sky = trial.sky || config.sky
  const current = vales.find(item => item.id === shown)
  const hasLetter = Boolean(config.letter.body.trim()) || (admin && !config.failed)
  const letter = config.letter.body.trim() ? config.letter : { ...config.letter, body: '(Prévia: a cartinha ainda está em branco. Escreva em Configurações. Enquanto estiver vazia, ela não vê o envelope.)' }
  const scene = { config, vales, popping, hasLetter, letterRead, onLetter: openLetter, onGift: openGift }
  const pampa = style === 'pampas'

  return <main className={`nt-shell is-${style}`}>
    {!started ? <div className="nt-still" aria-hidden="true">{pampa && <PampaScene {...scene} skyMode={sky} />}</div>
      : pampa ? <PampaScene key={sky} {...scene} skyMode={sky} /> : <TripScene {...scene} />}
    <header className="links-header nt-header">
      <Link className="text-button" to="/" viewTransition><ArrowLeft size={16} />Voltar</Link>
      {started && <button type="button" className="text-button" onClick={toggleMusic}>{playing ? <Pause size={14} aria-hidden="true" /> : <Music size={14} aria-hidden="true" />}{playing ? 'pausar música' : 'tocar música'}</button>}
      <span>rebeca <Heart size={16} fill="currentColor" aria-hidden="true" /><button type="button" className="text-button" onClick={logout}><LogOut size={14} aria-hidden="true" />sair</button></span>
    </header>
    {started ? pampa && <div className="nt-title"><h1>Feliz Natal, meu amor<span aria-hidden="true">.</span></h1><p>{letterRead || !hasLetter ? 'cada bicho do campo trouxe um presente' : 'tem uma cartinha embaixo da cuia'}</p></div> : <section className="nt-start">
      <h1>Feliz Natal, meu amor<span aria-hidden="true">.</span></h1>
      <p>Fiz uma coisa para você. Fica melhor com som.</p>
      <button type="button" className="welcome-links-button nt-start-button" onClick={start}>Abrir <span aria-hidden="true">↗</span></button>
    </section>}
    {error && <p className="nt-error" role="alert">{error}</p>}
    {admin && <aside className="nt-trial" aria-label="Prévia do admin">
      <span>{config.enabled ? 'Ela já vê esta página' : 'Só você vê'} · testar:</span>
      {STYLES.map(item => <button key={item.key} type="button" aria-pressed={style === item.key} onClick={() => setTrial({ ...trial, style: item.key })}>{item.label}</button>)}
      {pampa && <select aria-label="Céu" value={sky} onChange={event => setTrial({ ...trial, sky: event.target.value })}>{SKIES.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</select>}
      <Link to="/configuracoes">configurar</Link>
    </aside>}
    {reading && <Letter letter={letter} onClose={closeLetter} />}
    {current && <Voucher vale={current} number={vales.indexOf(current) + 1} dry={dry} admin={admin} onClose={closeVoucher} onClaimed={next => setVales(list => list.map(item => (item.id === next.id ? next : item)))} />}
  </main>
}
