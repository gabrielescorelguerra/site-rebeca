import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { loadPlanning } from '../../data/planning'
import { callHasEnded } from '../../utils/callTime'
import Modal from '../natal/Modal'
import CoupleArt from './CoupleArt'
import '../../styles/natal.css'
import '../../styles/namoro.css'

const when = date => { const day = new Date(date); return Number.isFinite(day.getTime()) ? `${day.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${day.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : '' }

// Botão especial do início: o desenho inteiro é a área de toque.
export function AnniversaryButton(props) {
  return <button type="button" className="nm-button" {...props}><CoupleArt /><span className="nm-ribbon"><svg viewBox="0 0 240 52" preserveAspectRatio="none" aria-hidden="true"><path d="M26 12H4L14 29 4 46H40V12ZM214 12H236L226 29 236 46H200V12Z" fill="#8d4a60" stroke="#4d3640" strokeWidth="2.2" strokeLinejoin="round" /><path d="M24 4Q120 -2 216 4V40Q120 34 24 40Z" fill="#bd7184" stroke="#4d3640" strokeWidth="2.2" strokeLinejoin="round" /></svg><b>1 ano de namoro</b></span></button>
}

export function AnniversaryCard({ onClose, onCall }) {
  const [call, setCall] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let alive = true
    loadPlanning().then(planning => { if (alive) setCall(planning.hasPlannedCall === false || callHasEnded(planning) ? { none: true } : planning) }).catch(err => { console.error(err); if (alive) setError(true) })
    return () => { alive = false }
  }, [])
  return <Modal label="Feliz 1 ano de namoro, meu bem" onClose={onClose}>
    <article className="nm-card">
      <CoupleArt />
      <div><h2>Feliz 1 ano de namoro, meu bem.</h2>
        <div className="nm-call" aria-live="polite">
          {error ? <p>Não foi possível carregar a call.</p> : !call ? <p>Carregando a call…</p> : call.none ? <p>Nenhuma call marcada ainda.</p> : <><p><strong>{call.title || 'Nossa próxima call'}</strong>{when(call.date)}</p></>}
          {(error || (call && !call.none)) && <button type="button" onClick={onCall}>Ver a call <ArrowUpRight size={16} aria-hidden="true" /></button>}
        </div>
      </div>
    </article>
  </Modal>
}
