import { useState } from 'react'
import { ChevronDown, ChevronUp, Copy, Trash2 } from 'lucide-react'
import { FONTS, FORMATS, PALETTES, TEMPLATES, paletteOf } from '../../data/voucherStyles'
import { updateVale } from '../../data/natal'
import VoucherArt from '../natal/VoucherArt'
import VoucherCard from '../natal/VoucherCard'
import { Choice, Confirm, Field } from './controls'
import { useAutosave } from './useAutosave'
import Status from './Status'

const DESIGN = ['title', 'description', 'template', 'tone', 'format', 'font', 'from', 'to', 'note']
const design = vale => Object.fromEntries(DESIGN.map(key => [key, vale[key]]))
const fonts = FONTS.map(font => ({ ...font, style: { fontFamily: font.css, fontSize: `${Math.round(17 * font.scale)}px` } }))
const colors = PALETTES.map(item => ({ ...item, style: { '--c': item.bg, '--s': item.soft } }))

// Editor de um vale: a prévia é o próprio vale, e tudo se salva sozinho.
export default function ValeEditor({ vale, number, count, onChange, onMove, onCopy, onRemove, onWrap }) {
  const [more, setMore] = useState(Boolean(vale.note || vale.from))
  const { status, queue, retry } = useAutosave(patch => updateVale(vale.id, patch))
  const set = (patch, now) => { const next = { ...vale, ...patch }; onChange(next); queue(design(next), now) }
  // trocar o modelo leva a cor e a letra dele; o texto só muda se ainda for o do modelo anterior
  const setTemplate = key => {
    const old = TEMPLATES.find(item => item.key === vale.template), next = TEMPLATES.find(item => item.key === key)
    set({ template: key, tone: next.tone, font: next.font, ...(!vale.title.trim() || vale.title === old?.title ? { title: next.title } : {}), ...(!vale.description.trim() || vale.description === old?.description ? { description: next.description } : {}) }, true)
  }
  const state = vale.downloadedAt ? 'Ela já baixou' : vale.openedAt ? 'Ela já abriu' : 'Fechado'
  return <div className="st-editor">
    <div className={`st-preview is-${vale.format}`}><VoucherCard vale={vale} number={number} /></div>
    <div className="st-tools">
      <span>{state}</span>
      {(vale.openedAt || vale.downloadedAt) && <button type="button" className="st-text" onClick={onWrap}>Embrulhar de novo</button>}
      <Status status={status} onRetry={retry} />
      <button type="button" className="st-icon" aria-label="Mover para antes" disabled={number === 1} onClick={() => onMove(-1)}><ChevronUp size={18} /></button>
      <button type="button" className="st-icon" aria-label="Mover para depois" disabled={number === count} onClick={() => onMove(1)}><ChevronDown size={18} /></button>
      <button type="button" className="st-icon" aria-label="Duplicar vale" onClick={onCopy}><Copy size={16} /></button>
      <Confirm className="st-icon" ask="Excluir?" label="Excluir vale" onConfirm={onRemove}><Trash2 size={16} /></Confirm>
    </div>
    <Choice label="Modelo" look="tile" options={TEMPLATES} value={vale.template} onChange={setTemplate} render={item => <VoucherArt template={item.key} palette={paletteOf(item.tone)} aria-hidden="true" />} />
    <Choice label="Cor" look="swatch" options={colors} value={vale.tone} onChange={tone => set({ tone }, true)} />
    <div className="st-pair"><Choice label="Letra" options={fonts} value={vale.font} onChange={font => set({ font }, true)} /><Choice label="Formato" options={FORMATS} value={vale.format} onChange={format => set({ format }, true)} /></div>
    <Field label="Nome" max={60} value={vale.title} onChange={title => set({ title })} />
    <Field label="Texto" max={180} rows={2} value={vale.description} onChange={description => set({ description })} />
    {more ? <div className="st-trio"><Field label="De" max={24} value={vale.from} onChange={from => set({ from })} /><Field label="Para" max={24} value={vale.to} onChange={to => set({ to })} /><Field label="Observação" max={40} value={vale.note} placeholder="sem prazo" onChange={note => set({ note })} /></div>
      : <button type="button" className="st-text" onClick={() => setMore(true)}>De, para e observação</button>}
  </div>
}
