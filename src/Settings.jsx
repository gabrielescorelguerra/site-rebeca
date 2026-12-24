import { useEffect, useState } from 'react'
import { ArrowLeft, Heart, Plus, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAccess } from './lib/access'
import { STYLES, TONES, addVale, ensureVales, listVales, loadNatalConfig, removeVale, saveNatalConfig, updateVale } from './data/natal'
import { SKIES } from './utils/pampaSky'
import { cleanInitials } from './utils/starLetters'
import './styles/settings.css'

const dayLabel = value => new Date(value).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

function ValeRow({ vale, onSave, onReset, onRemove }) {
  const [draft, setDraft] = useState({ title: vale.title, description: vale.description, tone: vale.tone })
  const dirty = draft.title !== vale.title || draft.description !== vale.description || draft.tone !== vale.tone
  const status = vale.downloadedAt ? `Baixado em ${dayLabel(vale.downloadedAt)}` : vale.openedAt ? 'Aberto, ainda não baixado' : 'Fechado'
  return <li className="st-vale">
    <form onSubmit={event => { event.preventDefault(); onSave(vale, draft) }}>
      <label>Nome<input required maxLength={80} value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /></label>
      <label>Descrição<textarea rows={2} maxLength={300} value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} /></label>
      <fieldset><legend>Cor do embrulho</legend>{TONES.map(tone => <button key={tone.key} type="button" aria-label={tone.label} title={tone.label} aria-pressed={draft.tone === tone.key} style={{ background: tone.box }} onClick={() => setDraft({ ...draft, tone: tone.key })} />)}</fieldset>
      <div className="st-row">
        <span className="st-status">{status}</span>
        {(vale.openedAt || vale.downloadedAt) && <button type="button" className="st-link" onClick={() => onReset(vale)}>Embrulhar de novo</button>}
        <button type="button" className="st-icon" aria-label={`Excluir ${vale.title}`} onClick={() => { if (window.confirm(`Excluir “${vale.title}”?`)) onRemove(vale) }}><Trash2 size={16} /></button>
        <button type="submit" className="st-save small" disabled={!dirty || !draft.title.trim()}>Salvar vale</button>
      </div>
    </form>
  </li>
}

export default function Settings() {
  const { admin } = useAccess()
  const navigate = useNavigate()
  const [config, setConfig] = useState(null)
  const [letter, setLetter] = useState(null)
  const [vales, setVales] = useState([])
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!admin) { navigate('/', { replace: true }); return }
    loadNatalConfig().then(cfg => { setConfig(cfg); setLetter(cfg.letter) }).catch(err => { console.error(err); setError('Não foi possível carregar as configurações.') })
    ensureVales().then(listVales).then(setVales).catch(err => { console.error(err); setError('Não foi possível carregar os vales.') })
  }, [admin, navigate])

  const run = async (action, done, failed) => {
    setBusy(true); setError(''); setNotice('')
    try { await action(); setNotice(done); return true } catch (err) { console.error(err); setError(failed); return false } finally { setBusy(false) }
  }
  const letterDirty = config && letter && JSON.stringify(letter) !== JSON.stringify(config.letter)
  // O interruptor grava só a visibilidade; a cartinha em edição continua sendo rascunho até "Salvar cartinha".
  const toggle = () => { const next = { ...config, enabled: !config.enabled }; run(async () => { await saveNatalConfig(next); setConfig(next) }, next.enabled ? 'Pronto: ela já vê a página de Natal.' : 'Página de Natal escondida.', 'Não foi possível mudar a visibilidade.') }
  const pick = patch => { const next = { ...config, ...patch }; run(async () => { await saveNatalConfig(next); setConfig(next) }, 'Salvo.', 'Não foi possível salvar.') }
  const saveLetter = event => { event.preventDefault(); const next = { ...config, letter }; run(async () => { await saveNatalConfig(next); setConfig(next) }, 'Cartinha salva.', 'Não foi possível salvar a cartinha.') }
  const replace = next => setVales(list => list.map(item => (item.id === next.id ? next : item)))
  const saveVale = (vale, draft) => run(async () => replace(await updateVale(vale.id, draft)), 'Vale salvo.', 'Não foi possível salvar o vale.')
  const resetVale = vale => run(async () => replace(await updateVale(vale.id, { openedAt: null, downloadedAt: null })), 'Presente embrulhado: ela pode abrir e baixar de novo.', 'Não foi possível embrulhar de novo.')
  const dropVale = vale => run(async () => { await removeVale(vale.id); setVales(list => list.filter(item => item.id !== vale.id)) }, 'Vale excluído.', 'Não foi possível excluir o vale.')
  const newVale = () => run(async () => { const created = await addVale({ title: 'Vale novo', description: '', tone: TONES[vales.length % TONES.length].key, position: Math.max(0, ...vales.map(item => item.position)) + 1 }); setVales(list => [...list, created]) }, 'Vale criado. Escreva o nome e salve.', 'Não foi possível criar o vale.')

  if (!admin) return null
  return <main className="st-shell">
    <header className="st-header">
      <button type="button" className="st-link" onClick={() => { if (!letterDirty || window.confirm('A cartinha tem alterações não salvas. Sair mesmo assim?')) navigate('/', { viewTransition: true }) }}><ArrowLeft size={16} />Voltar</button>
      <span><Heart size={14} fill="currentColor" aria-hidden="true" /> rebeca</span>
    </header>
    <h1>Configurações<span aria-hidden="true">.</span></h1>
    <p role="status" className="st-notice">{notice}</p>
    {error && <p role="alert" className="st-error">{error}</p>}
    {!config && !error && <p className="st-muted">Carregando…</p>}

    {config && <section className="st-section" aria-labelledby="st-natal">
      <div className="st-toggle">
        <div><h2 id="st-natal">Página de Natal</h2><p className="st-muted">{config.enabled ? 'Visível: aparece um botão na página inicial dela.' : 'Escondida: só você vê.'}</p></div>
        <button type="button" role="switch" aria-checked={config.enabled} aria-label="Mostrar a página de Natal para ela" className="st-switch" disabled={busy} onClick={toggle}><span /></button>
      </div>
      <div className="st-options">
        <label>Versão<select value={config.style} disabled={busy} onChange={event => pick({ style: event.target.value })}>{STYLES.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label>
        {config.style === 'pampas' && <>
          <label>Céu<select value={config.sky} disabled={busy} onChange={event => pick({ sky: event.target.value })}>{SKIES.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label>
          <label>Iniciais nas estrelas<input key={config.initials} defaultValue={config.initials} maxLength={3} autoCapitalize="characters" onBlur={event => { const initials = cleanInitials(event.target.value); if (initials !== config.initials) pick({ initials }) }} /></label>
          <p className="st-muted">{SKIES.find(item => item.key === config.sky)?.hint} As iniciais se desenham nas estrelas quando anoitece.</p>
        </>}
      </div>
      <button type="button" className="st-link" onClick={() => { if (!letterDirty || window.confirm('A cartinha tem alterações não salvas. Sair mesmo assim?')) navigate('/natal', { viewTransition: true }) }}>Ver a página como prévia ↗</button>
    </section>}

    {config && letter && <section className="st-section" aria-labelledby="st-letter">
      <h2 id="st-letter">Cartinha</h2>
      <form className="st-letter" onSubmit={saveLetter}>
        <label>Título<input maxLength={120} value={letter.title} onChange={event => setLetter({ ...letter, title: event.target.value })} /></label>
        <label>Texto<textarea rows={12} maxLength={6000} placeholder="Escreva aqui…" value={letter.body} onChange={event => setLetter({ ...letter, body: event.target.value })} /></label>
        <label>Assinatura<input maxLength={120} value={letter.signature} onChange={event => setLetter({ ...letter, signature: event.target.value })} /></label>
        <div className="st-row"><span className="st-status">{letterDirty ? 'Alterações não salvas' : letter.body.trim() ? 'Salva' : 'Em branco: o envelope não aparece para ela'}</span><button type="submit" className="st-save" disabled={!letterDirty || busy}>Salvar cartinha</button></div>
      </form>
    </section>}

    {config && <section className="st-section" aria-labelledby="st-vales">
      <h2 id="st-vales">Vales</h2>
      <p className="st-muted">Cada um é um presente na cena. Ela abre quando quiser e baixa uma única vez.</p>
      <ul className="st-vales">{vales.map(vale => <ValeRow key={vale.id} vale={vale} onSave={saveVale} onReset={resetVale} onRemove={dropVale} />)}</ul>
      <button type="button" className="st-link" disabled={busy} onClick={newVale}><Plus size={16} />Adicionar vale</button>
    </section>}
  </main>
}
