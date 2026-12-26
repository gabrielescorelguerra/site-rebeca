import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { WRITING_TTL, cleanWriting } from '../../data/notebookLive'

const CHANNEL = 'caderno-de-sonhos'
const EVERY = 140 // intervalo mínimo entre letras enviadas
const KINDS = ['itens', 'adesivos', 'marcador']
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()))

// Liga os cadernos abertos ao mesmo tempo. Dois avisos passam pelo canal:
// "mudou" (o outro busca no banco, que é a verdade) e "escrevendo" (o rascunho, letra a letra, que não é guardado).
export function useLiveNotebook({ me, onChange }) {
  const [sid] = useState(uid)
  const [writing, setWriting] = useState(null)
  const listener = useRef(onChange)
  const out = useRef({ send: () => {}, draft: null, last: 0, timer: 0, touched: 0 })
  useEffect(() => { listener.current = onChange })

  useEffect(() => {
    if (!supabase) return undefined
    const state = out.current
    let ready = false, clear = 0
    const channel = supabase.channel(CHANNEL, { config: { broadcast: { self: false } } })
    state.send = (event, payload) => { if (ready) channel.send({ type: 'broadcast', event, payload: { sid, by: me, ...payload } }).catch(() => {}) }
    const expire = ms => { window.clearTimeout(clear); clear = window.setTimeout(() => setWriting(null), ms) }
    channel.on('broadcast', { event: 'mudou' }, ({ payload }) => {
      if (payload?.sid === sid || !KINDS.includes(payload?.what)) return
      listener.current(payload.what, payload.by === 'admin' ? 'admin' : 'user')
    })
    channel.on('broadcast', { event: 'escrevendo' }, ({ payload }) => {
      const next = cleanWriting(payload)
      if (!next || next.sid === sid) return
      setWriting(next); expire(WRITING_TTL)
    })
    // espera um pouco: se a frase acabou de ser guardada, a linha de verdade entra no lugar do rascunho
    channel.on('broadcast', { event: 'parou' }, ({ payload }) => { if (payload?.sid !== sid) expire(1200) })
    // ao (re)conectar, busca o que mudou enquanto estava fora
    channel.subscribe(status => { ready = status === 'SUBSCRIBED'; if (ready) { for (const what of KINDS) listener.current(what, me) } })

    const refresh = () => { if (document.visibilityState === 'visible') for (const what of KINDS) listener.current(what, me) }
    const heartbeat = window.setInterval(() => { if (state.draft && Date.now() - state.touched < 60000) state.send('escrevendo', state.draft) }, 2500)
    const fallback = window.setInterval(refresh, 45000)
    const leave = () => { if (state.draft) state.send('parou', {}) }
    window.addEventListener('online', refresh); window.addEventListener('focus', refresh); window.addEventListener('pagehide', leave)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      leave(); ready = false; state.send = () => {}
      window.clearTimeout(clear); window.clearTimeout(state.timer); window.clearInterval(heartbeat); window.clearInterval(fallback)
      window.removeEventListener('online', refresh); window.removeEventListener('focus', refresh); window.removeEventListener('pagehide', leave)
      document.removeEventListener('visibilitychange', refresh)
      supabase.removeChannel(channel)
    }
  }, [me, sid])

  const announce = useCallback(what => out.current.send('mudou', { what }), [])
  const write = useCallback(draft => {
    const state = out.current
    if (!draft && !state.draft) return
    state.draft = draft; state.touched = Date.now()
    window.clearTimeout(state.timer)
    if (!draft) { state.send('parou', {}); return }
    const push = () => { if (state.draft) { state.last = Date.now(); state.send('escrevendo', state.draft) } }
    const left = EVERY - (Date.now() - state.last)
    if (left <= 0) push(); else state.timer = window.setTimeout(push, left)
  }, [])
  const settle = useCallback(() => setWriting(null), [])
  return { announce, write, writing, settle }
}
