import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { loadCallList } from '../../data/callList'
import { COSTUMES, HATS, ITEMS, OUTFITS, PEOPLE, TRAVELS, cleanMessenger, costumeOf } from '../../data/messenger'
import { loadMessengers, saveMessengers } from '../../data/messengerStore'
import { PALETTES, TEMPLATES, paletteOf } from '../../data/voucherStyles'
import { GROUPS, ITEMS as THINGS, OCCASIONS, occasionOf, setOccasion, toggleItem } from '../../data/sceneItems'
import { loadScene, saveScene } from '../../data/sceneStore'
import { InviteCard } from '../home/Invite'
import { ItemIcon } from '../home/SceneArt'
import Messenger, { Doll } from '../home/Messenger'
import VoucherArt from '../natal/VoucherArt'
import { Choice, Field, Toggles } from './controls'
import Status from './Status'
import { useAutosave } from './useAutosave'
import '../../styles/home.css'

const HOURS = [{ key: 'agora', label: 'Agora' }, { key: '6.2', label: 'Amanhecer' }, { key: '14', label: 'Tarde' }, { key: '19.7', label: 'Pôr do sol' }, { key: '22.5', label: 'Noite' }]
const PARTS = [{ key: 'fantasia', label: 'Fantasias' }, { key: 'person', label: 'Quem' }, { key: 'travel', label: 'Chegada' }, { key: 'hat', label: 'Chapéu' }, { key: 'outfit', label: 'Roupa' }, { key: 'item', label: 'Na mão' }, { key: 'convite', label: 'Convite' }]
const PIECES = { person: ['Quem entrega', PEOPLE], travel: ['Como chega', TRAVELS], hat: ['Chapéu', HATS], outfit: ['Roupa', OUTFITS], item: ['Na mão', ITEMS] }
const colors = PALETTES.map(item => ({ ...item, style: { '--c': item.bg, '--s': item.soft } }))
const BOX = { person: '-52 -178 104 104', hat: '-62 -212 124 124', outfit: '-66 -108 132 132', item: '-18 -156 124 124' }
const Mini = ({ look, part }) => <svg viewBox={BOX[part] || (look.travel === 'balao' ? '-185 -362 370 370' : look.travel === 'cavalo' ? '-140 -268 280 280' : look.travel === 'nuvem' ? '-125 -242 250 250' : '-115 -222 230 230')} aria-hidden="true">{BOX[part] ? <Doll look={look} /> : <Messenger look={look} />}</svg>

export default function HomeSettings() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [calls, setCalls] = useState(null)
  const [looks, setLooks] = useState({})
  const [part, setPart] = useState('fantasia')
  const [hour, setHour] = useState('agora')
  const [error, setError] = useState(false)
  const [scene, setScene] = useState(null)
  const [group, setGroup] = useState('cantinho')
  const { status, queue, retry } = useAutosave(saveMessengers), sceneSave = useAutosave(saveScene)
  useEffect(() => {
    let alive = true
    Promise.all([loadCallList(), loadMessengers(), loadScene()]).then(([list, saved, items]) => { if (alive) { setScene(items); setCalls(list); setLooks(saved) } }).catch(err => { console.error(err); if (alive) setError(true) })
    return () => { alive = false }
  }, [])
  if (error) return <p role="alert" className="st-error">Não foi possível carregar. Recarregue a página.</p>
  if (!calls) return <p className="st-loading">Carregando…</p>
  const call = calls.find(item => item.id === params.get('call')) || calls[0], look = cleanMessenger(looks[call.id])
  const set = (patch, now = true) => { const next = { ...looks, [call.id]: { ...look, ...patch } }; setLooks(next); queue(next, now) }
  const costume = costumeOf(look), changeScene = next => { setScene(next); sceneSave.queue(next, true) }
  const preview = extra => navigate(`/previa-inicio?call=${encodeURIComponent(call.id)}${hour === 'agora' ? '' : `&hora=${hour}`}${extra}`, { viewTransition: true })
  return <section className="st-panel" role="tabpanel" aria-labelledby="tab-inicio">
    <div className="st-heading"><h2>Cena dos pampas</h2><button type="button" className="st-text" onClick={() => preview('')}>Ver a prévia <ArrowUpRight size={15} aria-hidden="true" /></button></div>
    <Choice label="Hora da prévia" options={HOURS} value={hour} onChange={setHour} />
    <p className="st-hint">Só você vê. A página inicial dela continua a de sempre.</p>
    <div className="st-heading"><h2>Elementos</h2><span className="st-row"><Status status={sceneSave.status} onRetry={sceneSave.retry} /><button type="button" className="st-text" onClick={() => preview('&arrumar')}>Arrumar na cena <ArrowUpRight size={15} aria-hidden="true" /></button></span></div>
    <Choice label="Ocasião" options={OCCASIONS} value={occasionOf(scene)} onChange={key => changeScene(setOccasion(scene, key))} />
    <Choice label="Tipo de elemento" look="tabs" options={GROUPS} value={group} onChange={setGroup} />
    <Toggles label={GROUPS.find(item => item.key === group).label} options={THINGS.filter(item => item.group === group)} active={key => Boolean(scene[key])} onToggle={key => changeScene(toggleItem(scene, key))} render={item => <ItemIcon item={item} />} />
    <div className="st-heading"><h2>Mensageiro</h2><Status status={status} onRetry={retry} /></div>
    {calls.length > 1 && <Choice label="Call" options={calls.map(item => ({ key: item.id, label: item.name }))} value={call.id} onChange={id => setParams({ aba: 'inicio', call: id }, { replace: true })} />}
    <div className="st-doll" style={{ '--c': '#fdf8f5', '--s': '#f1e2e3' }}>{part === 'convite' ? <InviteCard look={look} call={call} /> : <svg className={`mg is-${look.travel} is-here`} viewBox={look.travel === 'balao' ? '-190 -364 380 380' : look.travel === 'cavalo' ? '-150 -272 300 284' : '-140 -236 280 250'} role="img" aria-label="Prévia do mensageiro"><Messenger look={look} /></svg>}</div>
    <Choice label="O que mudar" options={PARTS} value={part} onChange={setPart} />
    {part === 'fantasia' && <Choice label="Fantasias" look="grid" options={COSTUMES} value={costume} onChange={key => set(COSTUMES.find(item => item.key === key).look)} render={item => <Mini look={{ ...look, ...item.look }} />} />}
    {PIECES[part] && <Choice key={part} label={PIECES[part][0]} look="grid" options={PIECES[part][1]} value={look[part]} onChange={key => set({ [part]: key })} render={item => <Mini look={{ ...look, [part]: item.key }} part={part} />} />}
    {(part === 'outfit' || part === 'travel') && <Choice label="Cor da roupa" look="swatch" options={colors} value={look.tone} onChange={tone => set({ tone })} />}
    {part === 'hat' && <Choice label="Cor do chapéu" look="swatch" options={colors} value={look.hatTone} onChange={hatTone => set({ hatTone })} />}
    {part === 'convite' && <>
      <Choice label="Desenho do convite" look="tile" options={TEMPLATES} value={look.art} onChange={art => set({ art })} render={item => <VoucherArt template={item.key} palette={paletteOf(item.tone)} aria-hidden="true" />} />
      <Choice label="Cor do convite" look="swatch" options={colors} value={look.inviteTone} onChange={inviteTone => set({ inviteTone })} />
      <Field label="Título" max={60} value={look.title} placeholder={call.title || 'Nossa próxima call'} onChange={title => set({ title }, false)} />
      <Field label="Recado" max={240} rows={2} value={look.text} onChange={text => set({ text }, false)} />
    </>}
  </section>
}
