import { useEffect, useMemo, useState } from 'react'
import { ANIMALS } from '../../data/pampaAnimals'
import { toneOf } from '../../data/natal'
import { hourFor, mix, skyAt } from '../../utils/pampaSky'
import { constellation } from '../../utils/starLetters'
import Animal from './Animals'
import { tap, useStage } from './useStage'

const scatter = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
const STARS = Array.from({ length: 130 }, (_, i) => ({ x: scatter(i + 1), y: scatter(i + 301) * 500, r: 0.7 + ((i * 7) % 5) * 0.32, d: (i % 9) * 0.5 }))
const TUFTS = Array.from({ length: 74 }, (_, i) => ({ x: ((i * 38.197 + 4) % 100) / 100, y: 610 + ((i * 53) % 285), k: i % 3 }))
const TULIPS = [[0.05, 850], [0.075, 872], [0.2, 800], [0.225, 822], [0.345, 885], [0.72, 800], [0.735, 828], [0.95, 740], [0.965, 768], [0.47, 885]]
const ridge = (w, base, amp, phase) => { let d = `M-20 900V${base}`; for (let x = -20; x <= w + 40; x += 24) d += `L${x} ${(base - amp * (Math.sin(x / 260 + phase) + 0.55 * Math.sin(x / 121 + phase * 2.3) + 1)).toFixed(1)}`; return `${d}V900Z` }

function Couple({ ink, night }) {
  const c = color => mix(color, '#2c2846', night * 0.38), l = { stroke: ink, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return <g>
    <ellipse cx="0" cy="4" rx="104" ry="10" fill="#2b2027" opacity=".16" />
    <path d="M-92-22C-96-10-94 0-88 4H88C96 0 96-14 90-22Z" fill={c('#8d6654')} {...l} /><ellipse cx="89" cy="-9" rx="8" ry="13" fill={c('#c79a7c')} {...l} />
    {/* um pala só para os dois */}
    <path d="M-68-14C-76-60-62-94-36-98C-22-100-10-96 0-88C12-98 26-102 42-98C68-92 78-58 72-14C40-4-38-4-68-14Z" fill={c('#bd7184')} {...l} />
    <path d="M-70-34C-30-24 34-24 73-34M-71-46C-30-36 34-36 74-46" fill="none" stroke={c('#f3d9d5')} strokeWidth="3" /><path d="M-68-14l-3 9M-54-10l-2 9M-38-8l-1 9M-20-7v9M0-7v9M20-7v9M38-8l1 9M54-10l2 9M71-14l3 9" fill="none" {...l} stroke={c('#8f4d61')} /><path d="M0-88C3-64 2-40 0-26" fill="none" {...l} opacity=".5" />
    {/* ela: cabelo preto comprido, apoiada nele */}
    <g transform="rotate(7 -30 -98)"><path d="M-60-122C-62-152-46-166-30-166C-12-166 0-152-1-122C0-100 0-82-6-70C-22-62-42-62-54-70C-60-84-60-102-60-122Z" fill={c('#2c2529')} {...l} /><path d="M-30-162C-34-130-34-100-32-68M-46-150C-50-122-50-96-47-72M-14-150C-12-122-12-96-15-72" fill="none" stroke={c('#5b4c53')} strokeWidth="1.4" /></g>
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
    <g className="np-flame"><path d="M-22-6C-34-28-16-38-14-60C-2-50 0-42 2-34C8-42 8-50 8-56C22-42 32-22 20-6Z" fill="#e58b5f" /><path d="M-12-6C-18-20-8-28-5-40C2-32 4-26 6-22C10-26 10-30 11-33C18-22 18-12 12-6Z" fill="#f8cf83" /></g>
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

export default function PampaScene({ config, skyMode, vales, popping, hasLetter, onLetter, onGift }) {
  const { ref, width: w, narrow } = useStage()
  const [seconds, setSeconds] = useState(0)
  const [drawn, setDrawn] = useState(false)
  const [lifted, setLifted] = useState(false)
  useEffect(() => { const start = Date.now(); const timer = window.setInterval(() => setSeconds((Date.now() - start) / 1000), 600); return () => window.clearInterval(timer) }, [skyMode])
  const sky = skyAt(hourFor(skyMode, seconds))
  const { ink, night, text, soft } = sky
  // o cabeçalho e o título ficam fora do desenho, mas acompanham a cor do céu
  useEffect(() => { const shell = ref.current?.closest('.nt-shell'); shell?.style.setProperty('--sky-text', text); shell?.style.setProperty('--sky-soft', soft) }, [ref, text, soft])
  const hills = useMemo(() => [ridge(w, 548, 26, 0.6), ridge(w, 588, 24, 2.4), ridge(w, 628, 17, 4.1), ridge(w, 742, 15, 1.2)], [w])
  const letters = useMemo(() => constellation(config.initials), [config.initials])
  const unit = narrow ? 25 : 30
  const lx = narrow ? w / 2 - (letters.width * unit) / 2 : w * 0.85 - (letters.width * unit) / 2, ly = narrow ? 320 : 190
  const fade = drawn && sky.stars > 0.3
  const place = ([x, y, s]) => `translate(${x * w} ${y}) scale(${s})`
  const openLetter = () => { if (lifted) return; setLifted(true); window.setTimeout(() => { onLetter(); window.setTimeout(() => setLifted(false), 600) }, 850) }
  const cast = vales.map((vale, i) => ({ vale, spot: ANIMALS[i % ANIMALS.length], extra: Math.floor(i / ANIMALS.length) })).sort((a, b) => a.spot[narrow ? 'narrow' : 'wide'][1] - b.spot[narrow ? 'narrow' : 'wide'][1])

  return <div ref={ref} className="np-scene">
    <svg viewBox={`0 0 ${w} 900`} preserveAspectRatio="xMidYMax slice" role="group" aria-label="Um campo nos pampas gaúchos">
      <defs>
        <linearGradient id="np-sky" x2="0" y2="1"><stop stopColor={sky.top} /><stop offset=".55" stopColor={sky.mid} /><stop offset="1" stopColor={sky.low} /></linearGradient>
        <radialGradient id="np-fire"><stop stopColor="#ffc27a" stopOpacity=".62" /><stop offset=".45" stopColor="#f0a070" stopOpacity=".2" /><stop offset="1" stopColor="#f0a070" stopOpacity="0" /></radialGradient>
        <radialGradient id="np-sun"><stop stopColor="#fff6df" /><stop offset=".3" stopColor="#ffe9c4" stopOpacity=".6" /><stop offset="1" stopColor="#ffe9c4" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={w} height="620" fill="url(#np-sky)" />
      {sky.stars > 0.02 && <g opacity={sky.stars}>
        {STARS.map((s, i) => <circle key={i} className="np-star" style={{ animationDelay: `${-s.d}s` }} cx={s.x * w} cy={s.y} r={s.r} fill="#fff6ea" />)}
        {/* Cruzeiro do Sul */}
        <g transform={`translate(${w * (narrow ? 0.14 : 0.17)} ${narrow ? 300 : 190}) rotate(14)`} fill="#fff6ea">{[[0, -44, 3], [2, 46, 3.6], [-32, 4, 3.2], [28, -8, 2.7], [14, 16, 1.7]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
      </g>}
      {sky.sun > 0 && sky.sun < 1.06 && <g transform={`translate(${w * (0.12 + sky.sun * 0.72)} ${560 - Math.sin(Math.min(1, sky.sun) * Math.PI) * 430 + (sky.sun > 1 ? 40 : 0)})`}><circle r="150" fill="url(#np-sun)" /><circle r="34" fill="#fff3d6" /></g>}
      <rect width={w} height="520" fill="transparent" {...(sky.stars > 0.3 && letters.lines.length ? { ...tap(() => setDrawn(value => !value)), 'aria-label': 'Tocar nas estrelas' } : {})} />
      {letters.lines.length > 0 && <g className={`np-letters ${fade ? 'is-on' : ''}`} transform={`translate(${lx} ${ly})`} opacity={sky.stars} pointerEvents="none">
        {letters.lines.map((points, i) => <polyline key={i} pathLength="1" style={{ transitionDelay: `${i * 0.55}s` }} points={points.map(([x, y]) => `${x * unit},${y * unit}`).join(' ')} fill="none" stroke="#f7d9df" strokeWidth="1.3" />)}
        {letters.stars.map(([x, y], i) => <circle key={i} className="np-star" style={{ animationDelay: `${-i * 0.4}s` }} cx={x * unit} cy={y * unit} r="2.7" fill="#fff6ea" />)}
      </g>}
      <path d={hills[0]} fill={sky.far} /><path d={hills[1]} fill={sky.middle} /><path d={hills[2]} fill={sky.near} />
      {/* uma árvore sozinha no alto da coxilha */}
      <g transform={`translate(${w * (narrow ? 0.9 : 0.56)} ${narrow ? 532 : 566}) scale(${narrow ? 0.7 : 1})`} fill={mix(sky.middle, '#4c5a4a', 0.55)} stroke={ink} strokeWidth="1.2" strokeOpacity=".6"><path d="M-3 10L-2-22H3L4 10Z" /><path d="M-40-26C-46-40-30-50-22-46C-16-60 12-62 18-48C34-52 46-38 38-27C24-18-26-18-40-26Z" /></g>
      <path d={hills[3]} fill={sky.ground} />
      <g fill="none" stroke={mix(sky.ground, night > 0.5 ? '#aab6a4' : '#5f6d49', 0.45)} strokeWidth="1.5" strokeLinecap="round">{TUFTS.map((t, i) => <path key={i} className="np-grass" style={{ animationDelay: `${-t.x * 4}s` }} d={`M${t.x * w} ${t.y}${['q-3-9-8-13m8 13q0-11 1-17m-1 17q4-8 9-11', 'q-2-7-5-10m5 10q2-8 6-12', 'q-4-12-2-20m2 20q5-9 11-13m-11 13q-6-6-12-8'][t.k]}`} />)}</g>
      {TULIPS.map(([x, y], i) => <g key={i} transform={`translate(${x * w} ${y}) scale(${0.2 + (y - 680) / 1700})`} stroke={ink} strokeWidth="4" className="np-tulip"><path d="M0 0V-121M0-39C-49-44-55-71-54-81C-20-81 0-59 0-39Z" fill="none" stroke={mix(sky.ground, '#4f6b4f', 0.7)} strokeWidth="6" /><path d="M0-121C-39-121-46-158-42-192C-28-188-16-177-9-165L0-202 9-165C16-177 28-188 42-192C46-158 39-121 0-121Z" fill={mix('#e0a0b1', '#4b3f66', night * 0.35)} /></g>)}
      {cast.filter(item => item.spot[narrow ? 'narrow' : 'wide'][1] < 760).map(renderAnimal)}
      <g transform={place(narrow ? [0.36, 800, 0.8] : [0.415, 792, 1.05])}><Couple ink={ink} night={night} /></g>
      <g transform={place(narrow ? [0.7, 780, 0.78] : [0.545, 775, 1])}><Fire ink={ink} night={night} /></g>
      {cast.filter(item => item.spot[narrow ? 'narrow' : 'wide'][1] >= 760).map(renderAnimal)}
      <g transform={place(narrow ? [0.7, 872, 0.88] : [0.665, 852, 1.12])} className="np-tap" {...(hasLetter ? { ...tap(openLetter), 'aria-label': 'Levantar a cuia e abrir a cartinha' } : {})}>
        <Cuia ink={ink} night={night} letter={hasLetter} lifted={lifted} /><rect x="-64" y="-134" width="128" height="148" fill="transparent" />
      </g>
      {night > 0.4 && <g opacity={(night - 0.4) * 1.6}>{Array.from({ length: 14 }, (_, i) => <circle key={i} className="np-fly" style={{ animationDelay: `${-i * 1.3}s` }} cx={((i * 0.177 + 0.06) % 1) * w} cy={620 + ((i * 67) % 230)} r="2.4" fill="#ffe7a1" />)}</g>}
    </svg>
  </div>

  function renderAnimal({ vale, spot, extra }) {
    const [x, y, s] = spot[narrow ? 'narrow' : 'wide'], tone = toneOf(vale.tone), open = Boolean(vale.openedAt)
    const dx = extra * (narrow ? 0.07 : 0.05), flip = extra % 2 ? !spot.flip : spot.flip
    return <g key={vale.id} transform={place([Math.min(0.95, x + dx), Math.min(885, y + extra * 14), s])}><g className={`np-tap np-animal ${popping === vale.id ? 'is-popping' : ''} ${open ? 'is-open' : ''}`} style={{ '--d': `${-x * 7}s` }} {...tap(() => onGift(vale))} aria-label={open ? `Ver de novo: ${vale.title}` : `${spot.name} trouxe um presente`}>
      <Animal kind={spot.kind} cloth={tone.box} ribbon={tone.ribbon} ink={ink} night={night} open={open || popping === vale.id} flip={flip} />
    </g></g>
  }
}
