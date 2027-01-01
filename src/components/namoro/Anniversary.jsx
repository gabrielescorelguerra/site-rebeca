import { ArrowUpRight } from 'lucide-react'
import Modal from '../natal/Modal'
import CoupleArt from './CoupleArt'
import '../../styles/natal.css'
import '../../styles/namoro.css'

// Botão especial do início: o desenho inteiro é a área de toque.
export function AnniversaryButton(props) {
  return <button type="button" className="nm-button" {...props}><CoupleArt /><span className="nm-ribbon"><svg viewBox="0 0 240 52" preserveAspectRatio="none" aria-hidden="true"><path d="M26 12H4L14 29 4 46H40V12ZM214 12H236L226 29 236 46H200V12Z" fill="#8d4a60" stroke="#4d3640" strokeWidth="2.2" strokeLinejoin="round" /><path d="M24 4Q120 -2 216 4V40Q120 34 24 40Z" fill="#bd7184" stroke="#4d3640" strokeWidth="2.2" strokeLinejoin="round" /></svg><b>1 ano de namoro</b></span></button>
}

export function AnniversaryCard({ onClose, onBingo }) {
  return <Modal label="Feliz 1 ano de namoro, meu bem" onClose={onClose}>
    <article className="nm-card">
      <CoupleArt />
      <div><h2>Feliz 1 ano de namoro, meu bem.</h2>
        <p>Para a call de hoje:</p>
        <button type="button" onClick={onBingo}>Jogar bingo <ArrowUpRight size={16} aria-hidden="true" /></button>
      </div>
    </article>
  </Modal>
}
