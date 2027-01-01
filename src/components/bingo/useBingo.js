import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { cleanCard, cleanGame, closedLine, phaseOf } from '../../data/bingo'
import { claimWin, loadBingo, saveCard, saveGame } from '../../data/bingoStore'

const CHANNEL = 'bingo-do-casal'

// O banco é a verdade; o canal só avisa o outro aparelho que há novidade.
export function useBingo(me) {
  const [data, setData] = useState(null)
  const [local, setLocal] = useState(null) // minha cartela com o que ainda está sendo gravado
  const [error, setError] = useState('')
  const io = useRef({ alive: false, data: null, pending: null, saving: false, timer: 0, writes: 0, send: () => {}, asking: 0 })

  const refresh = useCallback(async () => {
    const state = io.current, ask = ++state.asking, writes = state.writes
    try {
      const next = await loadBingo()
      if (!state.alive || ask !== state.asking) return
      state.data = next; setData(next)
      if (!state.pending && !state.saving && writes === state.writes) setLocal(null)
      setError(current => (current === 'carregar' ? '' : current))
      await settle(state, next, me)
    } catch (err) { console.error(err); if (state.alive && ask === state.asking) setError(current => current || 'carregar') }
  }, [me])

  const flush = useCallback(async () => {
    const state = io.current
    window.clearTimeout(state.timer)
    if (state.saving) return
    state.saving = true
    while (state.pending) {
      const card = state.pending
      state.pending = null
      try { await saveCard(me, card); state.writes += 1; setError(current => (current === 'salvar' ? '' : current)) }
      catch (err) {
        console.error(err)
        state.pending ??= card; state.saving = false
        if (state.alive) { setError('salvar'); state.timer = window.setTimeout(() => state.flush(), 4000) } // tenta de novo sozinho
        return
      }
    }
    state.saving = false
    state.send()
    await refresh(); state.send()
  }, [me, refresh])

  useEffect(() => {
    if (!supabase) return undefined
    const state = io.current
    state.alive = true; state.show = setData; state.flush = flush
    let ready = false
    const channel = supabase.channel(CHANNEL, { config: { broadcast: { self: false } } })
    state.send = () => { if (ready) channel.send({ type: 'broadcast', event: 'mudou', payload: {} }).catch(() => {}) }
    channel.on('broadcast', { event: 'mudou' }, () => { refresh() })
    channel.subscribe(status => { ready = status === 'SUBSCRIBED'; if (ready) refresh() })
    const first = window.setTimeout(refresh, 0)
    const look = () => { if (document.visibilityState === 'visible') refresh() }
    const leave = () => { if (state.pending) flush() }
    const poll = window.setInterval(look, 30000)
    window.addEventListener('online', look); window.addEventListener('focus', look); document.addEventListener('visibilitychange', look); window.addEventListener('pagehide', leave)
    return () => {
      leave(); state.alive = false; state.send = () => {}; ready = false
      window.clearInterval(poll); window.clearTimeout(first)
      window.removeEventListener('online', look); window.removeEventListener('focus', look); document.removeEventListener('visibilitychange', look); window.removeEventListener('pagehide', leave)
      supabase.removeChannel(channel)
    }
  }, [refresh, flush])

  const game = useMemo(() => cleanGame(data?.game), [data])
  const { match } = game
  const cards = useMemo(() => {
    if (!match) return null
    const read = side => cleanCard(side === me && local?.match === match.id ? local : data?.cards[side], match)
    return { admin: read('admin'), user: read('user') }
  }, [match, data, local, me])

  const change = useCallback((card, wait = 0) => {
    const state = io.current
    setLocal(card); state.pending = card
    window.clearTimeout(state.timer)
    if (wait) state.timer = window.setTimeout(flush, wait); else flush()
  }, [flush])

  // Muda a partida em si (começar, encerrar, desfazer). Se o outro chegou antes, mostra o que ele fez.
  const changeGame = useCallback(async build => {
    const state = io.current
    try {
      const done = await saveGame(build(cleanGame(state.data?.game)), state.data?.version)
      state.send(); await refresh()
      return done
    } catch (err) { console.error(err); setError('partida'); return false }
  }, [refresh])

  return { loading: !data && !error, missing: !data, error, clearError: () => setError(''), refresh, game, match, cards, phase: phaseOf(match, cards), change, changeGame }
}

// Se a minha cartela gravada fechou e ainda não há vencedor, registra a vitória.
async function settle(state, data, me) {
  const { match, history } = cleanGame(data.game)
  if (!match || match.winner || state.pending || state.saving) return
  const cards = { admin: cleanCard(data.cards.admin, match), user: cleanCard(data.cards.user, match) }
  if (phaseOf(match, cards) !== 'jogo' || !closedLine(cards[me].marks, match.size, match.rule) || state.claiming) return
  state.claiming = true
  try { await claimWin({ match, history }, match.id, me) } finally { state.claiming = false }
  const next = await loadBingo()
  if (state.alive) { state.data = next; state.show?.(next) }
  state.send()
}
