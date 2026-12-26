import { useState } from 'react'
import { PALETTES, paletteOf } from '../data/voucherStyles'
import VoucherArt from '../components/natal/VoucherArt'

// Miniaturas por categoria. items: [{ key, label, group, art, tone }]; children aparece na categoria extra.
export default function ArtGrid({ label, groups, items, value, onPick, children }) {
  const [group, setGroup] = useState(() => items.find(item => item.key === value)?.group || groups[0].key), shown = items.filter(item => item.group === group)
  return <div className="art-grid">
    <div className="art-groups" role="group" aria-label="Categoria">{groups.map(item => <button key={item.key} type="button" aria-pressed={item.key === group} onClick={() => setGroup(item.key)}>{item.label}</button>)}</div>
    {shown.length > 0 && <div className="art-items" role="group" aria-label={label}>{shown.map(item => <button key={item.key} type="button" aria-pressed={item.key === value} onClick={() => onPick(item.key)}><VoucherArt template={item.art || item.key} palette={paletteOf(item.tone)} aria-hidden="true" /><span>{item.label}</span></button>)}</div>}
    {!shown.length && children}
  </div>
}
export function ToneField({ value, onChange }) {
  return <div className="art-tones" role="radiogroup" aria-label="Cor do desenho">{PALETTES.map(item => <button key={item.key} type="button" role="radio" aria-checked={item.key === value} aria-label={item.label} title={item.label} style={{ background: `linear-gradient(135deg, ${item.soft} 50%, ${item.bg} 50%)` }} onClick={() => onChange(item.key)} />)}</div>
}
