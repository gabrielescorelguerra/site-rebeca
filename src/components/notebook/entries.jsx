import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CATEGORIES, LEVELS, MAX_PHOTOS, categoryOf, fromDateInput, toDateInput } from '../../data/bucketIdeas'
import { uploadImage } from '../../data/media'

const dateLabel = value => { const d = new Date(value); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '') }
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Bolinha desenhada à mão (um círculo que não fecha direito) e o visto de caneta.
const Ring = () => <svg viewBox="0 0 28 28" aria-hidden="true"><path className="bk-ring" d="M14.6 3.4c5.6.2 10.2 4.6 9.9 10.4-.3 5.9-5 10.4-10.8 10.2C7.9 23.8 3.6 19.4 3.7 13.6 3.8 8.4 7.7 4 13 3.6c1.5-.1 2.6.1 3.4.6" /><path className="bk-tick" pathLength="1" d="M8 14.6c1.3 1.1 2.6 2.6 3.7 4.3 2.2-4.6 6-9.4 11.8-13.6" /></svg>

export function Level({ value, onChange, label = 'Nível' }) {
  return <div className="bk-level" role="radiogroup" aria-label={label}>
    <span className="bk-field-name">{label}</span>
    {LEVELS.map(level => <button key={level.value} type="button" role="radio" aria-checked={value === level.value} aria-label={`${level.value} de 5, ${level.label}`} className={level.value <= value ? 'on' : ''} onClick={() => onChange(level.value)} />)}
    <span className="bk-level-name">{LEVELS.find(level => level.value === value)?.label}</span>
  </div>
}

function PhotoEditor({ photos, onChange, onError }) {
  const [uploading, setUploading] = useState(false)
  const add = async files => {
    const room = MAX_PHOTOS - photos.length
    if (!files.length || room <= 0) return
    setUploading(true)
    try {
      const urls = []
      for (const file of [...files].slice(0, room)) urls.push(await uploadImage(file))
      onChange([...photos, ...urls].slice(0, MAX_PHOTOS))
    } catch (err) { onError(err.message || 'Não foi possível enviar a foto.') } finally { setUploading(false) }
  }
  return <div className="bk-edit-photos">
    {photos.map((url, index) => <span key={url}><img src={url} alt={`Foto ${index + 1}`} /><button type="button" aria-label={`Remover foto ${index + 1}`} onClick={() => onChange(photos.filter(photo => photo !== url))}>×</button></span>)}
    {photos.length < MAX_PHOTOS && <label className="bk-upload">{uploading ? 'Enviando…' : '+ foto'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={uploading} onChange={event => { add(event.target.files); event.target.value = '' }} /></label>}
  </div>
}

// O outro caderno mostra o que está sendo escrito aqui.
function useLiveDraft(onWrite, kind, item, text) {
  useEffect(() => { onWrite?.({ kind, item, text }) }, [onWrite, kind, item, text])
  useEffect(() => () => onWrite?.(null), [onWrite])
}

// "Fizemos": quando, como foi e fotos, tudo opcional, na própria linha.
function CaptureForm({ item, onSubmit, onCancel, onError, onWrite }) {
  const [draft, setDraft] = useState({ date: toDateInput(item.doneAt), memory: item.memory, photos: item.photos })
  useLiveDraft(onWrite, 'fizemos', item.id, draft.memory)
  const [busy, setBusy] = useState(false)
  const set = patch => setDraft(current => ({ ...current, ...patch }))
  const submit = async event => {
    event.preventDefault()
    setBusy(true)
    await onSubmit(item, { done: true, doneAt: fromDateInput(draft.date) || new Date().toISOString(), memory: draft.memory.trim(), photos: draft.photos })
    setBusy(false)
  }
  return <form className="bk-edit bk-capture" onSubmit={submit}>
    <h3 className="bk-name"><span>{item.title}</span></h3>
    <label>Quando<input type="date" required max={toDateInput()} value={draft.date} onChange={event => set({ date: event.target.value })} /></label>
    <label>Como foi?<textarea rows={2} maxLength={1000} autoFocus placeholder="Uma frase para lembrar depois" value={draft.memory} onChange={event => set({ memory: event.target.value })} /></label>
    <PhotoEditor photos={draft.photos} onChange={photos => set({ photos })} onError={onError} />
    <div className="bk-edit-actions">
      <button type="submit" className="bk-primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
      <button type="button" className="bk-text-button" onClick={onCancel}>Agora não</button>
    </div>
  </form>
}

function EditForm({ item, onSubmit, onCancel, onRemove, onError, onWrite }) {
  const [draft, setDraft] = useState({ ...item, date: toDateInput(item.doneAt) })
  const [before] = useState({ ...item, date: toDateInput(item.doneAt) })
  useLiveDraft(onWrite, 'editar', item.id, draft.title)
  const [busy, setBusy] = useState(false)
  const set = patch => setDraft(current => ({ ...current, ...patch }))
  const submit = async event => {
    event.preventDefault()
    if (!draft.title.trim()) { onError('Escreva um título para a ideia.'); return }
    setBusy(true)
    const patch = { title: draft.title.trim(), note: draft.note.trim(), category: draft.category, level: draft.level, memory: draft.memory.trim(), photos: draft.photos }
    if (before.done && draft.date !== before.date) patch.doneAt = fromDateInput(draft.date) || before.doneAt
    await onSubmit(item, patch, before)
    setBusy(false)
  }
  return <form className="bk-edit" onSubmit={submit}>
    <label>Título<input required maxLength={140} value={draft.title} onChange={event => set({ title: event.target.value })} /></label>
    <label>Detalhes<textarea rows={2} maxLength={600} value={draft.note} onChange={event => set({ note: event.target.value })} /></label>
    {item.done && <label>Quando aconteceu<input type="date" required max={toDateInput()} value={draft.date} onChange={event => set({ date: event.target.value })} /></label>}
    <label>Lembrança<textarea rows={2} maxLength={1000} placeholder={item.done ? 'Como foi?' : 'Para escrever depois de fazer'} value={draft.memory} onChange={event => set({ memory: event.target.value })} /></label>
    <div className="bk-cats" role="radiogroup" aria-label="Categoria">{CATEGORIES.map(category => <button key={category.key} type="button" role="radio" aria-checked={draft.category === category.key} onClick={() => set({ category: category.key })}>{category.label}</button>)}</div>
    <Level value={draft.level} onChange={level => set({ level })} />
    <PhotoEditor photos={draft.photos} onChange={photos => set({ photos })} onError={onError} />
    <div className="bk-edit-actions">
      <button type="submit" className="bk-primary" disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
      <button type="button" className="bk-text-button" onClick={onCancel}>Cancelar</button>
      <button type="button" className="bk-text-button danger" onClick={() => { if (window.confirm(`Excluir “${item.title}”?`)) onRemove(item) }}>Excluir</button>
    </div>
  </form>
}

const Meta = ({ item, who, date, children, live }) => live?.note ? <p className="bk-meta is-live">{live.note}</p> : <p className="bk-meta">{[date, categoryOf(item.category).label.toLowerCase(), who].filter(Boolean).join(' · ')}{children}</p>

export function Idea({ item, index, who, mode, setMode, picked, fx = '', handlers, ghost, live }) {
  const close = () => setMode(null)
  return <li id={ghost ? undefined : `idea-${item.id}`} style={{ '--i': Math.min(index, 8) }} className={`bk-idea ${picked ? 'is-picked' : ''} ${mode ? 'is-open' : ''} ${live?.self ? 'is-ghost' : ''} ${fx}`} aria-hidden={live?.self || undefined} inert={Boolean(live?.self)}>
    {mode === 'capture' ? <CaptureForm item={item} onSubmit={handlers.finish} onCancel={close} onError={handlers.error} onWrite={handlers.write} />
      : mode === 'edit' ? <EditForm item={item} onSubmit={async (it, patch, before) => { if (await handlers.save(it.id, patch, before)) close() }} onCancel={close} onRemove={handlers.remove} onError={handlers.error} onWrite={handlers.write} />
        : <>
          <button type="button" className="bk-check" aria-label={`Marcar como feita: ${item.title}`} title="Fizemos" onClick={() => setMode({ id: item.id, kind: 'capture' })}><Ring /></button>
          <div className="bk-body">
            <h3 className="bk-name"><span className="bk-ink">{live?.title || item.title}</span></h3>
            {item.note && <p className="bk-note">{item.note}</p>}
            <Meta item={item} who={who} live={live} />
            {item.photos.length > 0 && <ul className="bk-thumbs">{item.photos.map((url, i) => <li key={url}><button type="button" onClick={() => handlers.zoom({ url, item })} aria-label={`Ver foto ${i + 1} de ${item.title}`}><img src={url} alt="" loading="lazy" draggable="false" /></button></li>)}</ul>}
          </div>
          <div className="bk-actions">
            <button type="button" className="bk-edit-link" aria-label={`Editar ${item.title}`} onClick={() => setMode({ id: item.id, kind: 'edit' })}>editar</button>
          </div>
        </>}
  </li>
}

// Uma lembrança: a mesma linha das ideias, com data, frase e a foto pequena à direita.
export function Memory({ item, index, who, mode, setMode, arriving, fx = '', handlers, ghost, live }) {
  const [main, ...rest] = item.photos
  return <li id={ghost ? undefined : `memory-${item.id}`} style={{ '--i': Math.min(index, 8) }} className={`bk-idea bk-moment ${arriving ? 'is-arriving' : ''} ${mode ? 'is-open' : ''} ${fx}`}>
    {mode === 'edit' ? <EditForm item={item} onSubmit={async (it, patch, before) => { if (await handlers.save(it.id, patch, before)) setMode(null) }} onCancel={() => setMode(null)} onRemove={handlers.remove} onError={handlers.error} onWrite={handlers.write} /> : <>
      <button type="button" className="bk-check is-done" aria-label={`Desmarcar e voltar para a lista: ${item.title}`} title="Desmarcar" onClick={() => handlers.undo(item)}><Ring /></button>
      <div className="bk-body">
        <h3 className="bk-name"><span className="bk-strike">{live?.title || item.title}</span></h3>
        <Meta item={item} who={who} live={live} date={dateLabel(item.doneAt)}><button type="button" className="bk-edit-link bk-actions" aria-label={`Editar ${item.title}`} onClick={() => setMode({ id: item.id, kind: 'edit' })}>editar</button></Meta>
        {item.memory && <p className="bk-quote-small">“{item.memory}”</p>}
        {rest.length > 0 && <ul className="bk-thumbs">{rest.map((url, i) => <li key={url}><button type="button" onClick={() => handlers.zoom({ url, item })} aria-label={`Ver foto ${i + 2} de ${item.title}`}><img src={url} alt="" loading="lazy" draggable="false" /></button></li>)}</ul>}
      </div>
      {main && <button type="button" className="bk-photo bk-polaroid" onClick={() => handlers.zoom({ url: main, item })} aria-label={`Ver a foto de ${item.title}`}><img src={main} alt="" loading="lazy" draggable="false" /></button>}
    </>}
  </li>
}

// A foto "na mão": a polaroid sai da página, grande, com a legenda escrita embaixo. Toque para devolver.
export function PhotoInHand({ zoom, onClose }) {
  const [leaving, setLeaving] = useState(false)
  const close = useCallback(() => { setLeaving(true); window.setTimeout(onClose, reduceMotion() ? 0 : 320) }, [onClose])
  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])
  return createPortal(<div className={`bk bk-hand ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-label={`Foto de ${zoom.item.title}`} onClick={close}>
    <figure className="bk-hand-photo">
      <img src={zoom.url} alt={`Foto de ${zoom.item.title}`} draggable="false" />
      <figcaption>{zoom.item.title}{zoom.item.doneAt ? <small>{dateLabel(zoom.item.doneAt)}</small> : null}</figcaption>
    </figure>
    <button type="button" className="bk-hand-close" onClick={close}>devolver para o caderno</button>
  </div>, document.body)
}
