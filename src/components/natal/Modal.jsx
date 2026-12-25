import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { reduceMotion } from '../../utils/motion'

// Janela sobre a cena: fecha com Esc, tocando fora ou no ×, e devolve o foco a quem abriu.
export default function Modal({ label, onClose, children }) {
  const box = useRef(null)
  const [leaving, setLeaving] = useState(false)
  const close = useCallback(() => { setLeaving(true); window.setTimeout(onClose, reduceMotion() ? 0 : 320) }, [onClose])
  useEffect(() => {
    const before = document.activeElement
    box.current?.focus()
    const onKey = event => { if (event.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); before?.focus?.() }
  }, [close])
  return <div className={`nt-modal ${leaving ? 'is-leaving' : ''}`} onClick={close}>
    <button type="button" className="nt-close" aria-label="Fechar" onClick={close}><X size={20} aria-hidden="true" /></button>
    <div ref={box} className="nt-modal-box" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} onClick={event => event.stopPropagation()}>{children}</div>
  </div>
}
