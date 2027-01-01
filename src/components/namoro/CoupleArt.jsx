// Nós dois de frente, abraçados no meio das tulipas. Mesmo traço da cena: cor chapada e contorno escuro.
const INK = '#4d3640'
const l = { stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const HER = '#c8906f', HIM = '#f4d0ba'

// [x do pé, altura, inclinação, cor, tamanho]
const BACK = [[22, 96, -16, '#e3a0af', 0.9], [48, 128, -8, '#c4596f', 0.95], [74, 148, -5, '#f2c6a0', 0.85], [252, 130, 8, '#e3a0af', 0.95], [278, 98, 16, '#c4596f', 0.9], [228, 150, 5, '#f2c6a0', 0.85]]
const FRONT = [[8, 50, -14, '#c4596f', 1], [40, 68, -9, '#f2c6a0', 1.05], [72, 50, -3, '#e3a0af', 1.05], [104, 38, 4, '#c4596f', 0.95], [150, 32, 0, '#f2c6a0', 0.95], [196, 38, -4, '#e3a0af', 0.95], [228, 52, 3, '#c4596f', 1.05], [260, 68, 9, '#e3a0af', 1.05], [292, 50, 14, '#f2c6a0', 1]]

function Tulip({ x, h, r, fill, s, i }) {
  return <g transform={`translate(${x} 232) rotate(${r})`}><g className="nm-tulip" style={{ '--d': `${i * -0.63}s` }}>
    <path d={`M0 0V${-h}`} fill="none" stroke={INK} strokeWidth="6.400" strokeLinecap="round" /><path d={`M0 0V${-h}`} fill="none" stroke="#7fa07f" strokeWidth="2.800" strokeLinecap="round" />
    <path d={`M0 -6C-16 ${-h * 0.25}-18 ${-h * 0.5}-15 ${-h * 0.66}C-4 ${-h * 0.5} 0 ${-h * 0.3} 0-6Z`} fill="#8fb18f" {...l} strokeWidth="1.800" />
    <g transform={`translate(0 ${-h}) scale(${s})`}><path d="M0 4C-17 4-20-12-16-30C-10-28-6-24-4-20L0-34L4-20C6-24 10-28 16-30C20-12 17 4 0 4Z" fill={fill} {...l} /><path d="M-4-20C-9-12-8-4 0 4C8-4 9-12 4-20" fill="none" {...l} strokeWidth="1.600" opacity=".7" /></g>
  </g></g>
}
const bed = (list, from) => list.map(([x, h, r, fill, s], i) => <Tulip key={x} x={x} h={h} r={r} fill={fill} s={s} i={i + from} />)
const heart = 'M0 9C-15-1-12-11-6-11C-2-11 0-8 0-5C0-8 2-11 6-11C12-11 15-1 0 9Z'

export default function CoupleArt() {
  return <svg className="nm-art" viewBox="-14 0 328 236" fill="none" aria-hidden="true">
    {bed(BACK, 0)}
    {[[150, 22, 1.1, '#c4596f'], [122, 12, 0.65, '#e3a0af'], [176, 10, 0.7, '#e3a0af']].map(([x, y, s, fill], i) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path className="nm-heart" style={{ '--d': `${i * -0.8}s` }} d={heart} fill={fill} {...l} /></g>)}
    {/* ela: cabelo preto comprido atrás do corpo */}
    <path d="M78 96C74 60 96 46 117 46C140 46 154 62 152 94C152 128 160 160 150 196H72C64 160 80 130 78 96Z" fill="#2c2529" {...l} />
    {/* corpos */}
    <path d="M150 236C148 190 156 152 186 148C218 148 234 176 236 236Z" fill="#6f8f9f" {...l} /><path d="M172 150C176 162 196 162 200 150L196 136H176Z" fill={HIM} {...l} />
    <path d="M66 236C66 192 80 158 108 154H124C148 158 160 190 160 236Z" fill="#bd7184" {...l} /><path d="M104 154C108 168 126 168 130 154L126 138H108Z" fill={HER} {...l} />
    {/* o braço dele por trás e a mão no ombro dela; a mão dela no peito dele */}
    <path d="M72 184C68 178 72 170 79 171C84 166 91 169 90 175C94 180 90 188 84 188C79 191 73 189 72 184Z" fill={HIM} {...l} strokeWidth="1.900" />
    <path d="M132 200C148 204 166 200 180 190" stroke={INK} strokeWidth="22" strokeLinecap="round" /><path d="M132 200C148 204 166 200 180 190" stroke="#bd7184" strokeWidth="17.600" strokeLinecap="round" /><path d="M176 183C184 176 196 178 197 185C197 193 188 198 181 196Z" fill={HER} {...l} strokeWidth="1.900" />
    {/* ele: cabelo castanho curto e óculos */}
    <g transform="rotate(-7 186 108)">
      <path d="M150 102C144 100 143 116 153 117M222 102C228 100 229 116 219 117" fill={HIM} {...l} />
      <path d="M152 96C152 66 220 66 220 96C222 128 206 146 186 146C166 146 150 128 152 96Z" fill={HIM} {...l} />
      <path d="M150 102C140 70 160 54 184 56C212 50 232 72 222 102C218 96 217 90 215 84C204 88 190 86 180 78C174 86 162 88 157 86C156 92 154 98 150 102Z" fill="#7b5240" {...l} /><path d="M170 62C178 60 184 62 188 68M198 60C206 62 212 68 214 76" {...l} strokeWidth="1.500" opacity=".5" />
      <circle cx="171" cy="106" r="12.500" fill="#fff" fillOpacity=".35" {...l} /><circle cx="202" cy="106" r="12.500" fill="#fff" fillOpacity=".35" {...l} /><path d="M183.500 105Q186.500 102 189.500 105M158.500 104L152 101M214.500 104L221 101" {...l} />
      <path d="M165 108Q171 101 177 108M196 108Q202 101 208 108" {...l} strokeWidth="2.600" />
      <path d="M175 124Q187 137 199 124Q187 128 175 124Z" fill="#fff" {...l} strokeWidth="2" /><ellipse cx="162" cy="123" rx="6" ry="3.600" fill="#e88f8f" opacity=".5" /><ellipse cx="211" cy="123" rx="6" ry="3.600" fill="#e88f8f" opacity=".5" />
    </g>
    {/* ela: franja repartida, laço */}
    <g transform="rotate(8 116 112)">
      <path d="M84 102C84 70 148 70 148 102C150 134 134 150 116 150C98 150 82 134 84 102Z" fill={HER} {...l} />
      <path d="M82 120C74 74 92 56 116 56C142 56 158 76 150 120C149 104 142 90 126 76C116 90 96 98 88 100C85 106 83 112 82 120Z" fill="#2c2529" {...l} /><path d="M97 70C104 64 112 62 118 63M138 74C143 80 146 86 147 94" stroke="#7b6a72" strokeWidth="2.400" strokeLinecap="round" />
      <path d="M95 112Q101 105 107 112M125 112Q131 105 137 112" {...l} strokeWidth="2.600" /><path d="M94 109L90 106M138 109L142 106" {...l} strokeWidth="1.800" />
      <path d="M104 126Q116 140 128 126Q116 130 104 126Z" fill="#fff" {...l} strokeWidth="2" /><ellipse cx="93" cy="124" rx="6" ry="3.600" fill="#d9647a" opacity=".45" /><ellipse cx="139" cy="124" rx="6" ry="3.600" fill="#d9647a" opacity=".45" />
      <g transform="translate(92 68) rotate(-28)"><path d="M0 0C-8-12-19-9-16 0C-19 9-8 12 0 0C8 12 19 9 16 0C19-9 8-12 0 0Z" fill="#e3a0af" {...l} /><circle r="4" fill="#c4596f" {...l} strokeWidth="1.800" /></g>
    </g>
    {bed(FRONT, 6)}
  </svg>
}
