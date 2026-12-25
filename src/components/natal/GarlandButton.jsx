import { useLayoutEffect, useRef, useState } from 'react'

// Botão "Natal": uma guirlanda de pinheiro com enfeites e neve em cima, desenhada na largura real do botão.
const INK = '#4d3640', H = 60, PAD = 26
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

// ponto e direção para fora ao longo da pílula, no sentido do relógio a partir do canto de cima à esquerda
function rim(d, w) {
  const r = H / 2, flat = w - H, arc = Math.PI * r, total = 2 * flat + 2 * arc
  d = ((d % total) + total) % total
  if (d < flat) return [r + d, 0, -Math.PI / 2]
  if ((d -= flat) < arc) { const a = -Math.PI / 2 + d / r; return [w - r + Math.cos(a) * r, r + Math.sin(a) * r, a] }
  if ((d -= arc) < flat) return [w - r - d, H, Math.PI / 2]
  const a = Math.PI / 2 + (d - flat) / r
  return [r + Math.cos(a) * r, r + Math.sin(a) * r, a]
}
// raminho: haste com agulhas dos dois lados
function sprig(x, y, angle, size, next) {
  const dx = Math.cos(angle), dy = Math.sin(angle), p = n => n.toFixed(1)
  let path = `M${p(x)} ${p(y)}L${p(x + dx * size)} ${p(y + dy * size)}`
  for (let k = 0.12; k < 1; k += 0.15) for (const side of [-1, 1]) {
    const a = angle + side * (0.72 + next() * 0.2), len = size * (0.52 - k * 0.26), sx = x + dx * size * k, sy = y + dy * size * k
    path += `M${p(sx)} ${p(sy)}L${p(sx + Math.cos(a) * len)} ${p(sy + Math.sin(a) * len)}`
  }
  return path
}
function build(w) {
  const next = rand(41), total = 2 * (w - H) + Math.PI * H, layers = [[], [], []]
  const count = Math.round(total / 13)
  layers.forEach((layer, j) => { for (let i = 0; i < count; i++) {
    const [x, y, out] = rim((i + j / 3 + next() * 0.4) * (total / count), w), inset = 5 + j * 4
    // os ramos correm deitados, todos para o mesmo lado, abrindo um pouco para fora
    layer.push(sprig(x - Math.cos(out) * inset, y - Math.sin(out) * inset, out + 0.85 + (next() - 0.5) * 0.7, 18 - j * 2 + next() * 5, next))
  } })
  // neve: um acúmulo contínuo que acompanha a curva de cima, some nas pontas e escorre em gotas arredondadas
  const r = H / 2, left = 7, right = w - 7, phase = next() * 6, up = [], down = [], shade = []
  const edge = x => { const k = x < r ? r - x : x > w - r ? x - (w - r) : 0; return r - Math.sqrt(Math.max(0, r * r - k * k)) }
  for (let x = left; x <= right; x += 2) {
    const fade = Math.min(1, (x - left) / 26, (right - x) / 26) ** 0.6, y = edge(x)
    const lift = (9 + 2.4 * Math.sin(x / 17 + phase) + 1.6 * Math.sin(x / 7.3)) * fade, drip = (4 + 8 * Math.abs(Math.sin(x / 15 + phase * 2)) ** 1.5 * (0.65 + 0.35 * Math.sin(x / 31))) * fade
    up.push(`${x} ${(y - lift).toFixed(1)}`); down.unshift(`${x} ${(y + drip).toFixed(1)}`); shade.unshift(`${x} ${(y + drip - 3.4 * fade).toFixed(1)}`)
  }
  const snow = `M${up.join('L')}L${down.join('L')}Z`, light = `M${up.join('L')}L${shade.join('L')}Z`
  // enfeites pendurados na borda de baixo e nas pontas
  const bottom = Math.max(4, Math.round((w - 90) / 46)), balls = Array.from({ length: bottom }, (_, i) => ({ x: 56 + (i * (w - 104)) / (bottom - 1), y: H + (i % 2 ? 1 : 6), r: i % 2 ? 5 : 6.5, fill: ['#cf7488', '#ecc67d', '#a8566b'][i % 3] }))
  const lights = Array.from({ length: bottom - 1 }, (_, i) => ({ x: 56 + ((i + 0.5) * (w - 104)) / (bottom - 1), y: H - 5 }))
  return { layers: layers.map(layer => layer.join('')), snow, light, balls, lights }
}

export default function GarlandButton({ children, ...props }) {
  const node = useRef(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const read = () => setW(Math.round(node.current.offsetWidth)), watch = new ResizeObserver(read)
    read(); watch.observe(node.current)
    return () => watch.disconnect()
  }, [])
  const art = w > 120 ? build(w) : null
  return <button ref={node} type="button" className="garland-button" {...props}>
    {art && <svg aria-hidden="true" width={w + PAD * 2} height={H + PAD * 2} viewBox={`${-PAD} ${-PAD} ${w + PAD * 2} ${H + PAD * 2}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={art.layers[0]} stroke="#2c4a3d" strokeWidth="3.2" />
      <rect x="5" y="5" width={w - 10} height={H - 10} rx={(H - 10) / 2} fill="#365a49" />
      <path d={art.layers[1]} stroke="#4c7762" strokeWidth="2" /><path d={art.layers[2]} stroke="#86ae95" strokeWidth="1.15" />
      <g className="garland-lights">{art.lights.map(l => <g key={l.x}><circle cx={l.x} cy={l.y} r="8" fill="#ffdf94" opacity=".35" /><circle cx={l.x} cy={l.y} r="2.6" fill="#fff0c4" /></g>)}</g>
      {art.balls.map(b => <g key={b.x}><path d={`M${b.x} ${b.y - b.r}v-4`} stroke={INK} strokeWidth="1.4" /><circle cx={b.x} cy={b.y} r={b.r} fill={b.fill} stroke={INK} strokeWidth="1.5" /><path d={`M${b.x - b.r * 0.45} ${b.y - b.r * 0.1}q0 ${-b.r * 0.4} ${b.r * 0.4} ${-b.r * 0.45}`} stroke="#fff" strokeWidth="1.5" opacity=".8" /></g>)}
      <path d={art.snow} fill="#dbe3ef" stroke={INK} strokeWidth="1.5" /><path d={art.light} fill="#fffefc" />
      <g className="garland-bow" transform="translate(27 45)" stroke={INK} strokeWidth="1.5">
        <path d="M-2 2L-11 21L-3 18L1 24L4 4ZM3 2L13 19L6 18L3 24L0 4Z" fill="#a8566b" /><path d="M0 0C-7-13-23-14-22-2C-21 9-8 8 0 0ZM0 0C7-13 23-14 22-2C21 9 8 8 0 0Z" fill="#cf7488" /><path d="M-5-2Q-12-6-17-3M5-2Q12-6 17-3" fill="none" opacity=".5" /><rect x="-5" y="-5.500" width="10" height="10.500" rx="4" fill="#dc8d9e" />
      </g>
    </svg>}
    <span className="garland-label">{children}<i aria-hidden="true">↗</i></span>
  </button>
}
