import { useEffect, useRef, useState } from 'react'

// Uma escolha escrita à mão, no lugar da lista do sistema.
export default function PaperSelect({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const off = event => { if (event.type === 'keydown' ? event.key === 'Escape' : !root.current?.contains(event.target)) setOpen(false) }
    document.addEventListener('pointerdown', off); document.addEventListener('keydown', off)
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', off) }
  }, [open])
  const current = options.find(([key]) => key === value)?.[1]
  return <div ref={root} className={`bk-select ${open ? 'is-open' : ''}`}>
    <button type="button" aria-label={`${label}: ${current}`} aria-expanded={open} onClick={() => setOpen(!open)}>{current}<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.8c1.8 1.6 3 2.9 4.4 4.4C7.200 4.600 8.700 3.100 10.500 1.700" /></svg></button>
    {open && <ul aria-label={label}>{options.map(([key, name]) => <li key={key}><button type="button" aria-pressed={key === value} onClick={() => { onChange(key); setOpen(false) }}>{name}</button></li>)}</ul>}
  </div>
}
