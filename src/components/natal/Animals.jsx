import { mix } from '../../utils/pampaSky'

// Bichos no traço da página inicial. Origem (0,0) no chão, virados para a direita.
// As pernas são articuladas (quadril e joelho) para eles chegarem andando.
const COATS = {
  baio: { coat: '#c08a6c', dark: '#a06f58', mane: '#553a3b', light: '#dcae90', hoof: '#4c3538' }, tordilho: { coat: '#e7ddd8', dark: '#c6b7b6', mane: '#a08f97', light: '#faf4ef', hoof: '#6d5a60' },
  branca: { coat: '#fdf6ec', dark: '#e6d6c9', face: '#6d5358', leg: '#5c464b' }, preta: { coat: '#8b7479', dark: '#715b61', face: '#f4e6da', leg: '#e7d5c9' },
  laranja: { coat: '#eab07c', dark: '#cd885a', light: '#fff3e4' }, cinza: { coat: '#a9a2ae', dark: '#857d8c', light: '#f6f1f0' },
}
const Limb = ({ upper, lower, w1, w2, color, foot, phase, rest = [0, 0] }) => <g className="np-hip" style={{ '--p': phase, '--rest': `${rest[0]}deg` }}>
  <path d={`M0 0V${upper}`} stroke={color} strokeWidth={w1} strokeLinecap="round" /><g transform={`translate(0 ${upper})`}><g className="np-knee" style={{ '--p': phase, '--rest': `${rest[1]}deg` }}><path d={`M0 0V${lower}`} stroke={color} strokeWidth={w2} strokeLinecap="round" />{foot && <path d={`M-1 ${lower}H${w2 * 0.28}`} stroke={foot} strokeWidth={w2 + 1.5} strokeLinecap="round" />}</g></g>
</g>
const Leg = ({ x, y, ink, color, foot, ...limb }) => <g transform={`translate(${x} ${y})`}><Limb {...limb} w1={limb.w1 + 3.4} w2={limb.w2 + 3.4} color={ink} foot={ink} /><Limb {...limb} color={color} foot={foot} /></g>

function Parcel({ x, y, s, cloth, ribbon, line, gone }) {
  return <g className={`np-parcel ${gone ? 'is-gone' : ''}`} style={{ transformOrigin: `${x}px ${y}px` }}><g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
    <path d="M-16 0V-20Q-16-23-13-23H13Q16-23 16-20V0Z" fill={cloth} /><path d="M8 0V-23H13Q16-23 16-20V0Z" fill="#2b2040" opacity=".13" stroke="none" /><path d="M-3.5 0V-23H3.5V0ZM-16-14H16V-10H-16Z" fill={ribbon} stroke="none" />
    <path d="M0-23C-4-35-17-34-14-26C-12-21-5-22 0-23C5-22 12-21 14-26C17-34 4-35 0-23Z" fill={ribbon} /><path d="M0-23L-7-15M0-23L6-14" fill="none" />
  </g></g>
}

const ART = {
  cavalo: { w: 180, h: 178, parcel: [-14, -106, 1.05], draw: (c, l, k, tone, ink) => <>
    <Leg x={17} y={-66} upper={31} lower={31} w1={12} w2={8.5} color={c(k.dark)} foot={c(k.hoof)} ink={ink} phase={0.75} /><Leg x={-40} y={-68} upper={32} lower={32} w1={13} w2={8.5} color={c(k.dark)} foot={c(k.hoof)} ink={ink} phase={0.5} rest={[8, -12]} />
    <path className="np-tail" d="M-63-97C-84-96-90-64-80-28C-76-40-70-46-68-58C-62-68-62-82-61-88Z" fill={c(k.mane)} {...l} />
    <Leg x={29} y={-68} upper={33} lower={32} w1={13.5} w2={9} color={c(k.coat)} foot={c(k.hoof)} ink={ink} phase={0.25} /><Leg x={-52} y={-72} upper={35} lower={33} w1={16} w2={9} color={c(k.coat)} foot={c(k.hoof)} ink={ink} phase={0} rest={[8, -12]} />
    <path d="M-62-99C-50-112-20-105 0-105C14-105 22-109 28-119C35-137 44-150 55-158L57-171 65-160C77-152 85-141 92-130C96-122 90-115 82-117C74-119 68-124 62-126C59-112 53-98 45-86C44-72 40-60 31-55C14-48-8-47-26-51C-40-50-55-53-63-64C-70-74-70-90-62-99Z" fill={c(k.coat)} {...l} />
    <path d="M44-84C43-72 39-61 31-56C14-49-8-48-26-52C-38-51-52-53-61-63C-40-58-10-54 8-60C26-64 38-72 44-84Z" fill={c(k.dark)} opacity=".55" /><path d="M20-68C22-60 25-56 30-55M-62-66C-56-58-48-54-38-52M-34-56C-32-66-36-76-42-82" fill="none" {...l} opacity=".4" />
    <path d="M92-130C96-122 90-115 82-117C78-118 75-120 73-121C78-122 82-128 84-135Z" fill={c(k.light)} /><path d="M92-130C96-122 90-115 82-117C74-119 68-124 62-126" fill="none" {...l} />
    <path d="M59-160C42-155 30-138 24-108C28-104 33-106 36-110C36-120 41-127 46-131C46-138 51-144 57-147ZM58-161C67-158 70-149 71-141C64-144 59-151 58-161Z" fill={c(k.mane)} {...l} />
    <ellipse cx="72" cy="-141" rx="2" ry="2.6" fill={c('#33242b')} /><circle cx="72.8" cy="-142" r=".7" fill="#fff" /><path d="M88-125L89.5-124M80-120C82-120 84-121 85-122" fill="none" {...l} /><ellipse cx="73" cy="-130" rx="5" ry="3" fill={c('#d98a86')} opacity=".35" />
    <path d="M-36-107C-20-108 0-107 11-106L14-78C-2-73-24-73-39-78Z" fill={tone} {...l} /><path d="M-38-84C-22-79-2-79 13-84" fill="none" stroke="#fff6ea" strokeWidth="2.4" opacity=".75" /><path d="M-38-78l-1 6M-30-76l-1 6M-20-75v6M-10-74v6M0-75l1 6M9-77l1 6" fill="none" {...l} />
  </> },
  ovelha: { w: 126, h: 100, parcel: [-8, -76, 0.92], draw: (c, l, k, tone, ink) => <>
    <Leg x={12} y={-26} upper={11} lower={12} w1={7} w2={6} color={c(k.leg)} ink={ink} phase={0.75} /><Leg x={-20} y={-26} upper={11} lower={12} w1={7} w2={6} color={c(k.leg)} ink={ink} phase={0.5} />
    <circle className="np-tail" cx="-45" cy="-50" r="8" fill={c(k.coat)} {...l} />
    <Leg x={26} y={-26} upper={12} lower={12} w1={7.5} w2={6.5} color={c(k.leg)} ink={ink} phase={0.25} /><Leg x={-34} y={-26} upper={12} lower={12} w1={7.5} w2={6.5} color={c(k.leg)} ink={ink} phase={0} />
    <path d="M34-30C46-34 44-50 34-54C36-68 20-76 10-70C4-82-14-82-20-72C-32-80-46-70-44-58C-56-54-56-38-46-34C-46-22-32-16-24-22C-16-14-2-14 4-21C14-14 30-18 34-30Z" fill={c(k.coat)} {...l} />
    <path d="M34-30C30-18 14-14 4-21C-2-14-16-14-24-22C-32-16-46-22-46-34C-50-36-52-40-52-44C-40-32-22-28-6-32C10-28 26-32 38-44C39-38 38-32 34-30Z" fill={c(k.dark)} opacity=".6" />
    <path d="M12-52C8-58 0-56 0-50M-14-60C-20-64-26-60-25-54M-12-38C-18-42-25-39-24-33M20-38C16-42 10-40 10-35M-32-50C-37-52-41-48-40-44" fill="none" {...l} opacity=".38" />
    <path d="M34-63C46-66 60-58 63-45C64-36 55-31 48-34C38-38 29-49 34-63Z" fill={c(k.face)} {...l} /><path d="M36-62C27-70 18-65 20-57C25-53 33-56 36-62Z" fill={c(k.face)} {...l} />
    <circle cx="49" cy="-52" r="2.5" fill={k.face === '#f4e6da' ? '#33242b' : '#fff6ec'} /><circle cx="49.6" cy="-52.3" r="1.2" fill={k.face === '#f4e6da' ? '#fff' : '#33242b'} /><path d="M60-41L57-39.5M57-39.5C56-37 53-37 52-38" fill="none" stroke={k.face === '#f4e6da' ? ink : c('#e9cfc6')} strokeWidth="1.4" strokeLinecap="round" /><ellipse cx="46" cy="-44" rx="4" ry="2.4" fill={c('#e79a98')} opacity=".6" />
    <path d="M46-66C44-77 30-78 27-68C31-61 41-60 46-66Z" fill={c(k.coat)} {...l} /><path d="M27-42C31-37 37-34 42-34" fill="none" stroke={tone} strokeWidth="5" strokeLinecap="round" /><circle cx="37" cy="-31" r="4" fill={c('#e9bd68')} {...l} />
  </> },
  gato: { w: 118, h: 92, parcel: [-10, -47, 0.62], draw: (c, l, k, tone, ink) => <>
    <path className="np-cat-tail" d="M-30-36C-50-38-58-54-52-72C-49-82-40-82-41-75C-46-63-42-50-26-46Z" fill={c(k.coat)} {...l} />
    <Leg x={14} y={-22} upper={10} lower={9} w1={7.5} w2={6.5} color={c(k.dark)} ink={ink} phase={0.75} /><Leg x={-19} y={-22} upper={10} lower={9} w1={8} w2={6.5} color={c(k.dark)} ink={ink} phase={0.5} />
    <Leg x={22} y={-23} upper={11} lower={9} w1={8} w2={7} color={c(k.coat)} foot={c(k.light)} ink={ink} phase={0.25} /><Leg x={-26} y={-24} upper={12} lower={9} w1={9} w2={7} color={c(k.coat)} foot={c(k.light)} ink={ink} phase={0} />
    <path d="M-35-34C-36-46-24-49-10-46C6-48 18-50 27-46C35-40 34-24 26-20C10-15-16-15-27-19C-33-22-35-28-35-34Z" fill={c(k.coat)} {...l} /><path d="M28-20C10-15-16-15-27-19C-20-24 6-27 22-28C27-28 30-24 28-20Z" fill={c(k.light)} opacity=".85" />
    <path d="M-20-47L-18-38M-10-46.500L-9-36M0-47L1-38" stroke={c(k.dark)} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M23-60C21-68 21-78 24-83C29-81 34-76 37-73C41-74 46-74 50-73C53-77 58-81 62-82C65-77 65-68 63-60C66-46 57-38 43-38C29-38 20-47 23-60Z" fill={c(k.coat)} {...l} />
    <path d="M26-77L29-69M60-76L57-69" stroke={c('#e9a6a0')} strokeWidth="3" strokeLinecap="round" /><path d="M43-73V-66M37-72L38-67M49-72L48-67" stroke={c(k.dark)} strokeWidth="2.6" strokeLinecap="round" /><path d="M32-47C34-54 40-54 44-52C48-54 54-54 56-47C54-41 48-39 44-39C39-39 34-41 32-47Z" fill={c(k.light)} />
    <g className="np-blink"><ellipse cx="35" cy="-58" rx="2.8" ry="3.7" fill="#2f2229" /><ellipse cx="53" cy="-58" rx="2.8" ry="3.7" fill="#2f2229" /><circle cx="36" cy="-59.500" r="1.1" fill="#fff" /><circle cx="54" cy="-59.500" r="1.1" fill="#fff" /></g>
    <path d="M42-52.500H46L44-50ZM44-50C44-46 39-46 38.500-48M44-50C44-46 49-46 49.500-48" fill={c('#d97f7f')} {...l} strokeWidth="1.3" /><path d="M29-51L17-53M29-48L18-46M59-51L71-53M59-48L70-46" fill="none" {...l} strokeWidth="1" opacity=".55" />
    <path d="M27-41C34-35 50-34 58-41" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" /><path d="M27-41C34-35 50-34 58-41" fill="none" stroke={tone} strokeWidth="3.600" strokeLinecap="round" /><circle cx="43" cy="-34" r="3.600" fill={c('#e9bd68')} {...l} />
  </> },
}
export default function Animal({ kind, coat, cloth, ribbon, ink, night, open, bare }) {
  const art = ART[kind], [x, y, s] = art.parcel
  const c = color => mix(color, '#2a2958', night * 0.44)
  const line = { stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return <g>
    <ellipse cx="0" cy="2" rx={art.w * 0.4} ry="6" fill="#1b1730" opacity=".2" />
    <g className="np-body">
      {art.draw(c, line, COATS[coat], c(cloth), ink)}
      {!bare && <Parcel x={x} y={y} s={s} cloth={c(cloth)} ribbon={c(ribbon)} line={line} gone={open} />}
    </g>
    <rect x={-art.w / 2} y={-art.h - 16} width={art.w} height={art.h + 30} fill="transparent" />
  </g>
}
