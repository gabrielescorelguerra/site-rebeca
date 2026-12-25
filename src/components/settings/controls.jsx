import { useRef, useState } from 'react'

// Controles próprios das Configurações: interruptor, escolha em pílula ou em cartões, campo e botão que confirma.
export function Switch({ label, hint, checked, onChange, disabled }) {
  return <button type="button" role="switch" aria-checked={checked} className="st-switch" disabled={disabled} onClick={() => onChange(!checked)}>
    <span className="st-switch-text"><b>{label}</b>{hint && <small>{hint}</small>}</span><i aria-hidden="true"><i /></i>
  </button>
}
// options: [{ key, label, hint, style }]; look: pill | card | swatch | tile. render desenha a miniatura.
export function Choice({ label, options, value, onChange, look = 'pill', render }) {
  const refs = useRef([]), index = options.findIndex(option => option.key === value)
  const move = event => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!delta) return
    event.preventDefault()
    const next = (Math.max(0, index) + delta + options.length) % options.length
    onChange(options[next].key); refs.current[next]?.focus()
  }
  return <div className={`st-choice is-${look}`} role="radiogroup" aria-label={label} onKeyDown={move} style={{ '--i': Math.max(0, index), '--n': options.length }}>
    {options.map((option, i) => <button key={option.key} ref={el => { refs.current[i] = el }} type="button" role="radio" aria-checked={option.key === value} aria-label={option.label} title={look === 'swatch' ? option.label : undefined} tabIndex={option.key === value || (index < 0 && i === 0) ? 0 : -1} style={option.style} onClick={() => onChange(option.key)}>
      {render?.(option)}{look !== 'swatch' && <span>{option.label}{option.hint && <small>{option.hint}</small>}</span>}
    </button>)}
  </div>
}
// Galeria em que cada cartão liga e desliga sozinho. options: [{ key, label }]
export function Toggles({ label, options, active, onToggle, render }) {
  return <div className="st-choice is-grid" role="group" aria-label={label}>{options.map(option => <button key={option.key} type="button" role="checkbox" aria-checked={active(option.key)} aria-label={option.label} onClick={() => onToggle(option.key)}>{render(option)}<span>{option.label}</span></button>)}</div>
}
export function Field({ label, value, onChange, max, rows, placeholder, className = '' }) {
  const props = { value, maxLength: max, placeholder, onChange: event => onChange(event.target.value) }
  return <label className={`st-field ${className}`}><span>{label}</span>{rows ? <textarea rows={rows} {...props} /> : <input {...props} />}</label>
}
// Primeiro toque pergunta, segundo confirma; se a pessoa sair do botão, volta ao normal.
export function Confirm({ children, ask, onConfirm, className = '', label }) {
  const [asking, setAsking] = useState(false)
  return <button type="button" className={`${className} ${asking ? 'is-asking' : ''}`} aria-label={asking ? ask : label} onBlur={() => setAsking(false)} onClick={() => { if (asking) { setAsking(false); onConfirm() } else setAsking(true) }}>{asking ? ask : children}</button>
}
