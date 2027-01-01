import { useEffect, useRef, useState } from 'react'
import { Shuffle } from 'lucide-react'
import { COLORS, MARKS, NAME_MAX, RULES, SIDES, SIZES, WORD_MAX, closedLine, missing, needed, other, repeated, score, shuffle } from '../../data/bingo'
import { confetti } from '../../utils/confetti'
import Board from './Board'
import Mark from './Mark'
import { useBingo } from './useBingo'
import '../../styles/bingo.css'

const ERRORS = {
  salvar: 'Sem conexão para salvar. Tentando de novo…',
  partida: 'Não foi possível mudar a partida. Tente de novo.',
}

function Setup({ players, me, onStart, onCancel }) {
  const [draft, setDraft] = useState({ players, size: 3, rule: 'linha' })
  const [busy, setBusy] = useState(false)
  const edit = (side, patch) => setDraft(value => ({ ...value, players: { ...value.players, [side]: { ...value.players[side], ...patch } } }))
  const submit = async event => { event.preventDefault(); setBusy(true); await onStart(draft); setBusy(false) }
  return <form className="bg-paper bg-setup" onSubmit={submit}>
    <h2>Nova partida</h2>
    <div className="bg-duo">{[me, other(me)].map(side => <fieldset key={side} style={{ '--c': draft.players[side].color }}>
      <legend className="sr-only">{side === me ? 'Você' : 'Seu par'}</legend>
      <label><span>{side === me ? 'Seu nome' : side === 'user' ? 'Nome dela' : 'Nome dele'}</span><input required maxLength={NAME_MAX} value={draft.players[side].name} onChange={event => edit(side, { name: event.target.value })} /></label>
      <div className="bg-colors" role="radiogroup" aria-label={`Cor de ${draft.players[side].name || 'quem joga'}`}>{COLORS.map(([color, name]) => <button key={color} type="button" role="radio" aria-label={name} aria-checked={draft.players[side].color === color} disabled={draft.players[other(side)].color === color} style={{ '--c': color }} onClick={() => edit(side, { color })} />)}</div>
      <div className="bg-marks" role="radiogroup" aria-label={`Marca de ${draft.players[side].name || 'quem joga'}`}>{MARKS.map(([mark, name]) => <button key={mark} type="button" role="radio" aria-label={name} title={name} aria-checked={draft.players[side].mark === mark} onClick={() => edit(side, { mark })}><Mark kind={mark} small /></button>)}</div>
    </fieldset>)}</div>
    <div className="bg-options"><div className="bg-choice" role="group" aria-label="Tamanho da cartela"><span>Cartela</span>{SIZES.map(size => <button key={size} type="button" aria-pressed={draft.size === size} onClick={() => setDraft({ ...draft, size })}>{size} × {size}<small>{size * size} palavras</small></button>)}</div>
    <div className="bg-choice" role="group" aria-label="Como ganha"><span>Ganha com</span>{RULES.map(([key, name]) => <button key={key} type="button" aria-pressed={draft.rule === key} onClick={() => setDraft({ ...draft, rule: key })}>{name}</button>)}</div></div>
    <div className="bg-actions"><button className="studio-save" disabled={busy || SIDES.some(side => !draft.players[side].name.trim())}>{busy ? 'Começando…' : 'Começar'}</button>{onCancel && <button type="button" className="text-button" onClick={onCancel}>Cancelar</button>}</div>
  </form>
}

function Progress({ player, card, match, phase, you }) {
  const cells = match.size ** 2, total = phase === 'palavras' ? cells : needed(match.size, match.rule) || cells // a barra mostra o que falta para ganhar
  const written = card.words.filter(word => word.trim()).length
  const count = phase === 'palavras' ? written : card.marks.length
  const left = missing(card.marks, match.size, match.rule)
  const note = phase === 'palavras' ? (card.ready ? 'cartela pronta' : `${written} de ${total} escritas`) : phase === 'fim' ? `${count} de ${total}` : `${count} de ${total} · ${left === 1 ? 'falta 1' : `faltam ${left}`}`
  return <div className={`bg-player ${phase === 'jogo' && left === 1 ? 'is-close' : ''}`} style={{ '--c': player.color }}>
    <p><Mark kind={player.mark} small /><strong>{player.name}</strong>{you && <em>você</em>}<span>{note}</span></p>
    <div className="bg-bar" role="progressbar" aria-label={player.name} aria-valuemin={0} aria-valuemax={total} aria-valuenow={count} aria-valuetext={note}>{Array.from({ length: total }, (_, i) => <i key={i} className={i < count ? 'is-on' : ''} />)}</div>
  </div>
}

// Fase das palavras: toca numa casa e escreve; Enter pula para a próxima vazia.
function Writing({ card, match, player, rival, rivalReady, onChange, stop }) {
  const [at, setAt] = useState(() => Math.max(0, card.words.findIndex(word => !word.trim())))
  const [warn, setWarn] = useState('')
  const input = useRef(null)
  const full = card.words.every(word => word.trim())
  const write = value => { setWarn(''); onChange({ ...card, words: card.words.map((word, i) => (i === at ? value : word)) }, 500) }
  const go = index => { setAt(index); input.current?.focus({ preventScroll: true }) }
  const next = event => {
    event.preventDefault()
    const order = card.words.map((_, i) => (at + 1 + i) % card.words.length)
    go(order.find(i => !card.words[i].trim()) ?? at)
  }
  const done = () => {
    const twice = repeated(card.words)
    if (twice >= 0) { setWarn(`“${card.words[twice].trim()}” está repetida.`); go(twice); return }
    onChange({ ...card, words: card.words.map(word => word.trim()), ready: true })
  }
  if (card.ready) return <>
    <p className="bg-wait" role="status">Esperando {rival.name} terminar…</p>
    <Board card={card} match={match} player={player} />
    <div className="bg-actions"><button type="button" className="text-button" onClick={() => onChange({ ...card, ready: false })}>Mudar palavras</button>{stop}</div>
  </>
  return <>
    <form className="bg-write" style={{ '--c': player.color }} onSubmit={next}>
      <label htmlFor="bingo-palavra">O que {rival.name} vai falar?</label>
      <div><input ref={input} id="bingo-palavra" autoComplete="off" enterKeyHint="next" maxLength={WORD_MAX} value={card.words[at]} onChange={event => write(event.target.value)} /><button className="bg-next" disabled={!card.words[at].trim() || full}>Próxima</button></div>
      {warn && <p className="bg-warn" role="alert">{warn}</p>}
    </form>
    <Board card={card} match={match} player={player} selected={at} onPick={go} label={(word, i) => `Casa ${i + 1}: ${word || 'vazia'}`} />
    <div className="bg-actions"><button type="button" className="studio-save" disabled={!full} onClick={done}>{rivalReady ? 'Pronto, começar' : 'Pronto'}</button><button type="button" className="text-button" disabled={card.words.filter(word => word.trim()).length < 2} onClick={() => onChange({ ...card, words: shuffle(card.words) }, 300)}><Shuffle size={14} aria-hidden="true" />Embaralhar</button>{stop}</div>
  </>
}

export default function Bingo({ role }) {
  const me = role === 'admin' ? 'admin' : 'user', them = other(me)
  const { loading, missing: nothing, error, refresh, game, match, cards, phase, change, changeGame } = useBingo(me)
  const [creating, setCreating] = useState(false)
  const points = score(game)
  const seen = useRef(null)
  useEffect(() => {
    const was = seen.current
    seen.current = match && { id: match.id, winner: match.winner }
    if (match?.winner && was?.id === match.id && !was.winner) confetti([match.players[match.winner].color, '#f2c1cc', '#ffd98a', '#fffdfb'])
  }, [match])

  const start = async ({ players, size, rule }) => {
    const id = crypto.randomUUID()
    await changeGame(now => ({
      match: { id, size, rule, players: Object.fromEntries(SIDES.map(side => [side, { ...players[side], name: players[side].name.trim() }])), winner: null },
      history: now.match?.winner ? [...now.history, { id: now.match.id, winner: now.match.winner }] : now.history,
    }))
    setCreating(false)
  }
  const stop = () => { if (window.confirm('Encerrar esta partida? Ninguém pontua.')) changeGame(now => ({ match: null, players: now.players, history: now.history })) }
  const mark = i => {
    const card = cards[me]
    if (closedLine(card.marks, match.size, match.rule)) return
    change({ ...card, marks: card.marks.includes(i) ? card.marks.filter(entry => entry !== i) : [...card.marks, i] })
  }
  // a última marca foi sem querer: tira a marca e a partida continua
  const undo = async () => {
    const card = cards[me]
    change({ ...card, marks: card.marks.slice(0, -1) })
    await changeGame(now => ({ match: { ...now.match, winner: null }, history: now.history }))
  }

  const head = <header className="bg-head"><h1>Bingo<span>.</span></h1>{points.admin + points.user > 0 && <p className="bg-score" aria-label={`Placar: ${game.players[me].name} ${points[me]}, ${game.players[them].name} ${points[them]}`}><span style={{ '--c': game.players[me].color }}>{game.players[me].name} <b>{points[me]}</b></span><i>×</i><span style={{ '--c': game.players[them].color }}><b>{points[them]}</b> {game.players[them].name}</span></p>}</header>
  const stopButton = <button type="button" className="text-button bg-stop" onClick={stop}>Encerrar partida</button>
  const notice = ERRORS[error] && <p className="bg-error" role="alert">{ERRORS[error]}</p>
  if (loading) return <section className="bg">{head}<p role="status" className="bg-loading">Carregando…</p></section>
  if (nothing) return <section className="bg">{head}<p className="bg-error" role="alert">Não foi possível carregar o bingo. <button type="button" onClick={refresh}>Tentar de novo</button></p></section>
  if (!match || (creating && phase === 'fim')) return <section className="bg">{head}{notice}<Setup players={game.players} me={me} onStart={start} onCancel={match ? () => setCreating(false) : null} /></section>

  const mine = cards[me], { players } = match
  const winner = match.winner && players[match.winner]
  const bar = side => <Progress key={side} player={players[side]} card={cards[side]} match={match} phase={phase} you={side === me} />
  if (phase === 'fim') return <section className="bg is-fim">
    {head}{notice}
    <p className="bg-winner" role="status" style={{ '--c': winner.color }}>{winner.name} ganhou!</p>
    <div className="bg-result">{[me, them].map(side => <div key={side} className={side === match.winner ? 'is-winner' : ''}>{bar(side)}<Board card={cards[side]} match={match} player={players[side]} line={side === match.winner ? closedLine(cards[side].marks, match.size, match.rule) : null} /></div>)}</div>
    <div className="bg-actions"><button type="button" className="studio-save" onClick={() => setCreating(true)}>Nova partida</button>{match.winner === me && <button type="button" className="text-button" onClick={undo}>Desmarcar a última</button>}</div>
  </section>
  return <section className={`bg is-${phase}`}>
    {head}{notice}
    <div className="bg-players">{[me, them].map(bar)}</div>
    {phase === 'palavras'
      ? <Writing key={match.id} card={mine} match={match} player={players[me]} rival={players[them]} rivalReady={cards[them].ready} onChange={change} stop={stopButton} />
      : <><Board card={mine} match={match} player={players[me]} onPick={mark} marking /><div className="bg-actions">{stopButton}</div></>}
  </section>
}
