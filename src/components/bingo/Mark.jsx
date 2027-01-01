// Os corações que marcam a cartela: contorno à caneta em volta da palavra, cheio (palavra em branco), adesivo no canto ou vários pequenos.
const HEART = 'M24 41C10 31 5 24 6 16c1-7 11-10 18 0 6-10 17-8 18 0 1 8-5 15-18 25z'
const SPOTS = [[1, 2, 0.24, -16], [35, 0, 0.2, 14], [18, 37, 0.19, -6], [37, 33, 0.26, 12], [0, 34, 0.18, 10]]
const FEW = [[0, 2, 0.56, -14], [25, 0, 0.42, 14], [20, 24, 0.5, 8]] // no botão de escolha
const hearts = list => list.map(([x, y, s, r], i) => <g key={x} transform={`translate(${x} ${y}) rotate(${r} 6 6) scale(${s})`}><path style={{ '--d': `${i * 0.05}s` }} d={HEART} /></g>)
const ART = {
  caneta: <><path pathLength="1" d="M23.500 12C17 1 2 3 2.500 17C3 29 14 36 24 45C35 36 45 29 45.500 17C46 3 31 1 24.500 13" /><path className="bg-again" pathLength="1" d="M25 11C32 1 45 5 44 18C43 29 33 36 23 46" /></>,
  cheio: <path d="M24 46C9 36 0 27 1 15C2 2 18-1 24 10C30-1 46 2 47 15C48 27 39 36 24 46Z" />,
  adesivo: <><path className="bg-edge" d={HEART} /><path d={HEART} /><path className="bg-shine" d="M12 18C12 14 15 12 18 13" /></>,
  varios: hearts(SPOTS),
}

export default function Mark({ kind, tilt = 0, small = false }) {
  return <svg className={`bg-mark is-${kind} ${small ? 'is-small' : ''}`} viewBox="0 0 48 48" style={{ '--r': `${tilt}deg` }} aria-hidden="true">{small && kind === 'varios' ? hearts(FEW) : ART[kind]}</svg>
}
