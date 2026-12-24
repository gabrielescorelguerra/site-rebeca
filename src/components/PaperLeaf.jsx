import { SEGMENTS } from '../utils/paperLeaf'

// Uma folha de papel que vira: faixas verticais encadeadas (o movimento fica em utils/paperLeaf.js).
export default function PaperLeaf({ ref, front, back, narrow = false }) {
  const segment = i => {
    if (i >= SEGMENTS) return null
    return <div className="bk-seg" style={{ '--i': i }}>
      <div className="bk-seg-face is-front"><div className="bk-seg-paper" style={{ transform: `translateX(${(-i * 100) / SEGMENTS}%)` }}>{front}</div></div>
      <div className="bk-seg-face is-back"><div className="bk-seg-paper" style={{ transform: `translateX(${(-(SEGMENTS - 1 - i) * 100) / SEGMENTS}%)` }}>{back}</div></div>
      {segment(i + 1)}
    </div>
  }
  return <div ref={ref} className={`bk-paper-leaf ${narrow ? 'is-narrow' : ''}`} aria-hidden="true" inert>{segment(0)}</div>
}
