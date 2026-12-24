import { supabase } from '../lib/supabase'
import { SKIES } from '../utils/pampaSky'
import { cleanInitials } from '../utils/starLetters'

// Surpresa de Natal: a configuração (visível ou não, a cartinha) fica no registro "natal" de planning_config;
// os vales também ficam em planning_config, um registro por vale (cada um só pode ser baixado uma vez).
const ROW_ID = 'natal'
export const TONES = [
  { key: 'vinho', label: 'Vinho', box: '#a8566b', ribbon: '#f6dcc0' },
  { key: 'pinho', label: 'Pinho', box: '#6f9480', ribbon: '#fbeedb' },
  { key: 'ouro', label: 'Dourado', box: '#dcb56d', ribbon: '#a8566b' },
  { key: 'rosa', label: 'Rosa', box: '#e0a0b1', ribbon: '#fffaf4' },
  { key: 'neve', label: 'Neve', box: '#fbf3ea', ribbon: '#bd7184' },
]
export const toneOf = key => TONES.find(tone => tone.key === key) || TONES[0]
export const STYLES = [{ key: 'pampas', label: 'Pampas' }, { key: 'viagem', label: 'Viagem da cartinha' }]
export const DEFAULT_CONFIG = { enabled: false, style: 'pampas', sky: 'anoitecer', initials: 'GR', letter: { title: 'Para você', body: '', signature: 'Com amor' } }

const client = () => { if (!supabase) throw new Error('Supabase não configurado.'); return supabase }
const text = (value, max) => String(value ?? '').slice(0, max)
export const cleanConfig = config => ({
  enabled: Boolean(config?.enabled),
  style: STYLES.some(item => item.key === config?.style) ? config.style : DEFAULT_CONFIG.style,
  sky: SKIES.some(item => item.key === config?.sky) ? config.sky : DEFAULT_CONFIG.sky,
  initials: cleanInitials(config?.initials ?? DEFAULT_CONFIG.initials),
  letter: { title: text(config?.letter?.title ?? DEFAULT_CONFIG.letter.title, 120), body: text(config?.letter?.body, 6000), signature: text(config?.letter?.signature ?? DEFAULT_CONFIG.letter.signature, 120) },
})

export async function loadNatalConfig() {
  const { data, error } = await client().from('planning_config').select('config').eq('id', ROW_ID).maybeSingle()
  if (error) throw error
  return cleanConfig(data?.config ?? DEFAULT_CONFIG)
}
export async function saveNatalConfig(config) {
  const { error } = await client().from('planning_config').upsert({ id: ROW_ID, config: cleanConfig(config), updated_at: new Date().toISOString() }, { onConflict: 'id' })
  if (error) throw error
}

// Cada vale é um registro próprio ("natal-vale-…") em planning_config, para abrir/baixar um não mexer nos outros.
const VALE = 'natal-vale-'
const DEFAULT_VALES = [
  { title: 'Vale filme', description: 'Você escolhe o filme, eu faço a pipoca e não reclamo de nada.', tone: 'vinho' },
  { title: 'Vale ficar acordado a noite toda', description: 'Uma noite inteira só nossa: conversa, besteira e ver o sol nascer.', tone: 'pinho' },
  { title: 'Vale massagem', description: 'Trinta minutos, sem pressa, com direito a creme cheiroso.', tone: 'rosa' },
  { title: 'Vale jantar surpresa', description: 'Eu planejo tudo. Você só precisa aparecer.', tone: 'ouro' },
  { title: 'Vale café na cama', description: 'Um café da manhã completo, servido onde você estiver.', tone: 'neve' },
]
export const cleanVale = vale => ({
  title: text(vale?.title, 80).trim() || 'Vale', description: text(vale?.description, 300), tone: toneOf(vale?.tone).key, position: Number(vale?.position) || 0,
  openedAt: vale?.openedAt || null, downloadedAt: vale?.downloadedAt || null, removed: Boolean(vale?.removed),
})
const fromRow = row => ({ id: row.id, ...cleanVale(row.config) })
const table = () => client().from('planning_config')
const now = () => new Date().toISOString()

// Primeira visita do admin a Configurações: cria os vales de exemplo (ids fixos, então nunca duplica nem sobrescreve).
export async function ensureVales() {
  const rows = DEFAULT_VALES.map((vale, i) => ({ id: `${VALE}exemplo-${i + 1}`, config: cleanVale({ ...vale, position: i + 1 }), updated_at: now() }))
  const { error } = await table().upsert(rows, { onConflict: 'id', ignoreDuplicates: true })
  if (error) throw error
}
export async function listVales() {
  const { data, error } = await table().select('id, config').like('id', `${VALE}%`)
  if (error) throw error
  return (data || []).map(fromRow).filter(vale => !vale.removed).sort((a, b) => a.position - b.position)
}
export async function addVale(vale) {
  const { data, error } = await table().insert({ id: `${VALE}${crypto.randomUUID()}`, config: cleanVale(vale), updated_at: now() }).select('id, config').single()
  if (error) throw error
  return fromRow(data)
}
async function current(id) {
  const { data, error } = await table().select('id, config').eq('id', id).single()
  if (error) throw error
  return fromRow(data)
}
export async function updateVale(id, patch) {
  const { data, error } = await table().update({ config: cleanVale({ ...await current(id), ...patch }), updated_at: now() }).eq('id', id).select('id, config').single()
  if (error) throw error
  return fromRow(data)
}
export const removeVale = id => updateVale(id, { removed: true })
// Grava a data só se o campo ainda estiver vazio no banco. Devolve null se outra aba/aparelho chegou antes.
async function markOnce(id, field) {
  const vale = await current(id)
  if (vale[field]) return null
  const { data, error } = await table().update({ config: cleanVale({ ...vale, openedAt: vale.openedAt || now(), [field]: now() }), updated_at: now() }).eq('id', id).is(`config->>${field}`, null).select('id, config')
  if (error) throw error
  return data?.[0] ? fromRow(data[0]) : null
}
export const openVale = id => markOnce(id, 'openedAt')
export const claimVale = id => markOnce(id, 'downloadedAt')
