import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Heart, LogOut, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { logout, useAccess } from './lib/access'
import Bingo from './components/bingo/Bingo'
import BucketList from './components/BucketList'
import Picnic from './components/home/Picnic'
import SignPost, { SignScene } from './components/home/SignPost'
import { useSky } from './components/home/useSky'
import SectionSwitch from './components/SectionSwitch'
import { useSite } from './data/siteConfig'
import { loadLinks, saveLinks, validLink } from './data/relationshipLinks'
import './styles/natal.css'
import './styles/home.css'
import './styles/scenePages.css'

// night: quando vem da cena, os links aparecem como placa de estrada (e o admin edita num papel à parte)
function LinksPanel({ admin, authenticated, onDirty, scene = false, night = 0 }) {
  const [editing, setEditing] = useState(false)
  const [links, setLinks] = useState([])
  const [baseline, setBaseline] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [updatedAt, setUpdatedAt] = useState(null)
  const [conflict, setConflict] = useState(false)
  const dirty = baseline !== null && JSON.stringify(links) !== baseline

  useEffect(() => {
    if (!authenticated) return
    let active = true
    loadLinks().then(({ links: items, updatedAt: version }) => {
      if (active) { setLinks(items); setBaseline(JSON.stringify(items)); setUpdatedAt(version); setConflict(false); setStatus('ready') }
    }).catch(() => { if (active) { setError('Não foi possível carregar nossos links. Tente novamente.'); setStatus('error') } })
    return () => { active = false }
  }, [authenticated, attempt])

  useEffect(() => { onDirty(dirty) }, [dirty, onDirty])

  useEffect(() => {
    if (!dirty) return
    const warn = event => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const update = (id, key, value) => { setLinks(items => items.map(item => item.id === id ? { ...item, [key]: value } : item)); setStatus('ready') }
  const save = async (event, { force = false } = {}) => {
    event?.preventDefault()
    if (!admin || status === 'saving') return
    const cleaned = links.map(item => ({ ...item, title: item.title.trim(), url: item.url.trim(), description: item.description.trim() }))
    if (cleaned.some(item => !item.title || !validLink(item.url))) { setError('Preencha os títulos e use endereços completos com https:// ou http://.'); return }
    setStatus('saving'); setError(''); setConflict(false)
    try { const version = await saveLinks(cleaned, { expectedUpdatedAt: updatedAt, force }); setLinks(cleaned); setBaseline(JSON.stringify(cleaned)); setUpdatedAt(version); setStatus('saved') }
    catch (err) {
      if (err.code === 'CONFLICT') setConflict(true)
      else setError('Não foi possível salvar. Suas alterações continuam aqui para tentar novamente.')
      setStatus('ready')
    }
  }

  const notices = <>
      <p role="status" className="section-help">{status === 'loading' ? 'Carregando nossos links…' : status === 'saving' ? 'Salvando…' : status === 'saved' ? 'Links salvos. Já estão disponíveis para todos.' : dirty ? 'Você tem alterações ainda não salvas.' : ''}</p>
      {error && <div role="alert" className="studio-notice">{error}{status === 'error' && <button onClick={() => { setError(''); setStatus('loading'); setAttempt(value => value + 1) }}>Tentar novamente</button>}</div>}
      {conflict && <div role="alert" className="studio-notice">Os links foram alterados em outro lugar depois que você abriu esta página.<button type="button" onClick={() => { setStatus('loading'); setBaseline(null); setAttempt(value => value + 1) }}>Carregar a versão nova</button><button type="button" onClick={() => save(null, { force: true })}>Salvar os meus mesmo assim</button></div>}
  </>
  const form = admin && baseline !== null && <form onSubmit={save}>
        <fieldset disabled={status === 'saving'} className="links-editor">
          {links.map((item, index) => <div className="editor-card" key={item.id}>
            <div className="item-heading"><span>LINK {String(index + 1).padStart(2, '0')}</span><button type="button" aria-label={`Remover ${item.title || 'link'}`} onClick={() => setLinks(items => items.filter(link => link.id !== item.id))}><Trash2 size={16} /></button></div>
            <label>Título<input className="admin-input" required maxLength={120} value={item.title} onChange={event => update(item.id, 'title', event.target.value)} placeholder="Nossa playlist" /></label>
            <label>Endereço<input className="admin-input" required type="url" value={item.url} onChange={event => update(item.id, 'url', event.target.value)} placeholder="https://" /></label>
            <label>Uma pequena descrição (opcional)<textarea className="admin-input" maxLength={300} rows={2} value={item.description} onChange={event => update(item.id, 'description', event.target.value)} /></label>
          </div>)}
          {!links.length && <div className="links-empty"><Heart aria-hidden="true" /><h2>Nenhum link adicionado ainda.</h2><p>Use “Adicionar link” para começar.</p></div>}
          <div className="links-actions"><button type="button" className="secondary-button" onClick={() => setLinks(items => [...items, { id: crypto.randomUUID(), title: '', url: '', description: '' }])}><Plus size={16} />Adicionar link</button><button type="submit" className="studio-save" disabled={!dirty}><Save size={16} />Salvar links</button></div>
        </fieldset>
      </form>

  if (scene && editing) return <section className="sp-paper" aria-labelledby="links-title"><h1 id="links-title">Editar links</h1><button type="button" className="sp-edit" onClick={() => setEditing(false)}><ArrowLeft size={15} aria-hidden="true" />Ver as placas</button>{notices}{form}</section>
  if (scene) return <section className="sp" aria-labelledby="links-title">
    <div className="sp-head"><h1 id="links-title">Nossos links.</h1>{status !== 'ready' || error || conflict || dirty ? notices : null}{admin && baseline !== null && <button type="button" className="sp-edit" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden="true" />Editar links</button>}</div>
    {baseline !== null && <SignPost links={links.filter(item => item.title.trim() && validLink(item.url))} night={night} empty="Ainda não temos links aqui." />}
  </section>
  return <section className="links-content stagger" aria-labelledby="links-title">

      <h1 id="links-title">Nossos links<span>.</span></h1>
      <p className="links-intro">Os links que a gente quer guardar.</p>
      {notices}
      {baseline !== null && (admin ? form : <div className="links-grid">{links.length ? links.map(item => validLink(item.url) && <a className="relationship-card" key={item.id} href={item.url} target="_blank" rel="noopener noreferrer"><Heart size={20} aria-hidden="true" /><h2>{item.title}</h2>{item.description && <p>{item.description}</p>}<span>Abrir link <ArrowUpRight size={17} aria-hidden="true" /><span className="sr-only"> em uma nova aba</span></span></a>) : <div className="links-empty"><Heart aria-hidden="true" /><h2>Ainda não temos links aqui.</h2></div>}</div>)}

  </section>
}

const OPTIONS = [{ key: 'links', label: 'Links' }, { key: 'lista', label: 'Caderno' }, { key: 'bingo', label: 'Bingo' }]

export default function Links() {
  const { admin, authenticated, testing } = useAccess()
  const [params, setParams] = useSearchParams()
  const site = useSite()
  const caderno = admin || Boolean(site?.caderno) // escolhido em Configurações
  const scene = admin && params.has('cena') // só a prévia da tela principal usa, por enquanto
  const options = OPTIONS.filter(option => option.key !== 'lista' || caderno)
  const wanted = options.find(option => option.key === params.get('aba') && !(scene && option.key === 'bingo'))?.key || 'links'
  const [shown, setShown] = useState(wanted)
  const [visited, setVisited] = useState([wanted])
  const [dir, setDir] = useState(1)
  const [linksDirty, setLinksDirty] = useState(false)
  const asked = Number(params.get('hora')), hour = params.has('hora') && Number.isFinite(asked) ? asked : 'real'
  const { night, text } = useSky(hour)
  const role = admin ? 'admin' : testing ? 'test' : 'user'
  const leaving = shown !== wanted

  useEffect(() => {
    if (shown === wanted) return undefined
    const timer = window.setTimeout(() => { setShown(wanted); setVisited(list => (list.includes(wanted) ? list : [...list, wanted])) }, 240)
    return () => window.clearTimeout(timer)
  }, [wanted, shown])

  if (!authenticated) return <Navigate to="/autenticacao" state={{ from: '/links' }} replace />
  const guard = event => { if (linksDirty && !window.confirm('Sair sem salvar as alterações?')) event.preventDefault() }
  const back = new URLSearchParams([...params].filter(([key]) => key === 'hora' || key === 'call')).toString()
  if (scene) return <main className="links-shell is-scene" style={{ '--sky-text': wanted === 'lista' && night < 0.5 ? '#4d3640' : text }}>
    {wanted === 'links' && <SignScene hour={hour} />}
    <header className="links-header">
      <Link className="text-button" to={`/previa-inicio${back && `?${back}`}`} viewTransition onClick={guard}><ArrowLeft size={16} />Voltar</Link>
      <span>rebeca <Heart size={16} fill="currentColor" aria-hidden="true" /><button type="button" className="text-button" onClick={logout}><LogOut size={14} aria-hidden="true" />sair</button></span>
    </header>
    {wanted === 'links' ? <LinksPanel admin={admin} authenticated={authenticated} onDirty={setLinksDirty} scene night={night} /> : <Picnic night={night}><BucketList role={role} /></Picnic>}
  </main>
  const place = key => options.findIndex(option => option.key === key)
  const choose = key => { setDir(place(key) >= place(wanted) ? 1 : -1); setParams(key === 'links' ? {} : { aba: key }, { replace: true }) }
  const panel = key => `section-panel ${shown === key ? (leaving ? 'is-leaving' : 'is-entering') : ''}`

  return <main className="site-shell links-shell">
    <header className="links-header has-switch">
      <Link className="text-button" to="/" viewTransition onClick={guard}><ArrowLeft size={16} />Voltar</Link>
      <SectionSwitch options={options} value={wanted} onChange={choose} label="Seções" />
      <span>rebeca <Heart size={16} fill="currentColor" aria-hidden="true" /><button type="button" className="text-button" onClick={logout}><LogOut size={14} aria-hidden="true" />sair</button></span>
    </header>
    <div className="section-stage" style={{ '--dir': dir }}>
      <div id="panel-links" role="tabpanel" aria-labelledby="tab-links" className={panel('links')} hidden={shown !== 'links'}><LinksPanel admin={admin} authenticated={authenticated} onDirty={setLinksDirty} /></div>
      {(visited.includes('lista') || wanted === 'lista') && <div id="panel-lista" role="tabpanel" aria-labelledby="tab-lista" className={panel('lista')} hidden={shown !== 'lista'}><BucketList role={role} /></div>}
      {(visited.includes('bingo') || wanted === 'bingo') && <div id="panel-bingo" role="tabpanel" aria-labelledby="tab-bingo" className={panel('bingo')} hidden={shown !== 'bingo'}><Bingo role={role} /></div>}
    </div>
  </main>
}
