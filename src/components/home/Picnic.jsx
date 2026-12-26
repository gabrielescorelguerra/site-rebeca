import { Thing } from './SceneArt'

const TUFTS = Array.from({ length: 30 }, (_, i) => [(i * 97.3 + 20) % 260, (i * 61.7 + 14) % 260, (i % 5) - 2, (i % 7) - 3, i % 3])
const Prop = ({ id, name, box, night }) => <svg className={`pc-prop is-${name}`} viewBox={box}><Thing id={id} ink="#4d3640" night={night * 0.35} /></svg>

// Toalha de piquenique na grama, vista de cima, em volta do caderno. A luz segue a hora.
export default function Picnic({ night, children }) {
  const late = night > 0.5
  return <div className="pc">
    <div className="pc-ground" aria-hidden="true"><svg width="100%" height="100%"><defs><pattern id="pc-grass" width="260" height="260" patternUnits="userSpaceOnUse">
      {TUFTS.map(([x, y, a, b, tone]) => <path key={x} d={`M${x} ${y}q${a} -8 ${b} -15M${x + 6} ${y}q${a + 2} -6 ${b + 5} -11`} stroke={tone ? '#7f9d6d' : '#adc697'} strokeWidth="3" fill="none" strokeLinecap="round" />)}
      {[[60, 190, '#fffaf2'], [205, 70, '#f3c4cf']].map(([x, y, fill]) => <g key={x} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map(r => <circle key={r} transform={`rotate(${r})`} cy="-5" r="4" fill={fill} />)}<circle r="3" fill="#ecc67d" /></g>)}
    </pattern></defs><rect width="100%" height="100%" fill="#94b07f" /><rect width="100%" height="100%" fill="url(#pc-grass)" /></svg><i style={{ opacity: night * 0.62 }} /></div>
    <div className="pc-spread">
      <div className="pc-cloth" aria-hidden="true"><i style={{ opacity: night * 0.5 }} /></div>
      <div className="pc-props" aria-hidden="true">
        <svg className="pc-prop is-mate" viewBox="-44 -48 104 96"><circle cx="4" cy="5" r="37" fill="#1b1730" opacity=".16" /><g stroke="#4d3640" strokeWidth="2.200" strokeLinecap="round"><circle r="35" fill="#a87a62" /><circle r="27" fill="#7f9a62" /><path d="M-19-4Q-6-20 14-17" fill="none" stroke="#a5bb85" strokeWidth="4" /><path d="M6-3L50-37" strokeWidth="8" /><path d="M6-3L50-37" stroke="#d9b777" strokeWidth="4.500" /></g></svg>
        {late ? <span className="pc-lamp"><Prop id="lampiao" name="lamp" box="-36 -104 72 112" night={0} /></span> : <Prop id="buque" name="flowers" box="-54 -124 108 132" night={night} />}
        <Prop id="ursinho" name="bear" box="-44 -98 88 106" night={night} /><Prop id="violao" name="guitar" box="-46 -166 92 176" night={night} />
      </div>
      {children}
    </div>
    <div className={`pc-air ${late ? 'is-night' : ''}`} aria-hidden="true">{late ? Array.from({ length: 9 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 4) % 97}%`, top: `${(i * 23 + 12) % 88}%`, animationDelay: `${i * -0.9}s` }} />) : <svg viewBox="-28 -24 56 48"><g className="sc-flap is-side"><path d="M0 0C-16-20-26-6-14 2C-24 10-10 18 0 4C10 18 24 10 14 2C26-6 16-20 0 0Z" fill="#b7a5da" stroke="#4d3640" strokeWidth="1.800" strokeLinejoin="round" /><path d="M0-6V8" stroke="#4d3640" strokeWidth="2.800" strokeLinecap="round" /></g></svg>}</div>
  </div>
}
