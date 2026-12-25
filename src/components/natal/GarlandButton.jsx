// Botão "Natal": um arranjo solto de folhas com neve em cima, no mesmo traço da cena.
const l = { stroke: '#4d3640', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
// folhas: [x, y, ângulo, tamanho]; as de trás são mais escuras
const BACK = [[84, 62, 200, 1], [104, 52, 232, 0.95], [140, 46, 258, 0.9], [180, 46, 282, 0.9], [216, 52, 308, 0.95], [236, 62, -20, 1], [108, 86, 138, 0.95], [142, 90, 104, 0.85], [178, 90, 76, 0.85], [212, 86, 42, 0.95]]
const FRONT = [[84, 76, 172, 1.12], [236, 76, 8, 1.12]]
const Leaf = ({ at: [x, y, angle, size], fill }) => <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
  <path d="M-14 0C-10-15 6-20 22-19C37-18 47-11 47 0C47 11 37 18 22 19C6 20-10 15-14 0Z" fill={fill} {...l} strokeWidth={2.2 / size} /><path d="M10 0H34" {...l} strokeWidth="1.800" opacity=".35" />
</g>

export default function GarlandButton({ children, ...props }) {
  return <button type="button" className="garland-button" {...props}>
    <svg aria-hidden="true" viewBox="0 0 320 140" fill="none">
      {BACK.map(at => <Leaf key={at.join()} at={at} fill="#4f7a65" />)}
      {FRONT.map(at => <Leaf key={at.join()} at={at} fill="#6a9279" />)}
      <path d="M78 74C78 56 112 46 160 46S242 56 242 74S208 100 160 100S78 92 78 74Z" fill="#5d8069" {...l} />
      <path d="M70 55C66 44 80 36 90 38C94 27 110 24 119 30C127 18 148 16 157 25C168 16 187 19 193 29C203 23 219 27 222 37C236 34 252 43 249 55C247 64 237 63 232 57C226 52 219 53 215 59C210 66 201 65 197 58C192 51 184 51 179 56C173 62 164 61 160 54C155 48 146 48 141 55C137 64 126 66 121 58C116 51 108 52 103 58C98 64 90 62 86 57C81 62 72 63 70 55Z" fill="#fffdfb" {...l} />
      <path d="M95 42Q104 33 114 36M129 30Q139 24 149 29" stroke="#d9e2ee" strokeWidth="3" strokeLinecap="round" />
      {[[88, 95, 8.5, '#c4596f'], [104, 102, 7.5, '#e9bd68'], [236, 95, 8.5, '#c4596f'], [221, 103, 7, '#d98a9b']].map(([x, y, r, fill]) => <g key={x}><circle cx={x} cy={y} r={r} fill={fill} {...l} /><circle cx={x - r * 0.33} cy={y - r * 0.35} r={r * 0.24} fill="#fff" opacity=".8" /></g>)}
    </svg>
    <span>{children}</span>
  </button>
}
