import { useEffect, useMemo, useRef, useState } from 'react'
import { ANIMALS } from '../../data/pampaAnimals'
import { toneOf } from '../../data/natal'
import { hourFor, mix, skyAt } from '../../utils/pampaSky'
import { buildGrass, buildSky, drawGrass, drawSky } from '../../utils/pampaField'
import { constellation } from '../../utils/starLetters'
import Animal from './Animals'
import { tap, useStage } from './useStage'

const TULIPS = [[0.045, 862], [0.07, 884], [0.185, 812], [0.35, 886], [0.6, 884], [0.725, 812], [0.95, 756], [0.97, 784], [0.485, 892]]
const SMALL_TULIPS = [[0.05, 772], [0.95, 752], [0.6, 700], [0.6, 893], [0.06, 893]]
const ridge = (w, base, amp, phase) => { let d = `M-20 900V${base}`; for (let x = -20; x <= w + 40; x += 24) d += `L${x} ${(base - amp * (Math.sin(x / 260 + phase) + 0.55 * Math.sin(x / 121 + phase * 2.3) + 1)).toFixed(1)}`; return `${d}V900Z` }
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Pinheirinho enfeitado ao lado do casal: camadas de galhos, festão, enfeites e luzinhas.
const tier = (top, bottom, half) => { let d = `M0 ${top}C${-half * 0.16} ${top + (bottom - top) * 0.5} ${-half * 0.55} ${bottom - 14} ${-half} ${bottom}`; const n = 5, step = (half * 2) / n; for (let i = 0; i < n; i++) d += `q${step * 0.5} ${i === 2 ? 17 : 13} ${step} 0`; return `${d}C${half * 0.55} ${bottom - 14} ${half * 0.16} ${top + (bottom - top) * 0.5} 0 ${top}Z` }
const LIGHTS = [[-52, -48], [-25, -40], [6, -38], [36, -42], [57, -50], [-38, -93], [-11, -87], [20, -88], [42, -96], [-25, -134], [3, -129], [27, -136], [-12, -172], [12, -174]]
function Tree({ ink, night }) {
  const c = color => mix(color, '#2a2958', night * 0.4), l = { stroke: ink, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return <g>
    <ellipse cx="0" cy="3" rx="66" ry="8" fill="#1b1730" opacity=".2" />
    <circle cx="0" cy="-110" r="170" fill="url(#np-tree)" opacity={night * 0.75} />
    <path d="M-7 0V-40H7V0Z" fill={c('#8d6654')} {...l} /><path d="M-25-22H25L20 3Q0 9-20 3Z" fill={c('#c79a7c')} {...l} /><path d="M-23-12Q0-6 23-12M-21-3Q0 3 21-3" fill="none" {...l} opacity=".5" />
    <g className="np-tree">
      {[[-108, -34, 76, '#5d8069'], [-152, -80, 60, '#6a8f76'], [-192, -122, 45, '#779c82'], [-226, -162, 30, '#86aa8f']].map(([a, b, h, color]) => <g key={a}><path d={tier(a, b, h)} fill={c(color)} {...l} /><path d={`M${h * 0.08} ${a + 16}C${h * 0.2} ${a + (b - a) * 0.6} ${h * 0.5} ${b - 16} ${h * 0.93} ${b}q${-h * 0.2} 12 ${-h * 0.4} 0q${-h * 0.2} 13 ${-h * 0.33} 4C${h * 0.3} ${b - 20} ${h * 0.14} ${a + 40} ${h * 0.08} ${a + 16}Z`} fill={c('#34574a')} opacity=".3" /></g>)}
      <path d="M-24-172Q2-156 24-172M-40-128Q4-104 42-128M-56-86Q2-58 58-86" fill="none" stroke={c('#f3dcb4')} strokeWidth="3" strokeDasharray=".1 6.500" strokeLinecap="round" />
      {[[-40, -56, '#c4596f'], [22, -54, '#e9bd68'], [-10, -104, '#d98a9b'], [34, -108, '#c4596f'], [-20, -148, '#e9bd68'], [14, -152, '#d98a9b']].map(([x, y, color]) => <g key={x}><circle cx={x} cy={y} r="6.500" fill={c(color)} {...l} strokeWidth="1.500" /><circle cx={x - 2} cy={y - 2.500} r="1.600" fill="#fff" opacity=".7" /></g>)}
      {LIGHTS.map(([x, y], i) => <g key={i} className="np-bulb" style={{ animationDelay: `${(i * 0.37) % 2.4}s` }}><circle cx={x} cy={y} r="9" fill={['#ffdf9a', '#ffc4b5', '#fff2d2'][i % 3]} opacity={0.12 + night * 0.26} /><circle cx={x} cy={y} r="2.700" fill={['#ffe6ae', '#ffd0c2', '#fff8e6'][i % 3]} /></g>)}
      <circle cx="0" cy="-236" r="30" fill="url(#np-tree)" /><path d="M0-256L5.500-242 20-241 8.700-231.500 12.500-217 0-225-12.500-217-8.700-231.500-20-241-5.500-242Z" fill={mix('#f6d58c', '#ffe8b4', night)} {...l} />
    </g>
  </g>
}

function Couple({ ink, night }) {
  const c = color => mix(color, '#2c2846', night * 0.38), l = { stroke: ink, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return <g>
    <ellipse cx="0" cy="4" rx="104" ry="10" fill="#2b2027" opacity=".16" />
    <path d="M-92-22C-96-10-94 0-88 4H88C96 0 96-14 90-22Z" fill={c('#8d6654')} {...l} /><ellipse cx="89" cy="-9" rx="8" ry="13" fill={c('#c79a7c')} {...l} />
    {/* um pala só para os dois */}
    <path d="M-68-14C-76-60-62-94-36-98C-22-100-10-96 0-88C12-98 26-102 42-98C68-92 78-58 72-14C40-4-38-4-68-14Z" fill={c('#bd7184')} {...l} />
    <path d="M-68-14C-74-44-68-72-54-88C-52-60-40-34-6-22C24-14 54-20 72-14C40-4-38-4-68-14Z" fill={c('#8d4a60')} opacity=".4" /><path className="np-warm" d="M42-98C68-92 78-58 72-14L58-11C62-48 58-78 42-98Z" fill="#ffc88f" opacity={0.12 + night * 0.4} /><path d="M-70-34C-30-24 34-24 73-34M-71-46C-30-36 34-36 74-46" fill="none" stroke={c('#f3d9d5')} strokeWidth="3" /><path d="M-68-14l-3 9M-54-10l-2 9M-38-8l-1 9M-20-7v9M0-7v9M20-7v9M38-8l1 9M54-10l2 9M71-14l3 9" fill="none" {...l} stroke={c('#8f4d61')} /><path d="M0-88C3-64 2-40 0-26" fill="none" {...l} opacity=".5" />
    {/* ela: cabelo preto comprido, apoiada nele */}
    <g transform="rotate(7 -30 -98)"><path d="M-60-122C-62-152-46-166-30-166C-12-166 0-152-1-122C0-100 0-82-6-70C-22-62-42-62-54-70C-60-84-60-102-60-122Z" fill={c('#2c2529')} {...l} /><path d="M-30-162C-34-130-34-100-32-68M-46-150C-50-122-50-96-47-72M-14-150C-12-122-12-96-15-72" fill="none" stroke={c('#5b4c53')} strokeWidth="1.4" /><path d="M-52-140C-40-132-18-132-8-141" fill="none" stroke={c('#8d7780')} strokeWidth="3" strokeLinecap="round" opacity=".55" /><path d="M-55-88C-42-82-18-82-5-90" fill="none" stroke={c('#d98a9b')} strokeWidth="4.5" strokeLinecap="round" /><path d="M-30-85C-39-95-46-88-40-82C-46-76-38-70-30-81C-22-70-14-76-20-82C-14-88-21-95-30-85Z" fill={c('#d98a9b')} {...l} strokeWidth="1.4" /></g>
    {/* ele: cabelo castanho curto, haste dos óculos aparecendo */}
    <g transform="rotate(-4 36 -98)"><path d="M26-104H48V-90H26Z" fill={c('#f0c9b2')} {...l} /><path d="M9-132C6-124 9-116 14-118M66-132C70-124 66-116 61-118" fill={c('#f0c9b2')} {...l} /><path d="M10-134C10-158 22-169 38-169C54-169 66-158 65-134C66-116 56-102 38-102C20-102 9-116 10-134Z" fill={c('#7b5240')} {...l} /><path d="M28-168C26-176 34-178 40-170M40-150C48-146 46-134 37-135C30-136 31-146 38-145M20-150C16-142 16-130 20-122M58-146C60-138 59-128 55-121" fill="none" {...l} /><path d="M4-133L11-136M71-133L64-136" fill="none" stroke={night > 0.5 ? ink : '#4d3640'} strokeWidth="3" strokeLinecap="round" /></g>
  </g>
}
function Fire({ ink, night }) {
  const c = color => mix(color, '#2c2846', night * 0.35), l = { stroke: ink, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return <g>
    <circle cx="0" cy="-30" r="230" fill="url(#np-fire)" opacity={0.25 + night * 0.75} className="np-glow" />
    <path d="M-62 4L-6-150 M62 4L2-150M-10-138L-2-150 6-138" fill="none" {...l} strokeWidth="3" /><path d="M-1-146V-116" fill="none" {...l} />
    <g><path d="M-18-108C-18-120 16-120 16-108" fill="none" {...l} /><path d="M-22-104H20L24-76C20-68-22-68-26-76ZM22-96L38-104 40-98 24-84" fill={c('#5a4a50')} {...l} /><path d="M-8-104C-6-110 4-110 6-104" fill={c('#5a4a50')} {...l} /></g>
    <path d="M-34 2L30-10M34 2L-30-10M-22 6H24" fill="none" stroke={c('#7a5546')} strokeWidth="10" strokeLinecap="round" />
    <g className="np-flame"><path d="M-22-6C-34-28-16-38-14-60C-2-50 0-42 2-34C8-42 8-50 8-56C22-42 32-22 20-6Z" fill="#e58b5f" /><path d="M-17-6C-27-24-12-32-9-50C0-41 3-34 5-28C10-34 11-40 11-44C23-34 27-19 16-6Z" fill="#f2ab6a" /><path d="M-12-6C-18-20-8-28-5-40C2-32 4-26 6-22C10-26 10-30 11-33C18-22 18-12 12-6Z" fill="#f8cf83" /></g>
    {[[-50, 8, 13], [-28, 14, 14], [0, 16, 14], [28, 14, 14], [50, 8, 13]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.7} fill={c('#b9aaae')} {...l} />)}
    {[0, 1, 2, 3, 4, 5].map(i => <circle key={i} className="np-spark" style={{ animationDelay: `${i * -0.7}s`, '--dx': `${(i % 2 ? 1 : -1) * (8 + i * 5)}px` }} cx={i * 4 - 10} cy="-50" r="2" fill="#f8cf83" />)}
  </g>
}
function Cuia({ ink, night, letter, lifted }) {
  const c = color => mix(color, '#2c2846', night * 0.3), l = { stroke: ink, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return <g>
    <ellipse cx="0" cy="3" rx="62" ry="8" fill="#2b2027" opacity=".16" />
    {letter && <g className={`np-letter ${lifted ? 'is-out' : ''}`}><path d="M-56-4L-48-34H50L58-4Z" fill={c('#fff8ee')} {...l} /><path d="M-48-34L2-14 50-34M-56-4L-14-20M58-4L18-20" fill="none" {...l} /><circle cx="30" cy="-14" r="6" fill={c('#bd7184')} {...l} /></g>}
    <g className={`np-cuia ${lifted ? 'is-up' : ''}`}>
      <path d="M12-72L30-122M30-122L40-126" fill="none" stroke={c('#d3b27a')} strokeWidth="5" strokeLinecap="round" /><path d="M12-72L30-122M30-122L40-126" fill="none" stroke={ink} strokeWidth="1" opacity=".6" />
      <path d="M-22-74C-40-60-36-22-10-16C-6-14 8-14 12-16C38-22 40-60 24-74Z" fill={c('#a5705a')} {...l} /><path d="M-10-16L-14-8H16L12-16Z" fill={c('#8d5c4b')} {...l} />
      <ellipse cx="1" cy="-74" rx="23" ry="8" fill={c('#d9dfd9')} {...l} /><path d="M-19-74C-14-86 8-86 14-76C8-70-12-69-19-74Z" fill={c('#7f9a62')} {...l} />
      <path className="np-steam" d="M-8-92C-14-102-2-108-8-120M4-92C-1-102 10-108 5-118" fill="none" stroke="#fff" strokeWidth="2" opacity=".6" strokeLinecap="round" />
    </g>
  </g>
}

// Céu e capim em canvas, com um relógio só. Desenha cerca de 30 vezes por segundo.
function useField(width, narrow, sky, refs, quiet) {
  const now = useRef(sky)
  useEffect(() => { now.current = sky }, [sky])
  useEffect(() => {
    const layers = refs.map(ref => ref.current)
    if (layers.some(el => !el)) return undefined
    const scale = (layers[0].clientHeight / 900 || 1) * Math.min(window.devicePixelRatio || 1, 2)
    const contexts = layers.map(el => { el.width = Math.round(width * scale); el.height = Math.round(900 * scale); const c = el.getContext('2d'); c.scale(scale, scale); return c })
    const stars = buildSky(width, scale, quiet), field = buildGrass(width, false), close = buildGrass(width, true)
    const start = performance.now(), still = calm()
    let frame = 0, last = -100
    const draw = time => {
      if (time - last >= 31) {
        last = time; const t = still ? 3 : (time - start) / 1000
        drawSky(contexts[0], stars, now.current, t, narrow)
        contexts[1].clearRect(0, 580, width, 320); drawGrass(contexts[1], field, now.current, t)
        contexts[2].clearRect(0, 780, width, 120); drawGrass(contexts[2], close, now.current, t)
      }
      if (!still) frame = requestAnimationFrame(draw)
    }
    draw(start)
    const redraw = still ? window.setInterval(() => { last = -100; draw(performance.now()) }, 1500) : 0
    return () => { cancelAnimationFrame(frame); window.clearInterval(redraw) }
  }, [width, narrow, refs, quiet])
}

export default function PampaScene({ config, skyMode, vales, popping, hasLetter, onLetter, onGift, still = false }) {
  const { ref, width: w, narrow } = useStage()
  const skyLayer = useRef(null), grassLayer = useRef(null), frontLayer = useRef(null)
  const layers = useMemo(() => [skyLayer, grassLayer, frontLayer], [])
  const [seconds, setSeconds] = useState(0)
  const [touched, setTouched] = useState(null)
  const [lifted, setLifted] = useState(false)
  const [here, setHere] = useState(() => (calm() ? vales.map(vale => vale.id) : []))
  useEffect(() => { const start = Date.now(); const timer = window.setInterval(() => setSeconds((Date.now() - start) / 1000), 600); return () => window.clearInterval(timer) }, [skyMode])
  const hour = hourFor(skyMode, seconds)
  const sky = useMemo(() => skyAt(hour), [hour])
  const { ink, night, text } = sky
  // o cabeçalho e o título ficam fora do desenho, mas acompanham a cor do céu
  useEffect(() => { ref.current?.closest('.nt-shell')?.style.setProperty('--sky-text', text) }, [ref, text])
  const hills = useMemo(() => [ridge(w, 548, 26, 0.6), ridge(w, 588, 24, 2.4), ridge(w, 628, 17, 4.1), ridge(w, 742, 15, 1.2)], [w])
  const letters = useMemo(() => constellation(config.initials), [config.initials])
  const unit = narrow ? Math.min(27, 250 / (letters.width || 1)) : 29
  const lx = narrow ? w * 0.56 - (letters.width * unit) / 2 : w * 0.845 - (letters.width * unit) / 2, ly = narrow ? 262 : 205
  const quiet = useMemo(() => ({ x: lx, y: ly, w: letters.width * unit, h: unit * 4 }), [lx, ly, letters, unit])
  useField(w, narrow, sky, layers, quiet)
  // as iniciais se desenham sozinhas pouco depois de anoitecer; tocar no céu apaga e desenha de novo
  const drawn = touched ?? (sky.stars > 0.92 && seconds > 9)
  const layout = narrow ? 'narrow' : 'wide'
  const place = ([x, y, s]) => `translate(${x * w} ${y}) scale(${s})`
  const openLetter = () => { if (lifted) return; setLifted(true); window.setTimeout(() => { onLetter(); window.setTimeout(() => setLifted(false), 600) }, 850) }
  const cast = (still ? [] : vales).map((vale, i) => ({ vale, i, spot: ANIMALS[i % ANIMALS.length], extra: Math.floor(i / ANIMALS.length) })).sort((a, b) => a.spot[layout][1] - b.spot[layout][1])
  const front = narrow ? 780 : 770

  return <div ref={ref} className="np-scene">
    <canvas ref={skyLayer} aria-hidden="true" />
    <svg viewBox={`0 0 ${w} 900`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><radialGradient id="np-sun"><stop stopColor="#fff6df" /><stop offset=".3" stopColor="#ffe9c4" stopOpacity=".6" /><stop offset="1" stopColor="#ffe9c4" stopOpacity="0" /></radialGradient>
        <linearGradient id="np-haze" x2="0" y2="1"><stop stopColor={sky.low} stopOpacity="0" /><stop offset=".6" stopColor={sky.low} stopOpacity=".5" /><stop offset="1" stopColor={sky.low} stopOpacity="0" /></linearGradient></defs>
      {sky.sun > 0 && sky.sun < 1.06 && <g transform={`translate(${w * (0.12 + sky.sun * 0.72)} ${560 - Math.sin(Math.min(1, sky.sun) * Math.PI) * 430 + (sky.sun > 1 ? 40 : 0)})`}><circle r="150" fill="url(#np-sun)" /><circle r="34" fill="#fff3d6" /></g>}
      <path d={hills[0]} fill={sky.far} /><rect y="470" width={w} height="110" fill="url(#np-haze)" opacity=".5" /><path d={hills[1]} fill={sky.middle} />
      <g transform={`translate(${w * (narrow ? 0.76 : 0.585)} ${narrow ? 548 : 566}) scale(${narrow ? 0.62 : 0.9})`} fill={mix(sky.middle, night > 0.5 ? '#191a33' : '#4c5a4a', 0.55)}><path d="M-3 12L-2-24H3L4 12Z" /><path d="M-40-26C-46-40-30-50-22-46C-16-60 12-62 18-48C34-52 46-38 38-27C24-18-26-18-40-26Z" /></g>
      <path d={hills[2]} fill={sky.near} /><path d={hills[3]} fill={sky.ground} />
    </svg>
    <canvas ref={grassLayer} aria-hidden="true" />
    <svg viewBox={`0 0 ${w} 900`} preserveAspectRatio="xMidYMax slice" role="group" aria-label="Um campo nos pampas gaúchos">
      <defs>
        <radialGradient id="np-fire"><stop stopColor="#ffc27a" stopOpacity=".62" /><stop offset=".45" stopColor="#f0a070" stopOpacity=".2" /><stop offset="1" stopColor="#f0a070" stopOpacity="0" /></radialGradient>
        <radialGradient id="np-tree"><stop stopColor="#ffe3a6" stopOpacity=".5" /><stop offset="1" stopColor="#ffe3a6" stopOpacity="0" /></radialGradient>
        <radialGradient id="np-halo"><stop stopColor="#fff" stopOpacity=".75" /><stop offset=".25" stopColor="#ffd9e2" stopOpacity=".3" /><stop offset="1" stopColor="#ffd9e2" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={w} height="520" fill="transparent" {...(sky.stars > 0.5 && letters.lines.length ? { ...tap(() => setTouched(!drawn)), 'aria-label': 'Tocar nas estrelas' } : {})} />
      {letters.lines.length > 0 && <g className={`np-letters ${drawn ? 'is-on' : ''}`} transform={`translate(${lx} ${ly})`} opacity={sky.stars ** 2} pointerEvents="none">
        {letters.lines.map((s, i) => <g key={i} style={{ '--at': `${i * 0.16}s` }} stroke={s.heart ? '#ffb3c4' : '#ffe9ee'} strokeLinecap="round">{[[6, 0.1], [1.2, 0.85]].map(([size, a]) => <line key={size} pathLength="1" x1={s.x1 * unit} y1={s.y1 * unit} x2={s.x2 * unit} y2={s.y2 * unit} strokeWidth={size} strokeOpacity={a} />)}</g>)}
        {letters.stars.map((s, i) => <g key={i} transform={`translate(${s.x * unit} ${s.y * unit})`}><g className="np-node" style={{ animationDelay: `${-i * 0.7}s` }}><circle r={s.big ? 15 : 8} fill="url(#np-halo)" /><path d={s.big ? 'M0-9.500Q.9-.9 9.500 0Q.9 .9 0 9.500Q-.9 .9-9.500 0Q-.9-.9 0-9.500Z' : 'M0-5Q.6-.6 5 0Q.6 .6 0 5Q-.6 .6-5 0Q-.6-.6 0-5Z'} fill={s.heart ? '#ffd3dd' : '#fff'} /></g></g>)}
      </g>}
      {(narrow ? SMALL_TULIPS : TULIPS).map(([x, y], i) => <g key={i} transform={`translate(${x * w} ${y}) scale(${(narrow ? 0.17 : 0.2) + (y - 680) / 1800})`}><g className="np-tulip" style={{ animationDelay: `${x * 3.2}s` }} stroke={ink} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"><path d="M0 0V-121M0-39C-49-44-55-71-54-81C-20-81 0-59 0-39ZM0-22C49-27 53-54 52-64C21-63 0-42 0-22Z" fill={mix('#7d9c78', '#2a2958', night * 0.5)} /><path d="M0-121C-39-121-46-158-42-192C-28-188-16-177-9-165L0-202 9-165C16-177 28-188 42-192C46-158 39-121 0-121Z" fill={mix('#e5a5b6', '#4b3f7a', night * 0.36)} /><path d="M0-121C-17-137-15-152-9-165M0-121C17-137 15-152 9-165" fill="none" strokeWidth="4" opacity=".6" /></g></g>)}
      {cast.filter(item => item.spot[layout][1] < front).map(renderAnimal)}
      <g transform={place(narrow ? [0.115, 806, 0.74] : [0.318, 786, 1.08])}><Tree ink={ink} night={night} /></g>
      <g transform={place(narrow ? [0.42, 812, 0.78] : [0.432, 796, 1.05])}><Couple ink={ink} night={night} /></g>
      <g transform={place(narrow ? [0.81, 786, 0.68] : [0.56, 778, 1])}><Fire ink={ink} night={night} /></g>
      {cast.filter(item => item.spot[layout][1] >= front).map(renderAnimal)}
      <g transform={place(narrow ? [0.68, 868, 0.84] : [0.67, 854, 1.12])} className="np-tap" {...(hasLetter ? { ...tap(openLetter), 'aria-label': 'Levantar a cuia e abrir a cartinha' } : {})}>
        <Cuia ink={ink} night={night} letter={hasLetter} lifted={lifted} />
        {hasLetter && !lifted && <g className="np-glint" transform="translate(-40 -24)"><path d="M0-15Q1.500-1.500 15 0Q1.500 1.500 0 15Q-1.500 1.500-15 0Q-1.500-1.500 0-15Z" fill="#fff6d8" /></g>}
        <rect x="-64" y="-134" width="128" height="148" fill="transparent" />
      </g>
      {night > 0.4 && <g opacity={(night - 0.4) * 1.6}>{Array.from({ length: 16 }, (_, i) => <g key={i} className="np-fly" style={{ animationDelay: `${-i * 1.3}s` }}><circle cx={((i * 0.177 + 0.06) % 1) * w} cy={610 + ((i * 67) % 230)} r="7" fill="#ffe7a1" opacity=".2" /><circle cx={((i * 0.177 + 0.06) % 1) * w} cy={610 + ((i * 67) % 230)} r="1.900" fill="#fff1bd" /></g>)}</g>}
    </svg>
    <canvas ref={frontLayer} className="is-front" aria-hidden="true" />
  </div>

  function renderAnimal({ vale, i, spot, extra }) {
    const [x0, y0, s] = spot[layout], tone = toneOf(vale.tone), open = Boolean(vale.openedAt)
    const x = Math.min(0.95, x0 + extra * 0.06), y = Math.min(890, y0 + extra * 14)
    const away = spot.side < 0 ? -(x * w + 130 * s) : (1 - x) * w + 130 * s, arrived = here.includes(vale.id)
    const speed = (narrow ? 62 : 96) * (0.55 + s * 0.45)
    return <g key={vale.id} transform={`translate(${x * w} ${y})`}>
      <g className={arrived ? '' : 'np-arrive'} style={{ '--away': `${away}px`, animationDuration: `${Math.abs(away) / speed}s`, animationDelay: `${1 + i * (narrow ? 1.5 : 1.9)}s` }} onAnimationEnd={event => { if (event.animationName === 'np-arrive') setHere(list => [...list, vale.id]) }}>
        <g transform={`scale(${s})`}><g className={`np-tap np-animal is-${spot.kind} ${arrived ? '' : 'is-walking'} ${popping === vale.id ? 'is-popping' : ''} ${open ? 'is-open' : ''}`} style={{ '--d': `${-x * 7}s` }} {...tap(() => onGift(vale))} aria-label={open ? `Ver de novo: ${vale.title}` : `${spot.name} trouxe um presente`}>
          <g transform={spot.side > 0 ? 'scale(-1 1)' : undefined}><Animal kind={spot.kind} coat={spot.coat} cloth={tone.box} ribbon={tone.ribbon} ink={ink} night={night} open={open || popping === vale.id} /></g>
        </g></g>
      </g>
    </g>
  }
}
