import { mix } from '../../utils/pampaSky'

// Bichos do pampa no mesmo traço da tulipa da página inicial: linha fina e cor suave.
// Origem (0,0) no chão. "cloth" é a cor do presente que cada um traz.
const line = ink => ({ stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' })

function Parcel({ x, y, s = 1, cloth, ribbon, ink, gone }) {
  return <g className={`np-parcel ${gone ? 'is-gone' : ''}`} style={{ transformOrigin: `${x}px ${y}px` }}><g transform={`translate(${x} ${y}) scale(${s})`} {...line(ink)}>
    <path d="M-15 0V-22H15V0Z" fill={cloth} /><path d="M-3.5 0V-22H3.5V0ZM-15-13H15V-9H-15Z" fill={ribbon} stroke="none" />
    <path d="M0-22C-5-34-16-32-12-25C-10-22-4-22 0-22C4-22 10-22 12-25C16-32 5-34 0-22Z" fill={ribbon} />
  </g></g>
}

const ART = {
  cavalo: { w: 180, h: 178, parcel: [-12, -106, 1.05], draw: (c, l) => <>
    <path d="M12-60L15-34 9-5 13 0H0L3-34-3-58ZM-34-60L-29-36-34-5-30 0H-43L-41-36-50-60Z" fill={c('#8f5f50')} {...l} />
    <path className="np-tail" d="M-64-98C-82-94-86-62-78-32C-71-46-64-64-64-84Z" fill={c('#5c3b38')} {...l} />
    <path d="M-62-99C-50-112-20-105 0-105C14-105 22-109 28-119C35-137 44-150 55-158L57-171 65-160C77-152 85-141 92-130C96-122 90-115 82-117C74-119 68-124 62-126C59-112 53-98 45-86C43-76 39-70 35-65L36-36 32-5 37 0H23L25-36 18-61C0-54-22-54-36-62C-40-54-46-46-48-38L-45-5-40 0H-54L-58-38C-60-50-66-62-68-77C-69-87-68-93-62-99Z" fill={c('#b9806a')} {...l} />
    <path d="M58-160C43-153 33-138 27-116C15-120 26-146 50-161ZM58-160C66-158 68-150 69-143C63-146 59-152 58-160Z" fill={c('#5c3b38')} {...l} />
    <circle cx="72" cy="-141" r="1.9" fill={c('#3b2a30')} stroke="none" /><path d="M86-123L88-122M34-66C28-68 24-66 20-61" fill="none" {...l} />
  </>, cloth: 'M-34-107C-18-108 0-107 10-106L12-80C-2-75-22-75-36-80Z' },
  ovelha: { w: 130, h: 100, parcel: [10, -76, 0.95], draw: (c, l) => <>
    <path d="M-20-22V0H-12V-22ZM-4-22V0H4V-22ZM18-22V0H26V-22ZM32-22V0H40V-22Z" fill={c('#6a5054')} {...l} />
    <path d="M-34-30C-46-34-44-50-34-54C-36-68-20-76-10-70C-4-82 14-82 20-72C32-80 46-70 44-58C56-54 56-38 46-34C46-22 32-16 24-22C16-14 2-14-4-21C-14-14-30-18-34-30Z" fill={c('#fdf5ea')} {...l} />
    <path d="M-12-50C-8-56 0-54 0-48M14-58C20-62 26-58 25-52M10-34C16-38 23-35 22-29M-18-34C-14-38-8-36-8-31" fill="none" {...l} opacity=".5" />
    <path d="M-34-62C-46-64-60-56-62-44C-63-36-54-32-47-36C-38-41-30-50-34-62Z" fill={c('#6a5054')} {...l} />
    <path d="M-35-62C-26-68-20-62-22-56C-26-54-32-56-35-62Z" fill={c('#6a5054')} {...l} /><circle cx="-48" cy="-51" r="1.8" fill={c('#fdf5ea')} stroke="none" />
    <path d="M-44-65C-42-74-30-74-28-65C-32-60-40-60-44-65Z" fill={c('#fdf5ea')} {...l} />
  </>, cloth: null },
  queroquero: { w: 110, h: 104, parcel: [-14, -58, 0.7], draw: (c, l) => <>
    <path d="M-2-40L2-20-2 0M10-40L15-20 11 0M-9 0H6M4 0H20" fill="none" {...l} stroke={c('#c4697d')} strokeWidth="2.4" />
    <path d="M-54-47C-38-56-24-66-4-70C8-73 14-78 17-86C20-98 34-102 42-95C48-90 48-83 46-78C42-60 30-42 10-38C-8-35-32-42-54-47Z" fill={c('#a99ba2')} {...l} />
    <path d="M17-84C15-72 20-60 30-55C40-63 46-74 46-80C36-74 26-76 17-84Z" fill={c('#3d3239')} {...l} />
    <path d="M30-55C22-60 14-58 2-46C-4-42-10-40-16-41C0-34 20-36 30-55Z" fill={c('#fdf5ea')} {...l} />
    <path d="M-54-47C-38-54-24-62-8-60C-16-50-32-46-54-47Z" fill={c('#7f6a75')} {...l} />
    <path d="M22-97C14-104 6-107-4-108C4-102 12-96 19-91" fill={c('#3d3239')} {...l} /><path d="M46-88L62-84 47-81Z" fill={c('#d9828f')} {...l} />
    <circle cx="37" cy="-89" r="3.2" fill={c('#d9828f')} stroke="none" /><circle cx="37" cy="-89" r="1.6" fill="#2b2027" stroke="none" />
  </>, cloth: null },
  ovelheiro: { w: 100, h: 116, parcel: [34, 0, 0.85], draw: (c, l) => <>
    <path className="np-tail" d="M-22-8C-40-4-54-14-56-26C-46-22-34-24-24-22Z" fill={c('#4a3a42')} {...l} />
    <path d="M-20 0C-36-8-34-40-18-58C-11-66-8-72-7-79C-9-94 2-106 17-104C26-103 30-97 32-92C40-90 45-87 44-82C42-76 32-75 24-76C23-66 24-58 23-48L25-5 31 0H13L12-26C8-16 5-8 8 0Z" fill={c('#4a3a42')} {...l} />
    <path d="M24-76C16-74 8-70 5-62C6-48 10-36 13-24L13 0H31L25-5 23-48C24-58 23-66 24-76ZM20-101C24-94 25-86 24-76C32-75 42-76 44-82C45-87 40-90 32-92C30-97 26-101 20-101Z" fill={c('#fdf5ea')} {...l} />
    <path d="M4-102C-8-108-14-98-12-84C-4-84 3-90 6-98Z" fill={c('#33282e')} {...l} /><circle cx="24" cy="-92" r="1.9" fill="#2b2027" stroke="none" /><path d="M41-88C45-89 46-84 43-83Z" fill="#2b2027" stroke="none" />
  </>, cloth: 'M-7-79C4-70 16-70 25-75L24-66C18-58 10-56 4-52C-2-60-8-66-11-68Z' },
  ema: { w: 130, h: 176, parcel: [-14, -108, 0.95], draw: (c, l) => <>
    <path d="M-12-72L-4-38-10 0M8-72L14-38 9 0M-18 0H0M2 0H19" fill="none" {...l} stroke={c('#9c7a70')} strokeWidth="3" />
    <path d="M26-96C34-106 32-130 34-150C35-165 48-168 53-159L67-154 53-151C46-147 47-120 41-95C35-78 8-64-14-68C-34-66-56-66-64-58C-60-78-46-108-14-110C4-112 18-108 26-96Z" fill={c('#b7a49f')} {...l} />
    <path d="M-60-62C-46-72-36-74-26-72M-54-76C-40-84-28-84-16-80M-42-92C-28-98-14-96-2-88M4-76C14-78 24-84 30-92" fill="none" {...l} opacity=".6" />
    <circle cx="45" cy="-157" r="1.8" fill="#2b2027" stroke="none" />
  </>, cloth: 'M28-104C33-101 39-101 43-103L40-90C35-88 29-90 25-94Z' },
  capivara: { w: 140, h: 82, parcel: [-14, -64, 0.95], draw: (c, l) => <>
    <path d="M-26-14L-22 0H-34L-38-14ZM20-14L16 0H6L8-14Z" fill={c('#80594c')} {...l} />
    <path d="M-58-16C-66-42-50-63-20-65C6-66 20-62 31-66C34-75 43-73 43-66C60-64 71-56 71-45C71-36 63-31 51-32C45-26 41-20 39-12L42 0H27L25-12C2-8-20-8-34-12L-37 0H-52C-52-6-55-10-58-16Z" fill={c('#a97c64')} {...l} />
    <path d="M70-47L64-46M63-36C58-34 54-35 51-36M-40-46L-34-48M-44-34L-37-35M-22-30L-15-31" fill="none" {...l} opacity=".7" /><circle cx="51" cy="-55" r="2" fill="#2b2027" stroke="none" />
  </>, cloth: null },
}
export default function Animal({ kind, cloth, ribbon, ink, night, open, flip }) {
  const art = ART[kind]
  const tone = c => mix(c, '#2c2846', night * 0.5)
  const [x, y, s] = art.parcel
  return <g transform={flip ? 'scale(-1 1)' : undefined}>
    <ellipse cx="0" cy="1" rx={art.w * 0.42} ry="6" fill="#2b2027" opacity=".14" />
    <g className="np-body">
      {art.draw(tone, line(ink))}
      {art.cloth && <path d={art.cloth} fill={mix(cloth, '#2c2846', night * 0.35)} {...line(ink)} />}
      <Parcel x={x} y={y} s={s} cloth={mix(cloth, '#2c2846', night * 0.25)} ribbon={mix(ribbon, '#2c2846', night * 0.2)} ink={ink} gone={open} />
    </g>
    <rect x={-art.w / 2} y={-art.h - 20} width={art.w} height={art.h + 34} fill="transparent" />
  </g>
}
