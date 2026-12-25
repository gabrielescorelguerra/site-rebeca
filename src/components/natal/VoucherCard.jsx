import { useEffect, useId, useState } from 'react'
import { paletteOf } from '../../data/voucherStyles'
import { voucherLayout } from '../../utils/voucherLayout'
import VoucherArt from './VoucherArt'

// O vale inteiro em SVG. Os textos levam data-text porque na imagem baixada são escritos direto no canvas.
export default function VoucherCard({ vale, number = 1, ref, className = '' }) {
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const [, ready] = useState(0)
  // as medidas do texto dependem das fontes: refaz quando elas terminam de carregar
  useEffect(() => { let alive = true; document.fonts?.ready.then(() => { if (alive) ready(1) }); const again = () => ready(n => n + 1); document.fonts?.addEventListener?.('loadingdone', again); return () => { alive = false; document.fonts?.removeEventListener?.('loadingdone', again) } }, [])
  const p = paletteOf(vale.tone), { W, H, art, tall, texts, rule } = voucherLayout(vale, p, number)
  const x = 60, y = 60, w = W - 120, h = H - 120, r = 34, n = 26
  const cut = tall ? 830 : 800
  const shape = tall
    ? `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${cut - n}A${n} ${n} 0 0 0 ${x + w} ${cut + n}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${cut + n}A${n} ${n} 0 0 0 ${x} ${cut - n}V${y + r}Q${x} ${y} ${x + r} ${y}Z`
    : `M${x + r} ${y}H${cut - n}A${n} ${n} 0 0 0 ${cut + n} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${cut + n}A${n} ${n} 0 0 0 ${cut - n} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`
  const inner = tall ? { x, y, width: w, height: cut - y - 0 } : { x, y, width: cut - x, height: h }
  return <svg ref={ref} xmlns="http://www.w3.org/2000/svg" className={className} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${vale.title}. ${vale.description}`} data-art={art.w}>
    <defs><clipPath id={`c${id}`}><path d={shape} /></clipPath><linearGradient id={`g${id}`} x2="1" y2="1"><stop stopColor={p.light} /><stop offset="1" stopColor={p.soft} /></linearGradient></defs>
    <rect width={W} height={H} fill={`url(#g${id})`} />
    <path d={shape} fill={p.deep} opacity=".2" transform="translate(0 10)" /><path d={shape} fill="#fffdfa" />
    <g clipPath={`url(#c${id})`}><VoucherArt template={vale.template} palette={p} {...inner} /></g>
    <path d={tall ? `M${x + 44} ${cut}H${x + w - 44}` : `M${cut} ${y + 44}V${y + h - 44}`} stroke={p.main} strokeWidth="5" strokeDasharray="1 17" strokeLinecap="round" />
    <path d={shape} fill="none" stroke={p.deep} strokeOpacity=".28" strokeWidth="2.500" />
    {rule && <path d={`M${rule.x1} ${rule.y}H${rule.x2}`} stroke={p.main} strokeOpacity=".35" strokeWidth="2.500" />}
    {texts.map((t, i) => <text key={i} data-text="" x={t.x} y={t.y} textAnchor={t.anchor} fill={t.color} style={{ fontFamily: t.css, fontSize: t.size, fontWeight: t.weight }}>{t.text}</text>)}
  </svg>
}
