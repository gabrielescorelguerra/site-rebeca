// "Salvando", "Salvo" ou o erro com nova tentativa.
export default function Status({ status, onRetry }) {
  return <span className={`st-status is-${status}`} role="status">{status === 'saving' ? 'Salvando…' : status === 'saved' ? 'Salvo' : status === 'error' ? <>Não salvou. <button type="button" className="st-text" onClick={onRetry}>Tentar de novo</button></> : ''}</span>
}
