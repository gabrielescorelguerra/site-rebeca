import { useId } from 'react'

// Botão "Natal": uma moita de folhas com contorno de nuvem e neve em cima, no mesmo traço da cena.
const l = { stroke: '#4d3640', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
// a nuvem é a soma destes círculos: [x, y, raio]
const PUFFS = [[42, 80, 25], [74, 57, 27], [115, 45, 32], [163, 43, 33], [206, 57, 27], [238, 80, 25], [208, 98, 23], [167, 103, 25], [118, 103, 25], [74, 98, 23]]
const SNOW = [[74, 53, 27], [115, 40, 32], [163, 38, 33], [206, 53, 27]]
// raminhos de duas folhas no meio da moita: [x, y, ângulo]
const LEAVES = [[34, 78, -90], [52, 94, -60], [72, 72, -110], [108, 60, -80], [172, 60, -100], [208, 72, -70], [246, 78, -90], [228, 94, -120], [118, 112, -90], [166, 112, -90]]
const circles = (list, grow = 0) => list.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r + grow} />)

export default function GarlandButton({ children, ...props }) {
  const id = `moita${useId().replace(/[^a-z0-9]/gi, '')}`
  return <button type="button" className="garland-button" {...props}>
    <svg aria-hidden="true" viewBox="8 0 264 136" fill="none">
      <clipPath id={id}>{circles(PUFFS)}{circles(SNOW)}<rect x="60" y="45" width="160" height="60" /></clipPath>
      <g fill={l.stroke}>{circles(PUFFS, 2.2)}{circles(SNOW, 2.2)}</g>
      <g clipPath={`url(#${id})`}>
        <path d="M0 0H280V140H0Z" fill="#4f7a65" />
        <g fill="#6a9279" transform="translate(0 -8)">{circles(PUFFS)}<rect x="50" y="45" width="180" height="56" /></g>
        {LEAVES.map(([x, y, angle]) => <path key={x} transform={`translate(${x} ${y}) rotate(${angle})`} d="M0 0C1-7 7-10 13-8C12-2 7 2 0 0ZM0 0C1 7 7 10 13 8C12 2 7-2 0 0Z" fill="#93b89d" />)}
        <path transform="translate(0 -17)" d="M0-10H280V66C262 74 246 71 238 64C230 57 221 60 216 67C210 75 199 74 194 66C188 57 179 56 173 62C166 68 156 67 151 60C145 52 135 52 129 60C123 68 112 68 107 61C101 54 92 56 87 64C81 73 70 73 65 66C59 58 50 59 43 66C32 74 14 74 0 66Z" fill="#fffdfb" {...l} />
        <path d="M58 42Q66 32 78 32M92 24Q102 14 116 14" stroke="#d9e2ee" strokeWidth="3.500" strokeLinecap="round" />
      </g>
      {[[62, 106, 8, '#c4596f'], [78, 114, 6.5, '#e9bd68'], [218, 106, 8, '#c4596f'], [203, 115, 6.5, '#d98a9b']].map(([x, y, r, fill]) => <g key={x}><circle cx={x} cy={y} r={r} fill={fill} {...l} /><circle cx={x - r * 0.33} cy={y - r * 0.35} r={r * 0.24} fill="#fff" opacity=".8" /></g>)}
    </svg>
    <span>{children}</span>
  </button>
}
