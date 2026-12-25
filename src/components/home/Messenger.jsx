import { paletteOf } from '../../data/voucherStyles'
import { mix } from '../../utils/pampaSky'
import Animal from '../natal/Animals'

// O boneco mensageiro, de frente, com os pés em (0,0). Cada peça é um desenho separado para combinar à vontade.
const FOLK = {
  ele: { skin: '#f0c9b2', hair: '#7b5240', style: 'curto', glasses: true }, ela: { skin: '#c98f6e', hair: '#2c2529', style: 'longo' }, loiro: { skin: '#f6d5bf', hair: '#e2b867', style: 'curto' }, ruiva: { skin: '#f6d5c3', hair: '#c26a45', style: 'cachos' },
  barbudo: { skin: '#a8714f', hair: '#33262a', style: 'curto', beard: true }, vovo: { skin: '#efc8b0', hair: '#e4dcdc', style: 'curto', moustache: true, glasses: true }, gato: { skin: '#eab07c', dark: '#cd885a', style: 'gato' }, urso: { skin: '#b58465', dark: '#8f6149', style: 'urso' },
}
const Balls = ({ list, fill, l }) => <><g fill={l.stroke}>{list.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r + 1.6} />)}</g><g fill={fill}>{list.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g></>
const Limb = ({ d, color, w, l }) => <><path d={d} fill="none" stroke={l.stroke} strokeWidth={w + 3.6} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></>
const heart = 'M0 22C-34 0-30-24-14-24C-6-24-2-18 0-12C2-18 6-24 14-24C30-24 34 0 0 22Z'
const star = 'M0-14L4-4.500 14-4 6.500 3 9 13.500 0 7.500-9 13.500-6.500 3-14-4-4-4.500Z'

function Hat({ kind, k, c, l }) {
  const main = c(k.bg), trim = c(k.light), deep = c(k.deep)
  switch (kind) {
    case 'gaucho': return <><path d="M-27-143C-30-172-14-176 0-172C14-176 30-172 27-143Z" fill={main} {...l} /><path d="M-28-149Q0-140 28-149V-142Q0-133-28-142Z" fill={deep} {...l} /><path d="M-56-143C-40-152 40-152 56-143C48-131-48-131-56-143Z" fill={main} {...l} /></>
    case 'boina': return <><path d="M-37-141C-48-166-14-178 12-172C40-168 46-150 36-141C16-148-16-148-37-141Z" fill={main} {...l} /><path d="M2-173L6-181" {...l} strokeWidth="4" /></>
    case 'carteiro': return <><path d="M-35-146C-44-172 44-172 35-146Z" fill={main} {...l} /><path d="M-35-148Q0-157 35-148V-140Q0-149-35-140Z" fill={deep} {...l} /><path d="M-30-141Q0-150 30-141Q22-131 0-133Q-22-131-30-141Z" fill={deep} {...l} /><circle cy="-158" r="6" fill={c('#ecc67d')} {...l} /></>
    case 'cartola': return <><path d="M-24-145L-27-186Q0-193 27-186L24-145Z" fill={main} {...l} /><path d="M-25-157Q0-150 25-157L24-146Q0-139-24-146Z" fill={trim} {...l} /><path d="M-44-145Q0-157 44-145Q30-134 0-136Q-30-134-44-145Z" fill={main} {...l} /></>
    case 'chef': return <><Balls list={[[-22, -170, 17], [0, -178, 20], [22, -170, 17]]} fill={c('#fffdfb')} l={l} /><path d="M-28-140L-29-166H29L28-140Q0-149-28-140Z" fill={c('#fffdfb')} {...l} /><path d="M-10-146L-11-162M10-146L11-162" {...l} opacity=".35" /></>
    case 'touca': case 'noel': { const red = kind === 'noel' ? c('#c4596f') : main; return <><path d="M-34-143C-30-176 6-188 32-172C50-162 58-146 54-128C44-144 38-146 33-143Z" fill={red} {...l} />{kind === 'touca' && <path d="M-22-164Q4-152 34-166M-10-176Q14-164 46-156" fill="none" stroke={trim} strokeWidth="4" strokeLinecap="round" />}<path d="M-38-150Q0-164 38-150Q43-141 37-137Q0-150-37-137Q-43-141-38-150Z" fill={c('#fffdfb')} {...l} /><circle cx="54" cy="-124" r="8" fill={c('#fffdfb')} {...l} /></> }
    case 'coroa': return <><path d="M-29-143L-34-174L-16-160L0-180L16-160L34-174L29-143Q0-152-29-143Z" fill={c('#ecc67d')} {...l} />{[[-16, '#cf7488'], [0, '#8fb4c4'], [16, '#cf7488']].map(([x, f]) => <circle key={x} cx={x} cy={x ? -152 : -155} r="3.6" fill={c(f)} {...l} strokeWidth="1.3" />)}</>
    case 'festa': return <><path d="M-22-146L4-196L24-144Q0-154-22-146Z" fill={main} {...l} /><path d="M-13-164Q2-160 15-167M-19-153Q2-147 21-154" fill="none" stroke={trim} strokeWidth="4.500" /><circle cx="4" cy="-197" r="7" fill={c('#ecc67d')} {...l} /></>
    case 'flores': return <>{[[-31, -138], [-20, -150], [-2, -156], [16, -151], [30, -140]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map(a => <circle key={a} transform={`rotate(${a})`} cy="-5.500" r="4.600" fill={i % 2 ? trim : main} {...l} strokeWidth="1.300" />)}<circle r="3.200" fill={c('#ecc67d')} /></g>)}</>
    case 'mago': return <><path d="M-27-145C-18-170-10-196 14-208C10-196 22-176 28-145Z" fill={main} {...l} /><path d="M-54-143C-40-154 40-154 54-143C46-132-46-132-54-143Z" fill={main} {...l} /><path d={star} transform="translate(2 -168) scale(.62)" fill={c('#ecc67d')} /><path d={star} transform="translate(-12 -153) scale(.32)" fill={c('#ecc67d')} /><path d={star} transform="translate(16 -153) scale(.32)" fill={c('#ecc67d')} /></>
    case 'fones': return <><path d="M-35-122C-40-172 40-172 35-122" fill="none" stroke={l.stroke} strokeWidth="9" /><path d="M-35-122C-40-172 40-172 35-122" fill="none" stroke={main} strokeWidth="5.500" />{[-36, 36].map(x => <rect key={x} x={x - 8} y="-134" width="16" height="27" rx="8" fill={main} {...l} />)}</>
    case 'espaco': return <><circle cy="-124" r="45" fill="#dff0f8" fillOpacity=".3" {...l} strokeWidth="4" /><path d="M-31-142Q-24-156-11-160" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".9" /><path d="M-27-88Q0-78 27-88" fill="none" stroke={l.stroke} strokeWidth="9" strokeLinecap="round" /><path d="M-27-88Q0-78 27-88" fill="none" stroke={main} strokeWidth="5.500" strokeLinecap="round" /></>
    case 'laco': return <g transform="translate(17 -150) rotate(14)"><path d="M0 0C-8-16-29-17-27-2C-26 13-10 10 0 0ZM0 0C8-16 29-17 27-2C26 13 10 10 0 0Z" fill={main} {...l} /><circle r="5.500" fill={trim} {...l} /></g>
    default: return null
  }
}
const TORSO = 'M-26-84C-30-62-30-46-28-35Q0-28 28-35C30-46 30-62 26-84C18-97-18-97-26-84Z'
function Outfit({ kind, k, c, l, skin }) {
  const main = c(k.bg), trim = c(k.light), deep = c(k.deep), white = c('#fffdfb')
  const base = <path d={TORSO} fill={main} {...l} />
  switch (kind) {
    case 'pala': return <><path d="M-20-91C-34-80-46-62-50-42Q0-20 50-42C46-62 34-80 20-91Q0-99-20-91Z" fill={main} {...l} /><path d="M-42-58Q0-38 42-58M-46-51Q0-30 46-51" fill="none" stroke={trim} strokeWidth="3.500" /><path d="M-49-42l-2 8M-34-36l-2 8M-17-32l-1 8M0-31v8M17-32l1 8M34-36l2 8M49-42l2 8" {...l} stroke={trim} strokeWidth="2.600" /><path d="M-13-92L0-72 13-92" fill={deep} {...l} /></>
    case 'terno': return <>{base}<path d="M-11-92L0-58 11-92Z" fill={white} {...l} /><path d="M-14-93L-20-74-10-68 0-52 10-68 20-74 14-93M0-52V-33" fill="none" {...l} /><path d="M0-85L-11-91V-78ZM0-85L11-91V-78Z" fill={c(k.main)} {...l} /></>
    case 'listrada': return <>{base}<path d="M-28-72Q0-64 28-72M-29-59Q0-51 29-59M-29-46Q0-38 29-46" fill="none" stroke={trim} strokeWidth="6" /><path d={TORSO} fill="none" {...l} /></>
    case 'moletom': return <><path d="M-24-88C-26-101 26-101 24-88Q0-74-24-88Z" fill={deep} {...l} />{base}<path d="M-22-89Q0-72 22-89" fill="none" {...l} /><path d="M-15-37L-11-52H11L15-37" fill={deep} fillOpacity=".25" {...l} /><path d="M-6-79V-68M6-79V-68" {...l} stroke={trim} strokeWidth="2.600" /></>
    case 'pijama': return <>{base}<path d="M-15-92L0-76L15-92" fill={trim} {...l} /><path d="M0-76V-32" {...l} />{[[-15, -70], [15, -66], [-17, -48], [16, -45], [-9, -58], [10, -54]].map(([x, y]) => <path key={x} d={star} transform={`translate(${x} ${y}) scale(.27)`} fill={trim} />)}</>
    case 'avental': return <>{base}<path d="M-13-84H13L18-62L21-31Q0-26-21-31L-18-62Z" fill={white} {...l} /><path d="M-13-84L-17-92M13-84L17-92" {...l} /><path d="M-10-55H10V-43Q0-38-10-43Z" fill="none" {...l} opacity=".5" /><path d={heart} transform="translate(0 -69) scale(.24)" fill={c(k.main)} /></>
    case 'vestido': return <><path d="M-22-88C-26-70-24-62-28-52C-34-38-40-26-42-18Q0-6 42-18C40-26 34-38 28-52C24-62 26-70 22-88C14-96-14-96-22-88Z" fill={main} {...l} /><path d="M-26-58Q0-50 26-58" fill="none" stroke={trim} strokeWidth="6" /><path d="M-39-25Q0-13 39-25" fill="none" stroke={trim} strokeWidth="3" strokeDasharray=".1 8" strokeLinecap="round" /></>
    case 'heroi': return <>{base}<path d="M-28-46Q0-38 28-46V-38Q0-30-28-38Z" fill={c('#ecc67d')} {...l} /><path d="M-20-90Q0-80 20-90L16-96Q0-90-16-96Z" fill={c(k.main)} {...l} /><path d={star} transform="translate(0 -64) scale(.85)" fill={c('#ecc67d')} {...l} strokeWidth="1.800" /></>
    case 'praia': return <>{base}<path d="M-9-93L0-70 9-93Z" fill={skin} {...l} /><path d="M0-70V-33" {...l} />{[[-17, -72], [17, -68], [-16, -47], [14, -46]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{[0, 90, 180, 270].map(a => <circle key={a} transform={`rotate(${a})`} cy="-3.200" r="2.900" fill={trim} />)}<circle r="2" fill={c('#ecc67d')} /></g>)}</>
    case 'noel': return <>{base}<path d="M0-88V-30" stroke={white} strokeWidth="9" /><path d="M-29-38Q0-30 29-38" fill="none" stroke={white} strokeWidth="9" /><path d="M-29-56Q0-48 29-56V-48Q0-40-29-48Z" fill={c('#4d3640')} {...l} /><rect x="-7" y="-57" width="14" height="13" rx="3" fill={c('#ecc67d')} {...l} /><path d={TORSO} fill="none" {...l} /></>
    case 'espaco': return <><path d={TORSO} fill={white} {...l} /><rect x="-15" y="-72" width="30" height="22" rx="5" fill={main} {...l} /><circle cx="-7" cy="-61" r="3.400" fill={c('#ecc67d')} /><circle cx="3" cy="-61" r="3.400" fill={c('#cf7488')} /><path d="M9-65V-57" stroke={trim} strokeWidth="3" strokeLinecap="round" /><path d="M-29-42Q0-34 29-42" fill="none" stroke={main} strokeWidth="5" /></>
    default: return <>{base}<path d="M-14-93L0-80L14-93" fill={trim} {...l} /><path d="M0-80V-32" {...l} />{[-70, -57, -44].map(y => <circle key={y} cx="7" cy={y} r="2.600" fill={c('#ecc67d')} />)}<path d="M20-91L-26-46" stroke={l.stroke} strokeWidth="8.500" /><path d="M20-91L-26-46" stroke={c('#a87a62')} strokeWidth="5" /></>
  }
}
function Item({ kind, k, c, l }) {
  const white = c('#fffaf2'), rose = c('#cf7488'), gold = c('#ecc67d'), brown = c('#a87a62')
  switch (kind) {
    case 'tulipas': return <>{[[-13, -16], [13, 16], [0, 0]].map(([x, r], i) => <g key={x} transform={`rotate(${r})`}><path d="M0 4V-30" stroke={c('#7d9c78')} strokeWidth="4" /><path d="M0-28C-13-28-14-42-12-52L-5-45 0-54 5-45 12-52C14-42 13-28 0-28Z" fill={i === 2 ? rose : c('#e5a5b6')} {...l} strokeWidth="1.700" /></g>)}<path d="M-13-14L-5 18H5L13-14Q0-5-13-14Z" fill={white} {...l} /></>
    case 'coracao': return <path d={heart} transform="translate(2 -14) rotate(8)" fill={rose} {...l} />
    case 'pipoca': return <><Balls list={[[-11, -26, 8], [0, -31, 9], [11, -26, 8]]} fill={c('#fff1cc')} l={l} /><path d="M-18-24L-12 12H12L18-24Z" fill={white} {...l} /><path d="M-9-24L-6 12H0V-24ZM9-24L6 12H12L18-24Z" fill={rose} /><path d="M-18-24L-12 12H12L18-24Z" fill="none" {...l} /></>
    case 'pizza': return <g transform="translate(6 -8)"><path d="M-26 0H26V10H-26Z" fill={brown} {...l} /><path d="M-26 0C-22-15 22-15 26 0Z" fill={gold} {...l} /><circle cx="-9" cy="-5" r="3.600" fill={rose} /><circle cx="5" cy="-7" r="3.600" fill={rose} /><circle cx="15" cy="-4" r="3" fill={rose} /></g>
    case 'cafe': return <><path d="M14-14C27-15 27 3 12 3" fill="none" {...l} strokeWidth="4" /><path d="M-15-19H15C15 4 9 10 4 10H-4C-9 10-15 4-15-19Z" fill={white} {...l} /><path d={heart} transform="translate(0 -5) scale(.28)" fill={rose} /><path className="np-steam" d="M-5-27C-10-35 0-39-4-47M6-27C1-35 11-39 7-46" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>
    case 'mate': return <><path d="M6-16L17-42L25-44" fill="none" stroke={l.stroke} strokeWidth="6" strokeLinecap="round" /><path d="M6-16L17-42L25-44" fill="none" stroke={c('#d3b27a')} strokeWidth="3.500" strokeLinecap="round" /><path d="M-14-18C-26-10-22 10-7 13H7C22 10 26-10 14-18Z" fill={brown} {...l} /><ellipse cy="-18" rx="14" ry="5" fill={c('#7f9a62')} {...l} /></>
    case 'violao': return <g transform="translate(2 6) rotate(24)"><rect x="-4" y="-70" width="8" height="46" fill={c('#6d4a3f')} {...l} /><rect x="-7" y="-82" width="14" height="14" rx="3" fill={brown} {...l} /><path d="M0-32C15-32 17-18 13-11C25-4 23 21 0 21C-23 21-25-4-13-11C-17-18-15-32 0-32Z" fill={c('#d99a62')} {...l} /><circle cy="-7" r="6" fill={c('#5a3b36')} {...l} /><path d="M-2-66V9M2-66V9" stroke={white} strokeWidth="1" /><path d="M-8 10H8" {...l} strokeWidth="3.500" /></g>
    case 'controle': return <g transform="translate(4 -4)"><path d="M-18-12H18C31-12 35 13 25 16C17 18 15 6 9 6H-9C-15 6-17 18-25 16C-35 13-31-12-18-12Z" fill={white} {...l} /><path d="M-16-6V4M-21-1H-11" stroke={c('#4d3640')} strokeWidth="4" /><circle cx="13" cy="-5" r="3" fill={rose} /><circle cx="19" cy="1" r="3" fill={gold} /></g>
    case 'livro': return <g transform="translate(3 -6) rotate(8)"><path d="M-17-22H14Q18-22 18-18V16H-13Q-17 16-17 12Z" fill={c(k.main)} {...l} /><path d="M-13 16Q-18 10-12 8H18" fill={white} {...l} /><path d={heart} transform="translate(1 -7) scale(.3)" fill={white} /></g>
    case 'presente': return <g transform="translate(5 8)"><path d="M-19 0V-29H19V0Z" fill={c(k.soft)} {...l} /><path d="M-4 0V-29H4V0ZM-19-19H19V-12H-19Z" fill={rose} /><path d="M-19 0V-29H19V0Z" fill="none" {...l} /><path d="M0-29C-5-44-23-42-18-31C-14-25-5-27 0-29C5-27 14-25 18-31C23-42 5-44 0-29Z" fill={rose} {...l} /></g>
    case 'baloes': return <><path d="M0 0L-12-56M0 0L6-72M0 0L24-54" fill="none" {...l} strokeWidth="1.500" />{[[-14, -72, rose], [26, -70, c('#8fb4c4')], [6, -90, gold]].map(([x, y, f]) => <g key={x}><path d={`M${x} ${y + 19}l-4 6h8Z`} fill={f} {...l} strokeWidth="1.500" /><ellipse cx={x} cy={y} rx="16" ry="19" fill={f} {...l} /><path d={`M${x - 8} ${y - 5}q1-7 7-8`} fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".8" /></g>)}</>
    case 'mala': return <g transform="translate(6 24)"><path d="M-9-28C-9-38 9-38 9-28" fill="none" {...l} strokeWidth="4" /><rect x="-24" y="-28" width="48" height="33" rx="6" fill={brown} {...l} /><path d="M-13-28V5M13-28V5" stroke={c('#7a5546')} strokeWidth="5" /><path d={heart} transform="translate(0 -11) scale(.28)" fill={rose} /></g>
    case 'lampiao': return <g transform="translate(3 14)"><circle cy="-10" r="42" fill="#ffd993" opacity=".3" /><path d="M-9-27C-9-40 9-40 9-27" fill="none" {...l} /><path d="M-12-25H12L15 5H-15Z" fill={c('#fff0c4')} {...l} /><path d="M0-19Q9-7 0 1Q-9-7 0-19Z" fill="#f2a55e" /><path d="M-14-25H14M-17 6H17" {...l} strokeWidth="5.500" /></g>
    case 'varinha': return <><path d="M-4 12L10-28" stroke={l.stroke} strokeWidth="7" strokeLinecap="round" /><path d="M-4 12L10-28" stroke={white} strokeWidth="3.600" strokeLinecap="round" /><path d={star} transform="translate(12 -36) rotate(14)" fill={gold} {...l} />{[[-8, -40], [30, -50], [32, -24]].map(([x, y]) => <circle key={x} className="np-bulb" cx={x} cy={y} r="2.600" fill="#ffe9b0" />)}</>
    case 'picole': return <g transform="rotate(10)"><path d="M0-6V12" stroke={l.stroke} strokeWidth="8" strokeLinecap="round" /><path d="M0-6V12" stroke={c('#e6c89c')} strokeWidth="4.600" strokeLinecap="round" /><path d="M-13-6V-34C-13-50 13-50 13-34V-6Q0-1-13-6Z" fill={rose} {...l} /><path d="M-13-22Q0-16 13-22V-34C13-50-13-50-13-34Z" fill={white} {...l} /></g>
    default: return null
  }
}
function Head({ who, c, l }) {
  const skin = c(who.skin), hair = who.hair && c(who.hair), dark = c('#33242b'), beast = who.dark && c(who.dark)
  return <>
    {who.style === 'gato' && <path d="M-33-128L-31-163Q-18-160-8-150M33-128L31-163Q18-160 8-150" fill={skin} {...l} />}
    {who.style === 'urso' && [-27, 27].map(x => <g key={x}><circle cx={x} cy="-147" r="12" fill={skin} {...l} /><circle cx={x} cy="-146" r="5.500" fill={beast} /></g>)}
    {!beast && [-33, 33].map(x => <circle key={x} cx={x} cy="-119" r="6.500" fill={skin} {...l} />)}
    <ellipse cy="-122" rx="34" ry="31" fill={skin} {...l} />
    {who.beard && <path d="M-33-119C-31-96-16-88 0-88C16-88 31-96 33-119C26-112 20-111 13-111H-13C-20-111-26-112-33-119Z" fill={hair} {...l} />}
    {beast && <><ellipse cy="-108" rx="14" ry="10" fill={c('#fff3e4')} /><path d="M-4-114H4L0-109.500Z" fill={c('#a5596a')} {...l} strokeWidth="1.300" /></>}
    {who.style === 'gato' && <><path d="M0-151V-141M-10-150L-8-141M10-150L8-141" stroke={beast} strokeWidth="4" strokeLinecap="round" /><path d="M-24-111L-41-114M-24-106L-40-103M24-111L41-114M24-106L40-103" {...l} strokeWidth="1.400" /></>}
    <g className="np-blink"><ellipse cx="-12" cy="-121" rx="3.300" ry="4.600" fill={dark} /><ellipse cx="12" cy="-121" rx="3.300" ry="4.600" fill={dark} /><circle cx="-11" cy="-123" r="1.300" fill="#fff" /><circle cx="13" cy="-123" r="1.300" fill="#fff" /></g>
    <ellipse cx="-21" cy="-112" rx="5.500" ry="3.500" fill="#e07f7c" opacity=".42" /><ellipse cx="21" cy="-112" rx="5.500" ry="3.500" fill="#e07f7c" opacity=".42" />
    {beast ? <path d="M0-109C0-104-7-103-8-107M0-109C0-104 7-103 8-107" fill="none" {...l} strokeWidth="1.800" /> : <path d="M-7-109Q0-101 7-109" fill={who.beard ? '#fff' : 'none'} {...l} />}
    {who.moustache && <path d="M0-113C-5-118-14-116-18-108C-10-106-4-107 0-111C4-107 10-106 18-108C14-116 5-118 0-113Z" fill={hair} {...l} strokeWidth="1.600" />}
    {who.glasses && <><circle cx="-12" cy="-121" r="9.500" fill="#fff" fillOpacity=".22" {...l} /><circle cx="12" cy="-121" r="9.500" fill="#fff" fillOpacity=".22" {...l} /><path d="M-2.500-122Q0-124 2.500-122M-21-123L-33-126M21-123L33-126" fill="none" {...l} /></>}
    {who.style === 'cachos' && <Balls list={[[-33, -128, 9], [-29, -143, 11], [-15, -152, 12], [3, -155, 12], [20, -150, 12], [32, -138, 10], [35, -124, 8]]} fill={hair} l={l} />}
    {(who.style === 'curto' || who.style === 'longo') && <path d={who.style === 'curto' ? 'M-36-119C-42-152-20-162 4-160C32-160 42-146 36-119C34-129 30-136 24-140C10-132-8-134-20-142C-29-137-34-129-36-119Z' : 'M-37-110C-43-150-22-161 0-160C22-161 43-150 37-110C34-128 24-138 4-147C-14-141-32-132-37-110Z'} fill={hair} {...l} />}
  </>
}

export function Doll({ look, ink = '#4d3640', night = 0, legs = 'stand' }) {
  const c = color => mix(color, '#2c2846', night * 0.34), l = { stroke: ink, strokeWidth: 2.200, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const who = FOLK[look.person] || FOLK.ele, k = paletteOf(look.tone), h = paletteOf(look.hatTone), letter = paletteOf(look.inviteTone), skin = c(who.skin)
  const sleeve = look.outfit === 'espaco' ? c('#fffdfb') : c(k.bg), bare = look.outfit === 'praia', pants = look.outfit === 'espaco' ? c('#fffdfb') : look.outfit === 'pijama' || look.outfit === 'noel' ? c(k.bg) : look.outfit === 'vestido' || bare ? skin : c('#5b4a5e')
  const leg = (x, i) => <g transform={`translate(${x} -38)`}><g className="mg-leg" style={{ animationDelay: `${i * -0.38}s` }}><Limb d="M0 0V26" color={pants} w={13} l={l} /><path d="M-10 38C-13 26 8 24 9 32V38Z" fill={c('#7a5546')} {...l} /></g></g>
  return <g className="mg-doll">
    {who.style === 'longo' && <path d="M-37-126C-42-168 42-168 37-126C42-100 42-80 35-64C20-56-20-56-35-64C-42-80-42-100-37-126Z" fill={c(who.hair)} {...l} />}
    {look.outfit === 'heroi' && <path className="mg-cape" d="M-20-91C-40-70-50-36-52-14Q-30-22-16-12Q0-22 16-12Q30-22 52-14C50-36 40-70 20-91Z" fill={c(k.main)} {...l} />}
    {legs === 'stand' && <>{leg(-12, 0)}{leg(12, 1)}</>}
    {legs === 'side' && <g transform="translate(4 -36)"><Limb d="M0 0V24" color={pants} w={13} l={l} /><path d="M10 36C13 24-8 22-9 30V36Z" fill={c('#7a5546')} {...l} /></g>}
    {look.outfit === 'pala' && <g className="mg-arm"><Limb d="M-25-80Q-42-74-47-60" color={c('#fffaf2')} w={11} l={l} /></g>}
    <Outfit kind={look.outfit} k={k} c={c} l={l} skin={skin} />
    {look.outfit !== 'pala' && <Limb d="M25-80Q42-74 47-60" color={bare ? skin : sleeve} w={11} l={l} />}
    <g transform="translate(50 -58)"><Item kind={look.item} k={k} c={c} l={l} /><circle r="6.500" cx="-2" fill={skin} {...l} /></g>
    <Head who={who} c={c} l={l} />
    <Hat kind={look.hat} k={h} c={c} l={l} />
    <g className="mg-arm">{look.outfit !== 'pala' && <Limb d="M-25-80Q-42-74-47-60" color={bare ? skin : sleeve} w={11} l={l} />}<g className="mg-letter"><g transform="translate(-58 -62) rotate(-9)"><rect x="-23" y="-15" width="46" height="31" rx="3" fill={c('#fff8ee')} {...l} /><path d="M-23 14L-5-1M23 14L5-1M-22-14L0 5 22-14" fill="none" {...l} /><path d={heart} transform="translate(0 3) scale(.27)" fill={c(letter.main)} {...l} strokeWidth="5" /></g></g><circle cx="-47" cy="-56" r="6.500" fill={skin} {...l} /></g>
  </g>
}

// O boneco com o jeito de chegar. Vem da direita, então tudo aponta para a esquerda.
export default function Messenger({ look, ink = '#4d3640', night = 0 }) {
  const c = color => mix(color, '#2c2846', night * 0.34), l = { stroke: ink, strokeWidth: 2.200, strokeLinecap: 'round', strokeLinejoin: 'round' }, k = paletteOf(look.tone)
  const doll = legs => <Doll look={look} ink={ink} night={night} legs={legs} />, shade = <ellipse cy="2" rx="46" ry="6" fill="#1b1730" opacity=".18" />
  if (look.travel === 'cavalo') return <g><g transform="scale(-1.08 1.08)"><Animal kind="cavalo" coat="baio" cloth={k.box} ink={ink} night={night * 0.8} bare /></g><g transform="translate(14 -76) scale(.86)">{doll('side')}</g></g>
  if (look.travel === 'bicicleta') return <g>{shade}
    {[-44, 44].map(x => <g key={x} transform={`translate(${x} -27)`}><circle r="26" fill="none" stroke={ink} strokeWidth="7" /><circle r="26" fill="none" stroke={c('#fffaf2')} strokeWidth="2" /><g className="mg-wheel"><path d="M0-24V24M-24 0H24M-17-17L17 17M17-17L-17 17" stroke={ink} strokeWidth="1.300" opacity=".6" /></g></g>)}
    <path d="M44-27L18-62L-28-64L4-27L18-62M4-27H44M-44-27L-32-78" fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><path d="M44-27L18-62L-28-64L4-27L18-62M4-27H44M-44-27L-32-78" fill="none" stroke={c(k.main)} strokeWidth="4.400" strokeLinecap="round" strokeLinejoin="round" />
    <g transform="translate(8 -32) scale(.92)">{doll('stand')}</g><path d="M-32-78L-46-82" {...l} strokeWidth="5" /><path d="M-66-66H-36L-40-46H-62Z" fill={c('#c79a7c')} {...l} /><path d="M-64-59H-38M-63-52H-39" {...l} strokeWidth="1.300" opacity=".5" /></g>
  if (look.travel === 'balao') return <g>{shade}<g className="mg-float"><path d="M-30-60L-46-206M30-60L46-206" {...l} /><path d="M0-352C-54-352-82-314-82-278C-82-240-50-214-38-196H38C50-214 82-240 82-278C82-314 54-352 0-352Z" fill={c(k.bg)} {...l} /><path d="M0-352C-26-340-38-310-38-278C-38-240-22-214-16-196H16C22-214 38-240 38-278C38-310 26-340 0-352Z" fill={c(k.light)} {...l} /><path d={heart} transform="translate(0 -276) scale(.9)" fill={c(k.main)} /><g transform="translate(0 -20) scale(.88)">{doll('none')}</g><path d="M-38-58H38L31-14Q0-8-31-14Z" fill={c('#c79a7c')} {...l} /><path d="M-36-44H36M-34-30H34" {...l} strokeWidth="1.500" opacity=".5" /><path d="M-42-60H42" stroke={ink} strokeWidth="10" strokeLinecap="round" /><path d="M-42-60H42" stroke={c('#a87a62')} strokeWidth="6" strokeLinecap="round" /></g></g>
  if (look.travel === 'nuvem') return <g>{shade}<g className="mg-float"><g transform="translate(0 -22)">{doll('none')}</g><Balls list={[[-42, -34, 16], [-20, -46, 19], [6, -49, 20], [30, -43, 18], [48, -32, 14], [-22, -28, 17], [8, -26, 18], [30, -28, 15]]} fill={c('#fffdfb')} l={l} /><path d="M-30-52Q-24-58-16-57M-2-60Q5-63 12-60" fill="none" stroke={c('#d9e2ee')} strokeWidth="3.500" strokeLinecap="round" /></g></g>
  return <g>{shade}{doll('stand')}</g>
}
