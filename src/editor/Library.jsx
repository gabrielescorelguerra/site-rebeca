import { useState } from 'react'
import { ArrowDown, ArrowUp, LayoutTemplate } from 'lucide-react'
import { blockLabels, blockMeta } from './blockMeta'
import { templateOptions } from '../data/templates'
import { CALL_GROUPS, READY_CALLS } from '../data/readyCalls'
import ArtGrid from './ArtGrid'
import CardsPanel from './CardsPanel'

function preview(block) {
  const p = block.props || {}
  return p.text || p.title || p.label || p.name || p.url || ''
}

export default function Library({ blocks, selectedId, onSelect, onPaletteDown, onInsert, onMoveBy, onTemplate, cards }) {
  const [tab, setTab] = useState('add')
  return <div className="library">
    <div className="inspector-tabs" role="tablist" aria-label="Biblioteca">
      {[['add', 'Blocos'], ['templates', 'Modelos'], ['layers', 'Camadas'], ['cards', 'Salvos']].map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'active' : ''} type="button" onClick={() => setTab(key)}>{label}</button>)}
    </div>
    {tab === 'add' && <>
      {[['Conteúdo', false], ['Ela participa', true]].map(([title, interactive]) => <div key={title}>
        <h3 className="palette-group">{title}</h3>
        <div className="palette">
          {blockMeta.filter(item => Boolean(item.interactive) === interactive).map(({ type, icon: Icon, hint }) => <button
            key={type} type="button" className="palette-item" title={hint}
            onPointerDown={event => onPaletteDown(event, type)}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onInsert(type, null) } }}
          ><Icon size={18} aria-hidden="true" /><strong>{blockLabels[type]}</strong></button>)}
        </div>
      </div>)}
    </>}
    {tab === 'layers' && <ol className="layers">
      {blocks.map((block, index) => <li key={block.id} className={selectedId === block.id ? 'active' : ''}>
        <button type="button" className="layer-main" onClick={() => onSelect(block.id)}><strong>{blockLabels[block.type]}</strong><span>{preview(block)}</span></button>
        <button type="button" aria-label="Mover para cima" disabled={index === 0} onClick={() => onMoveBy(block.id, -1)}><ArrowUp size={13} /></button>
        <button type="button" aria-label="Mover para baixo" disabled={index === blocks.length - 1} onClick={() => onMoveBy(block.id, 1)}><ArrowDown size={13} /></button>
      </li>)}
      {!blocks.length && <li className="section-help">Nenhum bloco ainda.</li>}
    </ol>}
    {tab === 'cards' && <CardsPanel {...cards} />}
    {tab === 'templates' && <ArtGrid label="Convites prontos" groups={[...CALL_GROUPS, { key: 'layout', label: 'Só o layout' }]} items={READY_CALLS} onPick={onTemplate}>
      <div className="templates">{templateOptions.map(([key, label, note]) => <button key={key} type="button" className="template-card" onClick={() => onTemplate(key)}><LayoutTemplate size={18} aria-hidden="true" /><strong>{label}</strong><small>{note}</small></button>)}</div>
    </ArtGrid>}
  </div>
}
