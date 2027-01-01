import { inkScale } from '../../data/bingo'
import Mark from './Mark'

const tilt = i => ((i * 37) % 23) - 11 // cada marca cai um pouco torto

// A cartela. Sem onPick é só para olhar; marking = as casas são carimbadas.
export default function Board({ card, match, player, selected = -1, onPick, marking = false, line = null, label }) {
  const { size } = match
  const at = i => [(i % size) + 0.5, Math.floor(i / size) + 0.5]
  const straight = line && ['linha', 'coluna'].includes(match.rule)
  const [a, b] = straight ? [at(line[0]), at(line[size - 1])] : []
  const reach = straight ? [Math.sign(b[0] - a[0]) * 0.34, Math.sign(b[1] - a[1]) * 0.34] : []
  return <div className="bg-card" style={{ '--n': size, '--c': player.color }}>
    <div className="bg-grid">
      {card.words.map((word, i) => {
        const marked = card.marks.includes(i)
        const inside = <><span className="bg-word" style={{ '--s': inkScale(word) }}>{word}</span>{marked && <Mark kind={player.mark} tilt={tilt(i)} />}</>
        const name = `bg-cell ${marked ? `is-marked has-${player.mark}` : ''} ${selected === i ? 'is-selected' : ''} ${line?.includes(i) ? 'is-line' : ''}`
        return onPick
          ? <button key={i} type="button" className={name} aria-pressed={marking ? marked : selected === i} aria-label={label?.(word, i)} onClick={() => onPick(i)}>{inside}</button>
          : <div key={i} className={name}>{inside}{marked && <span className="sr-only"> (marcada)</span>}</div>
      })}
    </div>
    {straight && <svg className="bg-strike" viewBox={`0 0 ${size} ${size}`} aria-hidden="true"><path pathLength="1" d={`M${a[0] - reach[0]} ${a[1] - reach[1]}L${b[0] + reach[0]} ${b[1] + reach[1]}`} /></svg>}
  </div>
}
