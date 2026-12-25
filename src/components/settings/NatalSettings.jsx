import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { DEFAULT_CONFIG, addVale, ensureVales, listVales, loadNatalConfig, removeVale, saveNatalConfig, updateVale } from '../../data/natal'
import { TEMPLATES, cleanVale, paletteOf } from '../../data/voucherStyles'
import { SKIES, skyAt } from '../../utils/pampaSky'
import { cleanInitials } from '../../utils/starLetters'
import { milonga } from '../../utils/milonga'
import VoucherArt from '../natal/VoucherArt'
import SectionSwitch from '../SectionSwitch'
import { Choice, Field, Switch } from './controls'
import Status from './Status'
import ValeEditor from './ValeEditor'
import { useAutosave } from './useAutosave'

const PARTS = [{ key: 'cena', label: 'Cena' }, { key: 'carta', label: 'Cartinha' }, { key: 'vales', label: 'Presentes' }]
// miniatura do céu com as cores de verdade
const Sky = ({ mode }) => { const hours = mode === 'anoitecer' ? [19.3, 20.4, 22] : mode === 'noite' ? [22] : [6, 12, 19.6, 22]; return <i className="st-sky" aria-hidden="true">{hours.map(hour => { const sky = skyAt(hour); return <i key={hour} style={{ background: `linear-gradient(${sky.top}, ${sky.mid} 45%, ${sky.low} 66%, ${sky.near} 67%, ${sky.ground})` }} /> })}</i> }

export default function NatalSettings() {
  const navigate = useNavigate()
  const [config, setConfig] = useState(null)
  const [vales, setVales] = useState(null)
  const [part, setPart] = useState('cena')
  const [selected, setSelected] = useState(null)
  const [choosing, setChoosing] = useState(false)
  const [error, setError] = useState('')
  const { status, queue, retry } = useAutosave(saveNatalConfig)
  const strip = useRef(null)

  useEffect(() => {
    let alive = true
    loadNatalConfig().then(cfg => { if (alive) setConfig(cfg) }).catch(err => { console.error(err); if (alive) setError('Não foi possível carregar. Recarregue a página.') })
    ensureVales().then(listVales).then(list => { if (alive) { setVales(list); setSelected(list[0]?.id ?? null) } }).catch(err => { console.error(err); if (alive) setError('Não foi possível carregar os presentes. Recarregue a página.') })
    return () => { alive = false }
  }, [])

  const set = (patch, now) => { const next = { ...config, ...patch }; setConfig(next); queue(next, now) }
  const attempt = async (action, message) => { setError(''); try { await action() } catch (err) { console.error(err); setError(message) } }
  const replace = next => setVales(list => list.map(item => (item.id === next.id ? next : item)))
  const create = vale => attempt(async () => {
    const made = await addVale({ ...vale, openedAt: null, downloadedAt: null, position: Math.max(0, ...vales.map(item => item.position)) + 1 })
    setVales(list => [...list, made]); setSelected(made.id); setChoosing(false)
    window.setTimeout(() => strip.current?.scrollTo({ left: 9999, behavior: 'smooth' }), 60)
  }, 'Não foi possível criar o presente.')
  const drop = vale => attempt(async () => { await removeVale(vale.id); const rest = vales.filter(item => item.id !== vale.id); setVales(rest); setSelected(rest[Math.max(0, vales.indexOf(vale) - 1)]?.id ?? null) }, 'Não foi possível excluir.')
  const wrap = vale => attempt(async () => replace(await updateVale(vale.id, { openedAt: null, downloadedAt: null })), 'Não foi possível embrulhar de novo.')
  const move = (vale, delta) => attempt(async () => {
    const at = vales.indexOf(vale), other = vales[at + delta]
    if (!other) return
    const list = [...vales]; list[at] = other; list[at + delta] = vale
    const ordered = list.map((item, i) => ({ ...item, position: i + 1 }))
    setVales(ordered)
    await Promise.all(ordered.filter((item, i) => list[i].position !== item.position).map(item => updateVale(item.id, { position: item.position })))
  }, 'Não foi possível mudar a ordem.')

  if (!config) return error ? <p role="alert" className="st-error">{error}</p> : <p className="st-loading">Carregando…</p>
  const current = vales?.find(item => item.id === selected)
  return <>
    <div className="st-block"><Switch label="Mostrar para ela" hint={config.enabled ? 'O botão Natal aparece na página inicial' : 'Só você vê'} checked={config.enabled} onChange={enabled => set({ enabled }, true)} />
      <button type="button" className="st-text" onClick={() => { milonga.play(); navigate('/natal', { viewTransition: true }) }}>Ver a cena <ArrowUpRight size={15} aria-hidden="true" /></button></div>
    <div className="st-parts"><SectionSwitch options={PARTS} value={part} onChange={setPart} label="Natal" />{part !== 'vales' && <Status status={status} onRetry={retry} />}</div>
    {error && <p role="alert" className="st-error">{error}</p>}

    {part === 'cena' && <section key="cena" className="st-panel" role="tabpanel" aria-labelledby="tab-cena">
      <Choice label="Céu" look="card" options={SKIES} value={config.sky} onChange={sky => set({ sky }, true)} render={item => <Sky mode={item.key} />} />
      <div className="st-pair is-title"><Field label="Título" max={60} value={config.title} placeholder="Sem título" onChange={title => set({ title })} /><Field label="Iniciais nas estrelas" max={3} className="is-short" value={config.initials} onChange={initials => set({ initials: cleanInitials(initials) })} /></div>
      {config.title !== DEFAULT_CONFIG.title && <button type="button" className="st-text" onClick={() => set({ title: DEFAULT_CONFIG.title }, true)}>Voltar ao título original</button>}
    </section>}

    {part === 'carta' && <section key="carta" className="st-panel" role="tabpanel" aria-labelledby="tab-carta">
      <div className="st-letter">
        <input aria-label="Título da cartinha" maxLength={120} placeholder="Título" value={config.letter.title} onChange={event => set({ letter: { ...config.letter, title: event.target.value } })} />
        <textarea aria-label="Texto da cartinha" maxLength={6000} placeholder="Escreva aqui…" value={config.letter.body} onChange={event => set({ letter: { ...config.letter, body: event.target.value } })} />
        <input aria-label="Assinatura" className="is-sign" maxLength={120} placeholder="Assinatura" value={config.letter.signature} onChange={event => set({ letter: { ...config.letter, signature: event.target.value } })} />
      </div>
      {!config.letter.body.trim() && <p className="st-hint">Enquanto estiver em branco, o envelope não aparece para ela.</p>}
    </section>}

    {part === 'vales' && <section key="vales" className="st-panel" role="tabpanel" aria-labelledby="tab-vales">
      {!vales ? <p className="st-loading">Carregando…</p> : <>
        <div className="st-strip" ref={strip}>
          {vales.map((vale, i) => <button key={vale.id} type="button" className={vale.id === selected && !choosing ? 'is-on' : ''} aria-pressed={vale.id === selected && !choosing} aria-label={`Editar ${vale.title || 'vale sem nome'}`} onClick={() => { setSelected(vale.id); setChoosing(false) }}>
            <VoucherArt template={vale.template} palette={paletteOf(vale.tone)} aria-hidden="true" /><span>{i + 1}</span>{vale.downloadedAt && <em>baixado</em>}</button>)}
          <button type="button" className={`is-new ${choosing || !vales.length ? 'is-on' : ''}`} aria-label="Novo presente" onClick={() => setChoosing(true)}><Plus size={22} /></button>
        </div>
        {choosing || !current ? <div className="st-gallery"><h3>Escolha um modelo</h3><div>{TEMPLATES.map(item => <button key={item.key} type="button" onClick={() => create(cleanVale({ ...item, template: item.key }))}><VoucherArt template={item.key} palette={paletteOf(item.tone)} aria-hidden="true" /><span>{item.label}</span></button>)}</div></div>
          : <ValeEditor key={current.id} vale={current} number={vales.indexOf(current) + 1} count={vales.length} onChange={replace} onMove={delta => move(current, delta)} onCopy={() => create(current)} onRemove={() => drop(current)} onWrap={() => wrap(current)} />}
      </>}
    </section>}
  </>
}
