// Botão "Natal": um arranjo solto de folhas com neve em cima, no mesmo traço da cena.
const l = { stroke: '#4d3640', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
// folhas: [x, y, ângulo, tamanho]; as de trás são mais escuras
const BACK = [[235, 82, 30, 1], [216, 93, 59, 1], [194, 99, 74, 1], [171, 102, 85, 1], [149, 102, 95, 1], [126, 99, 106, 1], [104, 93, 121, 1], [85, 82, 150, 1], [85, 62, -150, 1], [104, 51, -121, 1], [126, 45, -106, 1], [149, 42, -95, 1], [171, 42, -85, 1], [194, 45, -74, 1], [216, 51, -59, 1], [235, 62, -30, 1]]
const FRONT = [[236, 72, 0, 0.95], [222, 86, 51, 0.95], [202, 93, 69, 0.95], [181, 96, 81, 0.95], [160, 97, 90, 0.95], [139, 96, 99, 0.95], [118, 93, 111, 0.95], [98, 86, 129, 0.95], [84, 72, -180, 0.95], [98, 58, -129, 0.95], [118, 51, -111, 0.95], [139, 48, -99, 0.95], [160, 47, -90, 0.95], [181, 48, -81, 0.95], [202, 51, -69, 0.95], [222, 58, -51, 0.95]]
const Leaf = ({ at: [x, y, angle, size], fill }) => <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
  <path d="M-10 0C-8-10 2-13 11-12C20-11 27-5 27 0C27 5 20 11 11 12C2 13-8 10-10 0Z" fill={fill} {...l} strokeWidth={2.2 / size} /><path d="M9 0H19" {...l} strokeWidth="1.600" opacity=".35" />
</g>

export default function GarlandButton({ children, ...props }) {
  return <button type="button" className="garland-button" {...props}>
    <svg aria-hidden="true" viewBox="34 14 252 116" fill="none">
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
