import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Heart } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { startUserTest, useAccess } from './lib/access'
import { loadSite, saveSite } from './data/siteConfig'
import SectionSwitch from './components/SectionSwitch'
import { Switch } from './components/settings/controls'
import HomeSettings from './components/settings/HomeSettings'
import NatalSettings from './components/settings/NatalSettings'
import Status from './components/settings/Status'
import { useAutosave } from './components/settings/useAutosave'
import './styles/settings.css'

const TABS = [{ key: 'geral', label: 'Geral' }, { key: 'inicio', label: 'Início' }, { key: 'natal', label: 'Natal' }]

function General() {
  const navigate = useNavigate()
  const [site, setSite] = useState(null)
  const [error, setError] = useState(false)
  const { status, queue, retry } = useAutosave(saveSite)
  useEffect(() => { let alive = true; loadSite().then(value => { if (alive) setSite(value) }).catch(err => { console.error(err); if (alive) setError(true) }); return () => { alive = false } }, [])
  const set = patch => { const next = { ...site, ...patch }; setSite(next); queue(next, true) }
  if (error) return <p role="alert" className="st-error">Não foi possível carregar. Recarregue a página.</p>
  if (!site) return <p className="st-loading">Carregando…</p>
  return <section className="st-panel" role="tabpanel" aria-labelledby="tab-geral">
    <div className="st-heading"><h2>O que ela vê</h2><Status status={status} onRetry={retry} /></div>
    <div className="st-list">
      <Switch label="1 ano de namoro" hint="Botão no início, no lugar do Natal" checked={site.namoro} onChange={namoro => set({ namoro })} />
      <Switch label="Caderno de sonhos" hint="Aba em Nós dois" checked={site.caderno} onChange={caderno => set({ caderno })} />
      <Switch label="Cursores" hint="Um vê o cursor do outro na mesma página" checked={site.cursores} onChange={cursores => set({ cursores })} />
    </div>
    <div className="st-heading"><h2>Atalhos</h2></div>
    <div className="st-list">
      <Link className="st-go" to="/admin" viewTransition>Editor da call <ArrowUpRight size={16} aria-hidden="true" /></Link>
      <Link className="st-go" to="/links" viewTransition>Links e caderno <ArrowUpRight size={16} aria-hidden="true" /></Link>
      <button type="button" className="st-go" onClick={() => { startUserTest(); navigate('/', { viewTransition: true }) }}>Ver o site como ela <ArrowUpRight size={16} aria-hidden="true" /></button>
    </div>
  </section>
}

export default function Settings() {
  const { admin } = useAccess()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = TABS.some(item => item.key === params.get('aba')) ? params.get('aba') : 'geral'
  useEffect(() => { if (!admin) navigate('/', { replace: true }) }, [admin, navigate])
  if (!admin) return null
  return <main className="site-shell links-shell st-shell">
    <header className="links-header has-switch">
      <Link className="text-button" to="/" viewTransition><ArrowLeft size={16} />Voltar</Link>
      <SectionSwitch options={TABS} value={tab} onChange={key => setParams(key === 'geral' ? {} : { aba: key }, { replace: true })} label="Configurações" />
      <span>rebeca <Heart size={16} fill="currentColor" aria-hidden="true" /></span>
    </header>
    <div className="st-body"><h1>{tab === 'geral' ? 'Configurações' : TABS.find(item => item.key === tab).label}<span aria-hidden="true">.</span></h1>{tab === 'natal' ? <NatalSettings /> : tab === 'inicio' ? <HomeSettings /> : <General />}</div>
  </main>
}
