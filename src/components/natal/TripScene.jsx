import { useEffect, useState } from 'react'
import { toneOf } from '../../data/natal'
import { Envelope, Gift, Her, HimHead } from './People'
import { tap, useStage } from './useStage'

const INK = '#6d4a55'
const line = { stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
// Contorno simplificado do Brasil (longitude, latitude).
const BRAZIL = [[-51.6, 4.3], [-50, 1.7], [-48.5, -0.7], [-44.3, -2.6], [-41.5, -2.9], [-38.5, -3.7], [-35.2, -5.3], [-34.8, -7.1], [-35.1, -9], [-37, -11], [-38.5, -13], [-39, -17.5], [-40.3, -20.3], [-42, -23], [-44.5, -23.1], [-46.4, -24], [-48.6, -25.9], [-48.6, -28.2], [-50.2, -30], [-52.1, -32.2], [-53.4, -33.7], [-54.5, -31.5], [-57.6, -30.2], [-55.8, -28], [-53.8, -27.1], [-54.6, -25.5], [-54.3, -24], [-55.5, -22.2], [-57.9, -22.1], [-57.8, -20], [-58.2, -17.5], [-60.2, -16.2], [-60.5, -13.8], [-64, -12.5], [-65.3, -10.5], [-66.6, -9.9], [-69.5, -10.9], [-70.6, -9.6], [-73.2, -9.4], [-73.8, -7.3], [-72.8, -5.1], [-70, -4.3], [-69.5, -1], [-69.8, 1.1], [-67.9, 1.8], [-66.3, 0.8], [-64, 1.5], [-64.2, 4], [-61, 4.6], [-60, 5.1], [-59.8, 2.3], [-57.5, 1.7], [-54.5, 2.3], [-52.7, 2.2]]
const at = ([lon, lat]) => [(lon + 54.3) * 15.2, (-lat - 14.3) * 15.2]
const FROM = at([-49.27, -25.43]), TO = at([-34.87, -7.12]), BEND = [250, 40]
const along = t => [0, 1].map(k => (1 - t) ** 2 * FROM[k] + 2 * (1 - t) * t * BEND[k] + t ** 2 * TO[k])
const STEPS = [['escrever', 8200], ['partir', 2300], ['viagem', 7600], ['chegada', 4200], ['entregue', 0]]
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const Araucaria = ({ x, y, s, c = '#5f7a6b' }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-5 0L-3-126H3L5 0Z" fill="#8d6654" {...line} /><path d="M0-112C-26-104-54-116-66-136C-50-130-40-132-34-138C-24-132-10-134 0-140C10-134 24-132 34-138C40-132 50-130 66-136C54-116 26-104 0-112ZM0-90C-14-84-32-90-40-102C-28-98-14-100 0-106C14-100 28-98 40-102C32-90 14-84 0-90Z" fill={c} {...line} /></g>
const Coqueiro = ({ x, y, s, flip }) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M-9 0C-4-70 8-140 34-200L43-196C24-134 14-70 10 0Z" fill="#b48768" {...line} /><path d="M-3-40L12-36M2-80L17-76M10-120L25-115M21-158L34-152" fill="none" {...line} /><g className="nv-palm">{[[-88, -28], [-70, -76], [-8, -104], [66, -84], [92, -26], [62, 30], [-44, 34]].map(([dx, dy]) => <path key={dx} d={`M38-200Q${38 + dx * 0.55 - dy * 0.22} ${-200 + dy - 26} ${38 + dx} ${-200 + dy + 30}Q${38 + dx * 0.45} ${-200 + dy * 0.5 + 8} 38-200Z`} fill="#6f9478" {...line} />)}<circle cx="32" cy="-192" r="9" fill="#8d6654" {...line} /><circle cx="47" cy="-190" r="9" fill="#8d6654" {...line} /></g></g>
const Cloud = ({ x, y, s, d = 0 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path className="nv-cloud" style={{ animationDelay: `${d}s` }} d="M-60 14C-78 8-72-16-52-14C-48-38-14-42-4-24C12-36 38-26 38-8C58-12 68 8 52 14Z" fill="#fff" opacity=".8" /></g>

function Writing({ w, leaving }) {
  const cx = w / 2
  return <g>
    <rect width={w} height="900" fill="#f3d9d8" /><path d={Array.from({ length: Math.ceil(w / 90) }, (_, i) => `M${i * 90 + 30} 0V690`).join('')} stroke="#edcbcd" strokeWidth="22" />
    <g transform={`translate(${cx} 372) scale(${w < 700 ? 0.86 : 1.02})`}>
      <rect x="-172" y="-140" width="344" height="280" rx="8" fill="#fff8f0" {...line} /><clipPath id="nv-window"><rect x="-156" y="-124" width="312" height="248" rx="3" /></clipPath>
      <g clipPath="url(#nv-window)"><rect x="-156" y="-124" width="312" height="248" fill="#8f97b8" /><circle cx="104" cy="-78" r="24" fill="#fff3d6" /><Cloud x={-70} y={-70} s={0.7} /><path d="M-160 76Q-80 40 0 74T160 62V130H-160Z" fill="#64708c" /><Araucaria x={-112} y={118} s={1.12} c="#56707a" /><Araucaria x={118} y={122} s={0.9} c="#56707a" /><Araucaria x={-44} y={96} s={0.55} c="#6a8290" />{Array.from({ length: 18 }, (_, i) => <path key={i} className="nv-rain" style={{ animationDelay: `${-i * 0.23}s` }} d={`M${-150 + ((i * 47) % 300)} -130l-3 13`} stroke="#dfe3f0" strokeWidth="1.6" strokeLinecap="round" />)}</g>
      <path d="M0-124V124M-156 0H156" stroke="#fff8f0" strokeWidth="9" /><path d="M0-124V124M-156 0H156" stroke={INK} strokeWidth="1" opacity=".4" /><rect x="-190" y="136" width="380" height="18" rx="5" fill="#fff8f0" {...line} />
      <path d="M-196-152C-190-60-204 40-236 128H-190C-170 40-176-60-172-152ZM196-152C190-60 204 40 236 128H190C170 40 176-60 172-152Z" fill="#c98a99" {...line} /><path d="M-240-152H240" {...line} strokeWidth="7" />
    </g>
    <g transform={`translate(${cx} 562) scale(1.12)`}><g className="nv-breathe"><path d="M-22-10H22V20H-22Z" fill="#f3cfba" {...line} /><path d="M-92 150C-92 60-66 14-24 8Q0 22 24 8C66 14 92 60 92 150Z" fill="#7f9a8b" {...line} /><path d="M-26 8Q0 34 26 8" fill="none" stroke="#fff8f0" strokeWidth="7" strokeLinecap="round" /><path d="M-26 8Q0 34 26 8" fill="none" {...line} strokeWidth="1.4" /><HimHead look="down" /></g></g>
    <path d={`M0 690H${w}V900H0Z`} fill="#c79a7c" /><path d={`M0 690H${w}`} {...line} /><path d={`M0 724Q${w / 3} 716 ${w} 728M0 850Q${w / 2} 838 ${w} 852`} stroke="#b48566" strokeWidth="2" fill="none" />
    <g transform={`translate(${cx - (w < 700 ? 152 : 270)} 706) scale(${w < 700 ? 0.78 : 1})`}><path d="M-34-66H26C38-66 38-34 24-32L20 0H-28Z" fill="#fff8f0" {...line} /><path d="M-24-30C-14-42-2-42 4-30C10-42 22-40 22-30" fill="none" stroke="#c4596f" strokeWidth="3" /><path className="nv-steam" d="M-14-76C-22-90-6-96-14-110M8-76C0-90 16-96 8-110" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>
    <g transform={`translate(${cx} 780)`} className={`nv-sheet ${leaving ? 'is-leaving' : ''}`}>
      <path d="M-112-62L96-68 126 74-138 80Z" fill="#fffaf4" {...line} />
      {['M-86-34C-70-46-62-26-48-36S-20-26-8-38 14-30 24-37', 'M-92-6C-78-18-66 4-50-8S-18 4-2-8 36 0 52-8 74-2 82-7', 'M-98 22C-82 10-70 32-52 20S-14 30 4 20 44 28 60 19 82 25 94 20', 'M-103 50C-88 40-76 60-58 48S-26 58-12 48'].map((d, i) => <path key={i} className="nv-ink" pathLength="1" style={{ animationDelay: `${0.7 + i * 1.55}s` }} d={d} fill="none" stroke="#7c5a68" strokeWidth="3" strokeLinecap="round" />)}
      <path className="nv-ink" pathLength="1" style={{ animationDelay: '6.7s' }} transform="translate(30 52)" d="M0 14C-20 0-17-13-8-13-4-13-1-10 0-6 1-10 4-13 8-13 17-13 20 0 0 14" fill="none" stroke="#c4596f" strokeWidth="3.4" strokeLinecap="round" />
      {!leaving && <g className="nv-hand"><path d="M0 0L26-44" stroke={INK} strokeWidth="9" strokeLinecap="round" /><path d="M0 0L26-44" stroke="#e3b566" strokeWidth="5" strokeLinecap="round" /><path d="M22-14C10-34 26-44 38-36C62-60 86-96 90-126L128-118C124-70 92-26 56-8C42 0 28-4 22-14Z" fill="#7f9a8b" {...line} /><path d="M12-14C6-28 22-42 38-36C50-30 50-12 36-6C26-4 16-6 12-14Z" fill="#f8dccb" {...line} /></g>}
    </g>
    {leaving && <g transform={`translate(${cx} 760)`}><g className="nv-launch"><Envelope wings /></g></g>}
  </g>
}

function Map({ w, t, narrow }) {
  const s = narrow ? Math.min(1, w / 690) : 1.12, [x, y] = along(t), trail = Array.from({ length: 41 }, (_, i) => along((i / 40) * t))
  return <g>
    <rect width={w} height="900" fill="#cfe0e3" /><path d={Array.from({ length: 26 }, (_, i) => `M${((i * 173) % (w + 60)) - 30} ${120 + ((i * 97) % 740)}q9-8 18 0t18 0`).join('')} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
    <g transform={`translate(${w / 2 - (narrow ? 14 : 0)} ${narrow ? 500 : 505}) scale(${s})`}>
      <path d={`M${BRAZIL.map(p => at(p).map(v => v.toFixed(1)).join(' ')).join('L')}Z`} fill="#fff" stroke="#fff" strokeWidth="18" strokeLinejoin="round" opacity=".65" />
      <path d={`M${BRAZIL.map(p => at(p).map(v => v.toFixed(1)).join(' ')).join('L')}Z`} fill="#f2d7c9" {...line} />
      <path d="M-150-100Q-90-150-30-105M-190-40Q-120-90-60-50" fill="none" stroke="#a9bf9f" strokeWidth="20" strokeLinecap="round" opacity=".55" /><path d="M-40 60q12-14 24 0M-6 40q12-14 24 0M10 78q12-14 24 0" fill="none" {...line} opacity=".35" />
      <Araucaria x={FROM[0] - 36} y={FROM[1] + 8} s={0.55} /><Coqueiro x={TO[0] - 38} y={TO[1] + 34} s={0.3} />
      <path d={`M${trail.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}`} fill="none" stroke="#c4596f" strokeWidth="3.4" strokeDasharray="2 11" strokeLinecap="round" />
      {[[FROM, 'Curitiba', -14, 34, 'middle'], [TO, 'João Pessoa', narrow ? 26 : 6, 62, narrow ? 'end' : 'middle']].map(([[px, py], name, dx, dy, anchor]) => <g key={name}><circle cx={px} cy={py} r="7" fill="#c4596f" stroke="#fff8f0" strokeWidth="3" /><text x={px + dx} y={py + dy} textAnchor={anchor} className="nv-city">{name}</text></g>)}
      <g transform={`translate(${x} ${y + Math.sin(t * 26) * 5 - 18}) rotate(${-10 + Math.sin(t * 13) * 7})`}><Envelope wings scale={0.66 / s} /></g>
    </g>
    <Cloud x={w * 0.13} y={210} s={1.3} /><Cloud x={w * 0.86} y={760} s={1.5} d={-4} /><Cloud x={w * 0.2} y={790} s={0.9} d={-7} />
  </g>
}

function Beach({ w, narrow, delivered, showGifts, hasLetter, vales, popping, onLetter, onGift }) {
  const cx = w / 2, her = narrow ? [cx, 560, 1] : [cx, 560, 1.18]
  const perRow = narrow ? 3 : 6, gap = narrow ? w / 3.35 : 150
  return <g>
    <defs><linearGradient id="nv-sky" x2="0" y2="1"><stop stopColor="#c9dfe6" /><stop offset="1" stopColor="#fdebd9" /></linearGradient></defs>
    <rect width={w} height="900" fill="url(#nv-sky)" /><circle cx={w * (narrow ? 0.8 : 0.7)} cy="270" r="48" fill="#ffe9b8" /><Cloud x={w * 0.2} y={250} s={1.1} /><Cloud x={w * 0.88} y={190} s={0.8} d={-5} />
    <path d={`M0 470H${w}V640H0Z`} fill="#8fc0c0" /><path d={`M0 470H${w}`} {...line} opacity=".45" /><g className="nv-waves" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75">{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${((i * 157) % (w + 40)) - 20} ${492 + ((i * 29) % 72)}q10-8 20 0t20 0`} />)}</g>
    {/* falésia e Farol do Cabo Branco */}
    <path d={`M${w} 470V376C${w - 60} 366 ${w - 120} 384 ${w - (narrow ? 96 : 210)} 420C${w - (narrow ? 112 : 240)} 440 ${w - (narrow ? 122 : 262)} 460 ${w - (narrow ? 128 : 280)} 474Z`} fill="#d8a184" {...line} /><path d={`M${w} 376C${w - 60} 366 ${w - 120} 384 ${w - (narrow ? 96 : 210)} 420Q${w - 80} 398 ${w} 398Z`} fill="#8fae88" {...line} />
    <g transform={`translate(${w - (narrow ? 42 : 105)} 384) scale(${narrow ? 0.8 : 1})`}><path d="M-34 0L-9-34 0-28 9-34 34 0Z" fill="#fff8f0" {...line} /><path d="M-10 0L-6-118H6L10 0Z" fill="#fff8f0" {...line} /><path d="M-8.6-40H8.6L8-58H-8Z" fill="#4d3640" /><path d="M-9-118H9L6-134H-6Z" fill="#c4596f" {...line} /></g>
    <path d={`M0 626Q${w * 0.25} 596 ${w * 0.5} 616T${w} 604V900H0Z`} fill="#fff" opacity=".8" /><path d={`M0 642Q${w * 0.25} 612 ${w * 0.5} 632T${w} 620V900H0Z`} fill="#f6dfc2" /><path d={Array.from({ length: 34 }, (_, i) => `M${((i * 131) % w)} ${670 + ((i * 61) % 210)}h4`).join('')} stroke="#dcb990" strokeWidth="3.4" strokeLinecap="round" />
    <Coqueiro x={narrow ? 44 : w * 0.16} y={760} s={narrow ? 1.35 : 1.75} /><Coqueiro x={narrow ? 6 : w * 0.09} y={820} s={narrow ? 1 : 1.35} />{!narrow && <Coqueiro x={w * 0.85} y={800} s={1.5} flip />}
    <g transform={`translate(${her[0]} ${her[1]}) scale(${her[2]})`}><ellipse cy="146" rx="52" ry="8" fill={INK} opacity=".16" /><g className={delivered ? 'nv-hop' : 'nv-breathe'}><Her happy={delivered} holding={delivered} /></g></g>
    {delivered && [-1, 0, 1].map(i => <path key={i} className="nv-heart" style={{ animationDelay: `${i * 0.45 + 0.5}s` }} transform={`translate(${her[0] + i * 74} ${her[1] - 150 + Math.abs(i) * 26})`} d="M0 14C-20 0-17-13-8-13-4-13-1-10 0-6 1-10 4-13 8-13 17-13 20 0 0 14" fill="#c4596f" />)}
    {hasLetter && <g transform={`translate(${her[0]} ${her[1] + 50 * her[2]})`}><g className={delivered ? 'np-tap nv-held' : 'nv-land'} {...(delivered ? { ...tap(onLetter), 'aria-label': 'Abrir a cartinha' } : {})}><Envelope wings={!delivered} scale={delivered ? 1.15 : 0.9} /></g></g>}
    {showGifts && vales.map((vale, i) => { const row = Math.floor(i / perRow), inRow = Math.min(perRow, vales.length - row * perRow), rows = Math.ceil(vales.length / perRow), x = cx + ((i % perRow) - (inRow - 1) / 2) * gap, y = 860 - (rows - 1 - row) * (narrow ? 92 : 84); return <g key={vale.id} transform={`translate(${x} ${y}) scale(${narrow ? 0.86 : 1.05})`}><g className={`np-tap nv-drop ${popping === vale.id ? 'is-popping' : ''}`} style={{ animationDelay: `${i * 0.12}s` }} {...tap(() => onGift(vale))} aria-label={vale.openedAt ? `Ver de novo: ${vale.title}` : 'Abrir este presente'}><Gift tone={toneOf(vale.tone)} open={Boolean(vale.openedAt) || popping === vale.id} /></g></g> })}
  </g>
}

export default function TripScene({ vales, popping, hasLetter, letterRead, onLetter, onGift }) {
  const { ref, width: w, narrow } = useStage()
  const [step, setStep] = useState(() => (reduced() || !hasLetter ? 4 : 0))
  const [t, setT] = useState(0)
  const [name, ms] = STEPS[step]
  useEffect(() => { if (!ms) return undefined; const timer = window.setTimeout(() => setStep(value => value + 1), ms); return () => window.clearTimeout(timer) }, [step, ms])
  useEffect(() => {
    if (name !== 'viagem') return undefined
    const start = performance.now(); let frame = 0
    const tick = now => { const p = Math.min(1, Math.max(0, (now - start - 700) / 5900)); setT(p * p * (3 - 2 * p)); if (p < 1) frame = requestAnimationFrame(tick) }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [name])
  const opened = letterRead || !hasLetter || vales.some(vale => vale.openedAt)
  const caption = { escrever: 'em Curitiba, alguém escreve pra você…', partir: 'e a cartinha sai voando', viagem: 'atravessa o Brasil inteiro…', chegada: 'até chegar em João Pessoa', entregue: hasLetter && !letterRead ? 'chegou! toque na cartinha para abrir' : 'e ainda vieram uns presentes junto' }[name]
  return <div ref={ref} className="np-scene nv-scene">
    <svg viewBox={`0 0 ${w} 900`} preserveAspectRatio="xMidYMax slice" role="group" aria-label={caption}>
      <g key={step < 2 ? 'a' : step === 2 ? 'b' : 'c'} className="nv-page">
        {step < 2 ? <Writing w={w} leaving={name === 'partir'} /> : name === 'viagem' ? <Map w={w} t={t} narrow={narrow} />
          : <Beach w={w} narrow={narrow} delivered={name === 'entregue'} showGifts={name === 'entregue' && opened} hasLetter={hasLetter} vales={vales} popping={popping} onLetter={onLetter} onGift={onGift} />}
      </g>
    </svg>
    <p className="nv-caption" key={caption} role="status">{caption}</p>
    {step < 4 ? <button type="button" className="nv-skip" onClick={() => setStep(4)}>pular animação</button> : hasLetter && <button type="button" className="nv-skip is-again" onClick={() => { setT(0); setStep(0) }}>ver de novo</button>}
  </div>
}
