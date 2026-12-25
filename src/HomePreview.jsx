import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Heart, LogOut } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { logout, useAccess } from './lib/access'
import { loadCallList } from './data/callList'
import { cleanMessenger } from './data/messenger'
import { loadMessengers } from './data/messengerStore'
import { DEFAULT_CONFIG, loadNatalConfig } from './data/natal'
import { greeting, randomAffectionateName, randomAffectionatePhrase } from './utils/random'
import { reduceMotion } from './utils/motion'
import { milonga } from './utils/milonga'
import PampaScene, { Tree } from './components/natal/PampaScene'
import Invite from './components/home/Invite'
import Messenger from './components/home/Messenger'
import { Notebook, Radio, Spot } from './components/home/Things'
import './styles/natal.css'
import './styles/home.css'

const NONE = []
// onde está a carta na mão do mensageiro, para o envelope grande partir dali
function letterSpot() {
  const paper = document.querySelector('.mg-letter rect')
  if (!paper) return null
  const box = paper.getBoundingClientRect(), tint = getComputedStyle(paper).fill.match(/\d+/g)
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width, light: tint ? Math.min(1, tint[0] / 255) : 1 }
}

// Prévia (só admin) da cena dos pampas como tela principal. A página inicial de verdade continua em App.jsx.
export default function HomePreview() {
  const { admin } = useAccess()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const callId = params.get('call') || 'main', asked = Number(params.get('hora')), hour = params.has('hora') && Number.isFinite(asked) ? asked : 'real'
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [active, setActive] = useState(null)
  const [arrived, setArrived] = useState(reduceMotion)
  const [invite, setInvite] = useState(null)
  const words = useMemo(() => ({ title: `${greeting(hour === 'real' ? new Date().getHours() : hour)}, ${randomAffectionateName()}.`, phrase: randomAffectionatePhrase() }), [hour])

  useEffect(() => { if (!admin) navigate('/', { replace: true }) }, [admin, navigate])
  useEffect(() => {
    if (!admin) return undefined
    let alive = true
    const safe = (promise, fallback) => promise.catch(err => { console.error(err); if (alive) setError('Parte da cena não carregou. Recarregue a página.'); return fallback })
    Promise.all([safe(loadNatalConfig(), DEFAULT_CONFIG), safe(loadCallList(), []), safe(loadMessengers(), {})]).then(([natal, calls, looks]) => { if (alive) setData({ natal, call: calls.find(item => item.id === callId), look: cleanMessenger(looks[callId]) }) })
    return () => { alive = false }
  }, [admin, callId])

  // o objeto responde primeiro (página vira, rádio toca) e só depois a tela muda
  const open = useCallback((key, go, wait = 950) => { if (active) return; setActive(key); window.setTimeout(() => { go(); window.setTimeout(() => setActive(null), 500) }, reduceMotion() ? 0 : wait) }, [active])
  const visit = path => () => navigate(path, { viewTransition: true })
  const closeInvite = useCallback(() => setInvite(null), [])
  if (!admin || !data) return <main className="nt-shell" aria-busy="true" />
  const { look, natal, call } = data, flying = look.travel === 'balao' || look.travel === 'nuvem'
  const decor = [
    { key: 'natal', wide: [0.318, 786, 1.08], narrow: [0.115, 806, 0.74], draw: ({ ink, night, scale }) => <g transform={`scale(${scale})`}><Spot name="Natal" label="Abrir o Natal" on={active === 'natal'} delay={5} glint={[30, -190]} box={[-80, -262, 160, 270]} nameY={-276} onOpen={() => { milonga.play(); open('natal', visit('/natal')) }}><Tree ink={ink} night={night} /></Spot></g> },
    { key: 'radio', wide: [0.1, 800, 1.02], narrow: [0.885, 872, 0.74], draw: ({ ink, night, scale }) => <g transform={`scale(${scale})`}><Spot name="Nossos links" label="Abrir nossos links" on={active === 'radio'} delay={2.4} glint={[34, -52]} box={[-60, -114, 122, 124]} nameY={-120} onOpen={() => open('radio', visit('/links'))}><Radio ink={ink} night={night} /></Spot></g> },
    { key: 'caderno', wide: [0.2, 862, 1.12], narrow: [0.2, 874, 0.86], draw: ({ ink, night, scale }) => <g transform={`scale(${scale})`}><Spot name="Caderno de sonhos" label="Abrir o Caderno de sonhos" on={active === 'caderno'} delay={0.6} glint={[-44, -40]} box={[-72, -60, 170, 72]} nameY={-64} onOpen={() => open('caderno', visit('/links?aba=lista'))}><Notebook ink={ink} night={night} /></Spot></g> },
    { key: 'mensageiro', wide: [0.81, 812, 1.12], narrow: [0.62, 742, 0.66], draw: ({ ink, night, scale, away }) => <g className={arrived ? '' : 'np-arrive'} style={{ '--away': `${away}px`, animationDuration: `${Math.max(3.5, away / (look.travel === 'pe' ? 85 : 120))}s`, animationDelay: '2s' }} onAnimationEnd={event => { if (event.animationName === 'np-arrive') setArrived(true) }}>
      <g className={`mg is-${look.travel} np-animal ${arrived ? 'is-here' : 'is-walking'}`} transform={`scale(${scale})`}><Spot name="Um convite" label="Abrir o convite do mensageiro" on={active === 'convite'} sent={Boolean(invite)} delay={1.4} glint={flying ? [-52, -118] : [-64, look.travel === 'pe' ? -86 : -124]} box={[-90, look.travel === 'balao' ? -355 : -215, 180, look.travel === 'balao' ? 365 : 225]} nameY={34} onOpen={() => { setArrived(true); open('convite', () => setInvite({ origin: letterSpot() }), 660) }}><Messenger look={look} ink={ink} night={night} /></Spot></g>
    </g> },
  ]
  const shown = natal.enabled ? decor : decor.filter(item => item.key !== 'natal')
  return <main className="nt-shell ho-shell is-ready">
    <PampaScene config={natal} skyMode={hour} vales={NONE} popping={null} hasLetter={false} tree={false} decor={shown} />
    <header className="links-header nt-header">
      <Link className="text-button" to={`/configuracoes?aba=inicio&call=${encodeURIComponent(callId)}`} viewTransition><ArrowLeft size={16} />Configurações</Link>
      <span>rebeca <Heart size={16} fill="currentColor" aria-hidden="true" /><button type="button" className="text-button" onClick={logout}><LogOut size={14} aria-hidden="true" />sair</button></span>
    </header>
    <div className="nt-title ho-title"><h1>{words.title}</h1><p>{words.phrase}</p></div>
    {error && <p className="nt-error" role="alert">{error}</p>}
    {invite && <Invite look={look} call={call} origin={invite.origin} onClose={closeInvite} onAccept={callId === 'main' ? visit('/planejamento') : undefined} />}
  </main>
}
