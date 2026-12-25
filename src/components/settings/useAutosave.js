import { useCallback, useEffect, useRef, useState } from 'react'

// Salva sozinho pouco depois da última mudança, uma gravação por vez e sempre com a versão mais nova.
export function useAutosave(save, delay = 700) {
  const [status, setStatus] = useState('idle')
  const job = useRef({ timer: 0, value: undefined, busy: false }), action = useRef(save)
  useEffect(() => { action.current = save }, [save])
  const flush = useCallback(async () => {
    const current = job.current
    window.clearTimeout(current.timer)
    if (current.busy || current.value === undefined) return
    current.busy = true; setStatus('saving')
    let ok = true
    while (ok && current.value !== undefined) {
      const value = current.value
      current.value = undefined
      try { await action.current(value) } catch (err) { console.error(err); ok = false; if (current.value === undefined) current.value = value }
    }
    current.busy = false; setStatus(ok ? 'saved' : 'error')
  }, [])
  const queue = useCallback((value, now) => { const current = job.current; current.value = value; setStatus('saving'); window.clearTimeout(current.timer); current.timer = window.setTimeout(flush, now ? 0 : delay) }, [flush, delay])
  // sair da tela não perde o que ainda não foi gravado
  useEffect(() => {
    const leave = event => { if (job.current.value !== undefined || job.current.busy) { flush(); event.preventDefault() } }
    window.addEventListener('beforeunload', leave)
    return () => { window.removeEventListener('beforeunload', leave); flush() }
  }, [flush])
  return { status, queue, retry: flush }
}
