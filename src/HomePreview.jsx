import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Check, Heart, LogOut, Move } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { logout, useAccess } from './lib/access'
import { loadCallList } from './data/callList'
import { cleanMessenger } from './data/messenger'
import { loadMessengers } from './data/messengerStore'
import { cleanScene, itemOf, scaleAt } from './data/sceneItems'
import { loadScene, saveScene } from './data/sceneStore'
import { DEFAULT_CONFIG, loadNatalConfig } from './data/natal'
import { greeting, randomAffectionateName, randomAffectionatePhrase } from './utils/random'
import { reduceMotion } from './utils/motion'
import { milonga } from './utils/milonga'
import PampaScene from './components/natal/PampaScene'
import Invite from './components/home/Invite'
import Messenger from './components/home/Messenger'
import { Effect, Thing } from './components/home/SceneArt'
import { Handle, Notebook, Radio, Spot } from './components/home/Things'
import Status from './components/settings/Status'
import { useAutosave } from './components/settings/useAutosave'
import './styles/natal.css'
import './styles/home.css'

const NONE = []
const itemLabel = key => itemOf(key).label ?? { radio: 'Radinho', caderno: 'Caderno', mensageiro: 'Mensageiro' }[key]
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
  const [arranging, setArranging] = useState(params.has('arrumar'))
  const [moved, setMoved] = useState(null)
  const [drops, setDrops] = useState(0)
  const { status, queue, retry } = useAutosave(saveScene)
  // grava a cada vez que um elemento é solto
  useEffect(() => { if (drops && moved) queue(moved, true) }, [drops]) // eslint-disable-line react-hooks/exhaustive-deps
  const words = useMemo(() => ({ title: `${greeting(hour === 'real' ? new Date().getHours() : hour)}, ${randomAffectionateName()}.`, phrase: randomAffectionatePhrase() }), [hour])

  useEffect(() => { if (!admin) navigate('/', { replace: true }) }, [admin, navigate])
  useEffect(() => {
    if (!admin) return undefined
    let alive = true
    const safe = (promise, fallback) => promise.catch(err => { console.error(err); if (alive) setError('Parte da cena não carregou. Recarregue a página.'); return fallback })
    Promise.all([safe(loadNatalConfig(), DEFAULT_CONFIG), safe(loadCallList(), []), safe(loadMessengers(), {}), safe(loadScene(), cleanScene())]).then(([natal, calls, looks, scene]) => { if (alive) setData({ natal, scene, call: calls.find(item => item.id === callId), look: cleanMessenger(looks[callId]) }) })
    return () => { alive = false }
  }, [admin, callId])

  // o objeto responde primeiro (página vira, rádio toca) e só depois a tela muda
  const open = useCallback((key, go, wait = 950) => { if (active) return; setActive(key); window.setTimeout(() => { go(); window.setTimeout(() => setActive(null), 500) }, reduceMotion() ? 0 : wait) }, [active])
  const carry = ['hora', 'call'].filter(key => params.has(key)).map(key => `&${key}=${encodeURIComponent(params.get(key))}`).join('')
  const visit = path => () => navigate(path, { viewTransition: true })
  const closeInvite = useCallback(() => setInvite(null), [])
  const move = (key, layout, dx, dy) => setMoved(old => { const now = old ?? data.scene, [x, y] = now[key][layout]; return cleanScene({ items: { ...now, [key]: { ...now[key], [layout]: [x + dx, y + dy] } } }) })
  if (!admin || !data) return <main className="nt-shell" aria-busy="true" />
  const { look, natal, call } = data, scene = moved ?? data.scene, flying = look.travel === 'balao' || look.travel === 'nuvem'
  // o que muda em cada botão da cena; o resto dos elementos é só enfeite
  const buttons = {
    arvore: natal.enabled && { name: 'Natal', label: 'Abrir o Natal', on: active === 'natal', delay: 5, glint: [30, -190], box: [-80, -262, 160, 270], nameY: -276, onOpen: () => { milonga.play(); open('natal', visit('/natal')) } },
    radio: { name: 'Nossos links', label: 'Abrir nossos links', on: active === 'radio', delay: 2.4, glint: [34, -52], box: [-60, -114, 122, 124], nameY: -120, onOpen: () => open('radio', visit(`/links?cena${carry}`)) },
    caderno: { name: 'Caderno de sonhos', label: 'Abrir o Caderno de sonhos', on: active === 'caderno', delay: 0.6, glint: [-44, -40], box: [-72, -60, 170, 72], nameY: -64, onOpen: () => open('caderno', visit(`/links?aba=lista&cena${carry}`)) },
    mensageiro: { name: 'Um convite', label: 'Abrir o convite do mensageiro', on: active === 'convite', sent: Boolean(invite), delay: 1.4, glint: flying ? [-52, -118] : [-64, look.travel === 'pe' ? -86 : -124], box: [-90, look.travel === 'balao' ? -355 : -215, 180, look.travel === 'balao' ? 365 : 225], nameY: 34, onOpen: () => { setArrived(true); open('convite', () => setInvite({ origin: letterSpot() }), 660) } },
  }
  const art = (key, ink, night) => (key === 'radio' ? <Radio ink={ink} night={night} /> : key === 'caderno' ? <Notebook ink={ink} night={night} /> : key === 'mensageiro' ? <Messenger look={look} ink={ink} night={night} /> : <Thing id={key} ink={ink} night={night} />)
  const decor = Object.entries(scene).filter(([, spot]) => spot.wide).map(([key, spot]) => {
    const item = itemOf(key), at = layout => [...spot[layout], scaleAt(item, spot[layout][1], layout)]
    return { key, wide: at('wide'), narrow: at('narrow'), draw: ({ ink, night, scale, away, layout, width }) => {
      if (arranging) return <g transform={`scale(${scale})`}><Handle item={item} label={itemLabel(key)} onMove={(dx, dy) => move(key, layout, dx / width, dy)} onDrop={() => setDrops(count => count + 1)}>{art(key, ink, night)}</Handle></g>
      const button = buttons[key] ? <Spot {...buttons[key]}>{art(key, ink, night)}</Spot> : art(key, ink, night)
      if (key !== 'mensageiro') return <g transform={`scale(${scale})`}>{button}</g>
      return <g className={arrived ? '' : 'np-arrive'} style={{ '--away': `${away}px`, animationDuration: `${Math.max(3.5, away / (look.travel === 'pe' ? 85 : 120))}s`, animationDelay: '2s' }} onAnimationEnd={event => { if (event.animationName === 'np-arrive') setArrived(true) }}><g className={`mg is-${look.travel} np-animal ${arrived ? 'is-here' : 'is-walking'}`} transform={`scale(${scale})`}>{button}</g></g>
    } }
  }).sort((a, b) => a.wide[1] - b.wide[1])
  const overlay = ({ ink, night, width }) => Object.keys(scene).map(key => <Effect key={key} id={key} ink={ink} night={night} width={width} />)
  return <main className="nt-shell ho-shell is-ready">
    <PampaScene config={natal} skyMode={hour} vales={NONE} popping={null} hasLetter={false} home tulips={Boolean(scene.tulipas)} decor={decor} overlay={overlay} />
    <header className="links-header nt-header">
      <Link className="text-button" to={`/configuracoes?aba=inicio&call=${encodeURIComponent(callId)}`} viewTransition><ArrowLeft size={16} />Configurações</Link>
      {!error && <button type="button" className="ho-arrange" aria-pressed={arranging} onClick={() => { setArrived(true); setArranging(!arranging) }}>{arranging ? <Check size={15} aria-hidden="true" /> : <Move size={15} aria-hidden="true" />}<span>{arranging ? 'Pronto' : 'Arrumar'}</span></button>}
      <span>rebeca <Heart size={16} fill="currentColor" aria-hidden="true" /><button type="button" className="text-button" onClick={logout}><LogOut size={14} aria-hidden="true" />sair</button></span>
    </header>
    <div className="nt-title ho-title"><h1>{words.title}</h1><p>{words.phrase}</p></div>
    {arranging && <div className="ho-status"><Status status={status} onRetry={retry} /></div>}
    {error && <p className="nt-error" role="alert">{error}</p>}
    {invite && <Invite look={look} call={call} origin={invite.origin} onClose={closeInvite} onAccept={callId === 'main' ? visit('/planejamento') : undefined} />}
  </main>
}
