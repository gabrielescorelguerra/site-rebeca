import { useMemo } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { scaleAt, itemOf } from '../../data/sceneItems'
import { mix } from '../../utils/pampaSky'
import PampaScene from '../natal/PampaScene'
import { Thing } from './SceneArt'

const NONE = [], WOOD = ['#f7e3c8', '#e9b4c0', '#f0cf8e', '#b9d3dc', '#f3d9d3', '#bcd0a8'], TILT = [-1.8, 1.3, 1.7, -1.4, -0.9, 1.9]
// o coqueiro de lá e a araucária de cá
const AROUND = [['coqueiro', [0.07, 655], [0.12, 640]], ['araucaria', [0.94, 660], [0.9, 650]], ['capivara', [0.21, 850], [0.2, 880]]]

export function SignScene({ hour }) {
  const decor = useMemo(() => AROUND.map(([key, wide, narrow]) => { const at = (spot, layout) => [...spot, scaleAt(itemOf(key), spot[1], layout)]; return { key, wide: at(wide, 'wide'), narrow: at(narrow, 'narrow'), draw: ({ ink, night, scale }) => <g transform={`scale(${scale})`}><Thing id={key} ink={ink} night={night} /></g> } }), [])
  const config = useMemo(() => ({ initials: '' }), [])
  return <div className="sp-scene" aria-hidden="true"><PampaScene config={config} skyMode={hour} vales={NONE} home couple="wide" decor={decor} /></div>
}
const Board = ({ fill }) => <svg className="sp-board" viewBox="0 0 420 70" preserveAspectRatio="none" aria-hidden="true"><path d="M3 3H388L417 35L388 67H3L14 35Z" fill={fill} /><path d="M40 20H170M210 52H350M90 58H150" className="sp-grain" /></svg>

// Placa de estrada: cada seta é um link. A estaca cresce com a quantidade.
export default function SignPost({ links, night, empty }) {
  return <div className="sp-post" style={{ '--dim': 1 - night * 0.2, '--grass': mix('#7d9b63', '#33474a', night) }}>
    <svg className="sp-bird" viewBox="-50 -100 104 106" aria-hidden="true"><Thing id="queroquero" ink="#4d3640" night={night * 0.5} /></svg>
    {links.length ? <ul>{links.map((item, i) => <li key={item.id} className={i % 2 ? 'is-left' : ''} style={{ '--i': Math.min(i, 9), '--r': `${TILT[i % 6]}deg` }}>
      <a href={item.url} target="_blank" rel="noopener noreferrer"><Board fill={WOOD[i % 6]} /><span className="sp-text"><b>{item.title}</b>{item.description && <small>{item.description}</small>}</span><ArrowUpRight className="sp-go" size={18} aria-hidden="true" /><span className="sr-only"> (abre em uma nova aba)</span></a>
    </li>)}</ul> : <ul><li style={{ '--i': 0, '--r': '-1.8deg' }}><p><Board fill={WOOD[0]} /><span className="sp-text"><b>{empty}</b></span></p></li></ul>}
    <svg className="sp-foot" viewBox="0 0 160 40" aria-hidden="true">{[10, 24, 40, 52, 66, 80, 95, 108, 122, 140].map((x, i) => <path key={x} d={`M${x} 40q${(i % 3) - 1} -14 ${(i % 5) * 3 - 6} ${-20 - (i % 4) * 5}`} />)}</svg>
  </div>
}
