import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { paletteOf } from '../../data/voucherStyles'
import { reduceMotion } from '../../utils/motion'
import Envelope from '../natal/Envelope'
import Modal from '../natal/Modal'
import VoucherArt from '../natal/VoucherArt'

const when = date => { const d = new Date(date); return Number.isFinite(d.getTime()) && d > Date.now() - 864e5 ? `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : '' }

// O cartão do convite; usado aberto na cena e como prévia em Configurações.
export function InviteCard({ look, call, onAccept }) {
  const p = paletteOf(look.inviteTone), date = call?.date && when(call.date)
  return <article className="ho-invite" style={{ '--deep': p.deep, '--main': p.main, '--soft': p.soft }}>
    <VoucherArt template={look.art} palette={p} aria-hidden="true" />
    <div><h2>{look.title.trim() || call?.title || 'Nossa próxima call'}</h2>{look.text.trim() && <p className="ho-invite-text">{look.text}</p>}{date && <p className="ho-invite-date">{date}</p>}
      {onAccept && <button type="button" onClick={onAccept}>Ver a call <ArrowUpRight size={16} aria-hidden="true" /></button>}</div>
  </article>
}
export default function Invite({ look, call, onAccept, onClose }) {
  const [open, setOpen] = useState(reduceMotion)
  useEffect(() => { if (open) return undefined; const timer = window.setTimeout(() => setOpen(true), 1650); return () => window.clearTimeout(timer) }, [open])
  return <Modal label="Convite da call" onClose={onClose}>{open ? <InviteCard look={look} call={call} onAccept={onAccept} /> : <Envelope title="Para você" seal={paletteOf(look.inviteTone).main} />}</Modal>
}
