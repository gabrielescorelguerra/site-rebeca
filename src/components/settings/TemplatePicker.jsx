import { useState } from 'react'
import { GROUPS, TEMPLATES, paletteOf, templateOf } from '../../data/voucherStyles'
import VoucherArt from '../natal/VoucherArt'
import { Choice } from './controls'

// Desenhos dos vales e convites separados por categoria; abre na categoria do que está em uso.
export default function TemplatePicker({ label, value, onChange }) {
  const [group, setGroup] = useState(() => (value ? templateOf(value).group : GROUPS[0].key))
  return <div className="st-templates">
    <Choice label="Categoria" look="tabs" options={GROUPS} value={group} onChange={setGroup} />
    <Choice key={group} label={label} look="grid" options={TEMPLATES.filter(item => item.group === group)} value={value} onChange={onChange} render={item => <VoucherArt template={item.key} palette={paletteOf(item.tone)} aria-hidden="true" />} />
  </div>
}
