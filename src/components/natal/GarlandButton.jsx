// Botão "Natal": um arranjo solto de folhas com neve em cima, no mesmo traço da cena.
const l = { stroke: '#4d3640', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
// folhas: [x, y, ângulo, tamanho]; as de trás são mais escuras
const BACK = [[70, 66, 196, 1.05], [84, 52, 222, 1], [122, 46, 248, 0.92], [160, 44, 272, 0.9], [200, 46, 294, 0.92], [236, 52, 318, 1], [250, 66, -16, 1.05], [92, 84, 146, 1], [136, 88, 112, 0.86], [184, 88, 68, 0.86], [228, 84, 34, 1]]
const FRONT = [[72, 74, 172, 1.16], [92, 60, 206, 1], [228, 60, -26, 1], [248, 74, 8, 1.16], [112, 86, 130, 0.88], [160, 90, 92, 0.78], [208, 86, 50, 0.88]]
const Leaf = ({ at: [x, y, angle, size], fill }) => <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
  <path d="M-14 0C-8-13 4-16 13-13Q17-15 20-11Q30-12 35-7Q43-6 52 0Q43 6 35 7Q30 12 20 11Q17 15 13 13C4 16-8 13-14 0Z" fill={fill} {...l} strokeWidth={2.2 / size} /><path d="M4 0H40M17 0L23-5M17 0L23 5M28 0L33-3.500M28 0L33 3.500" {...l} strokeWidth="1.500" opacity=".45" />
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
